/**
 * Scroll HUD - icon-based scroll indicator.
 * Shows a movable scroll icon and edge arrow icons; no traditional scrollbar.
 */
(function (root) {
  'use strict';

  var CFG = { minScroll: 24, hideDelay: 950 };

  var raf = root.requestAnimationFrame ? root.requestAnimationFrame.bind(root) : function (fn) { return setTimeout(fn, 16); };
  var observed = typeof WeakSet !== 'undefined' ? new WeakSet() : null;
  var map = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  var states = [];
  var pending = false;
  var drag = null;

  function scrollingEl() {
    return document.scrollingElement || document.documentElement || document.body;
  }
  function isRoot(el) {
    return el === document.body || el === document.documentElement || el === scrollingEl();
  }
  function getScrollTop(el) { return isRoot(el) ? (window.pageYOffset || scrollingEl().scrollTop || 0) : el.scrollTop; }
  function setScrollTop(el, v) { if (isRoot(el)) { window.scrollTo({ top: v, behavior: 'auto' }); } else { el.scrollTop = v; } }
  function getClientH(el) { return isRoot(el) ? window.innerHeight : el.clientHeight; }
  function getScrollH(el) { return isRoot(el) ? Math.max(scrollingEl().scrollHeight, document.body.scrollHeight) : el.scrollHeight; }

  function isScrollable(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.classList && el.classList.contains('scrollhud-skip')) return false;
    var cs = root.getComputedStyle(el);
    var oy = cs.overflowY, ox = cs.overflowX;
    if (isRoot(el)) {
      var maxR = getScrollH(el) - getClientH(el);
      return maxR > CFG.minScroll;
    }
    var scrollY = /(auto|scroll|overlay)/.test(oy) && el.scrollHeight > el.clientHeight + CFG.minScroll;
    var scrollX = /(auto|scroll|overlay)/.test(ox) && el.scrollWidth > el.clientWidth + CFG.minScroll;
    return scrollY || scrollX;
  }

  function svgIcon() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.8 19.2 12 12 20.2 4.8 12Z"/><circle cx="12" cy="12" r="1.9" fill="currentColor" stroke="none"/><path d="M12 6.5v1.2M12 16.3v1.2M6.5 12h1.2M16.3 12h1.2" opacity=".55"/></svg>';
  }
  function svgArrow(dir) {
    if (dir === 'up') return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 14l6-6 6 6"/></svg>';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 10l6 6 6-6"/></svg>';
  }

  function ensureHud(el) {
    var state = map && map.get(el);
    if (state) return state;
    var rootEl = isRoot(el);
    // flex/grid 容器里的 float 无效，sticky + 负 margin 会把后续内容顶上去，
    // 因此这类容器改用 absolute + 跟随滚动的 transform。
    var flexHost = !rootEl && /(flex|grid)/.test(root.getComputedStyle(el).display);
    if (!rootEl && root.getComputedStyle(el).position === 'static') el.style.position = 'relative';

    var hud = document.createElement('div');
    hud.className = 'scrollhud' + (rootEl ? ' is-root' : '');
    hud.setAttribute('aria-hidden', 'true');
    if (!rootEl) {
      hud.style.position = flexHost ? 'absolute' : 'sticky';
      hud.style.top = '0';
      hud.style.right = flexHost ? '4px' : 'auto';
      hud.style.bottom = 'auto';
      hud.style.left = 'auto';
      hud.style.float = flexHost ? 'none' : 'right';
      // flex 容器里 float 无效，absolute 模式直接靠 right 定位；
      // 普通块容器沿用 auto 左外边距把 HUD 推到右侧。
      hud.style.marginLeft = flexHost ? '0' : 'auto';
      hud.style.marginRight = '0';
      hud.style.marginTop = '0';
      hud.style.width = '36px';
      hud.style.zIndex = '45';
      hud.style.pointerEvents = 'none';
      hud.style.willChange = 'auto';
    }

    function mkArrow(dir) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'scrollhud-arrow scrollhud-arrow-' + dir;
      btn.tabIndex = -1;
      btn.title = dir === 'up' ? '向上滚动' : '向下滚动';
      btn.innerHTML = svgArrow(dir);
      btn.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        var amount = Math.max(getClientH(el) * 0.72, 120);
        var top = getScrollTop(el) + (dir === 'up' ? -amount : amount);
        if (rootEl) window.scrollTo({ top: top, behavior: 'smooth' });
        else el.scrollBy({ top: dir === 'up' ? -amount : amount, behavior: 'smooth' });
        show(state);
      });
      return btn;
    }

    var up = mkArrow('up');
    var down = mkArrow('down');

    var track = document.createElement('div');
    track.className = 'scrollhud-track';
    var cursor = document.createElement('button');
    cursor.type = 'button';
    cursor.className = 'scrollhud-cursor';
    cursor.tabIndex = -1;
    cursor.title = '按住拖动滚动';
    cursor.innerHTML = '<span class="scrollhud-cursor-icon">' + svgIcon() + '</span>';
    track.appendChild(cursor);

    hud.appendChild(up);
    hud.appendChild(track);
    hud.appendChild(down);
    if (rootEl) {
      document.body.appendChild(hud);
    } else {
      // insert as first child for sticky positioning
      if (el.firstChild) el.insertBefore(hud, el.firstChild);
      else el.appendChild(hud);
    }

    state = { el: el, root: rootEl, flexHost: flexHost, hud: hud, track: track, cursor: cursor, up: up, down: down, hideTimer: 0 };
    if (map) map.set(el, state);

    var scrollTarget = rootEl ? window : el;
    scrollTarget.addEventListener('scroll', function () {
      if (!state.maxScroll || state.maxScroll <= 0) { update(state); show(state); return; }
      syncHud(state);
      show(state);
    }, { passive: true });
    var hoverTarget = rootEl ? document : el;
    hoverTarget.addEventListener('mousemove', function () { show(state); }, { passive: true });
    el.addEventListener('mouseenter', function () { show(state); }, { passive: true });
    el.addEventListener('mouseleave', function () { if (!drag || drag.state !== state) hideLater(state); }, { passive: true });

    cursor.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      e.stopPropagation();
      drag = { state: state, startY: e.clientY, startScroll: getScrollTop(el), pointerId: e.pointerId };
      try { cursor.setPointerCapture(e.pointerId); } catch (_) {}
      hud.classList.add('is-dragging');
      show(state);
    });

    return state;
  }

  function onDocPointerMove(e) {
    if (!drag) return;
    var d = drag;
    var st = d.state;
    var trackH = Math.max(1, st.track.clientHeight - 40);
    var maxScroll = Math.max(1, getScrollH(st.el) - getClientH(st.el));
    var dy = e.clientY - d.startY;
    var next = Math.min(maxScroll, Math.max(0, d.startScroll + (dy / trackH) * maxScroll));
    setScrollTop(st.el, next);
    update(st);
    show(st);
  }
  function onDocPointerUp(e) {
    if (!drag) return;
    var st = drag.state;
    try { if (drag.pointerId != null && st.cursor.releasePointerCapture) st.cursor.releasePointerCapture(drag.pointerId); } catch (_) {}
    drag = null;
    st.hud.classList.remove('is-dragging');
    hideLater(st);
  }
  document.addEventListener('pointermove', onDocPointerMove, { passive: true });
  document.addEventListener('pointerup', onDocPointerUp, { passive: true });
  document.addEventListener('pointercancel', onDocPointerUp, { passive: true });

  function show(state) {
    state.hud.classList.add('is-visible');
    clearTimeout(state.hideTimer);
    state.hideTimer = setTimeout(function () { if (drag && drag.state === state) return; state.hud.classList.remove('is-visible'); }, CFG.hideDelay);
  }
  function hideLater(state) {
    clearTimeout(state.hideTimer);
    state.hideTimer = setTimeout(function () { if (drag && drag.state === state) return; state.hud.classList.remove('is-visible'); }, CFG.hideDelay);
  }

  function scheduleUpdate(state) {
    if (state._raf) return;
    state._raf = raf(function () { state._raf = 0; update(state); });
  }

  function syncHud(state) {
    var el = state.el;
    var st = getScrollTop(el);
    var max = state.maxScroll;
    if (max <= 0) return;
    var pct = st / max;
    if (pct < 0) pct = 0; else if (pct > 1) pct = 1;
    if (state.flexHost) state.hud.style.transform = 'translate3d(0,' + Math.round(st) + 'px,0)';
    state.cursor.style.transform = 'translate3d(0,' + Math.round(pct * state.trackH) + 'px,0)';
    state.up.classList.toggle('is-disabled', st <= 2);
    state.down.classList.toggle('is-disabled', st >= max - 2);
  }

  function update(state) {
    var el = state.el;
    if (!el.isConnected) { if (state.hud.parentNode) state.hud.parentNode.removeChild(state.hud); return; }
    var sh = getScrollH(el), ch = getClientH(el), st = getScrollTop(el);
    var max = sh - ch;
    if (max <= CFG.minScroll) {
      state.maxScroll = 0;
      state.hud.classList.remove('is-active', 'is-visible');
      return;
    }
    state.maxScroll = max;
    state.hud.classList.add('is-active');

    if (state.root) {
      state.hud.style.height = ch + 'px';
    } else {
      state.hud.style.height = ch + 'px';
      state.hud.style.marginBottom = state.flexHost ? '0' : '-' + ch + 'px';
      state.hud.style.transform = '';
    }
    state.trackH = Math.max(40, state.track.clientHeight - 40);
    syncHud(state);
  }

  function scan(rootEl) {
    var scope = rootEl && rootEl.querySelectorAll ? rootEl : document;
    var nodes = scope.querySelectorAll ? scope.querySelectorAll('*') : [];
    if (scope !== document && isScrollable(scope)) attach(scope);
    for (var i = 0; i < nodes.length; i++) {
      if (isScrollable(nodes[i])) attach(nodes[i]);
    }
    var se = scrollingEl();
    if (isScrollable(se)) attach(se);
  }

  function attach(el) {
    if (observed && observed.has(el)) { var s = map.get(el); if (s) scheduleUpdate(s); return; }
    if (observed) observed.add(el);
    var state = ensureHud(el);
    states.push(state);
    scheduleUpdate(state);
  }

  function pruneAndRefresh() {
    for (var i = states.length - 1; i >= 0; i--) {
      var st = states[i];
      if (!st.el || !st.el.isConnected) {
        if (st.hud && st.hud.parentNode) st.hud.parentNode.removeChild(st.hud);
        states.splice(i, 1);
        continue;
      }
      scheduleUpdate(st);
    }
  }

  function requestScan() {
    if (pending) return;
    pending = true;
    raf(function () { pending = false; scan(document); pruneAndRefresh(); });
  }

  function init() {
    scan(document);
    if (root.MutationObserver) {
      new MutationObserver(function () { requestScan(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
    }
    root.addEventListener('resize', requestScan, { passive: true });
    document.addEventListener('toolbox:viewchange', function () { requestScan(); setTimeout(requestScan, 60); setTimeout(requestScan, 180); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  root.ScrollHUD = { scan: requestScan, update: requestScan };
})(typeof window !== 'undefined' ? window : this);
