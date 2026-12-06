/* =========================================================
 * 命令速查通用构建器
 * 被 git / linux / windows / docker / shell / npm / maven /
 * python / curl / kubectl 等命令参考页共用。
 *
 * 用法：
 *   window.CmdRef.build({
 *     icon: 'i-terminal',
 *     title: 'Linux 命令速查',
 *     desc: '...',
 *     note: '...',                       // 可选提示文案
 *     searchPlaceholder: '...',
 *     searchAria: '...',
 *     data: { CATS, COMMANDS, OPTS, EX }
 *   });
 *
 * COMMANDS 条目字段：
 *   cmd, title, cat, desc, usage, example, tags
 *   opts      可选，字符串，格式「选项: 作用」每行一条
 *   pitfalls  可选，字符串，常见坑/注意
 *   example   可选；若 data.EX[cmd] 存在则优先使用
 * ========================================================= */
(function (root) {
  'use strict';

  var TB = root.Toolbox;
  if (!TB) return;

  var ui = TB.ui;

  function normalize(text) {
    return String(text || '').toLowerCase();
  }

  /** 分类栏：按可用宽度自适应，一行放不下的分类收进「更多」下拉 */
  function createCatBar(options) {
    options = options || {};
    var cats = options.cats || [];
    var active = options.active || cats[0] || '';

    var box = ui.el('div', 'cmdref-cats');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', '命令分类');

    function makeButton(cat) {
      var btn = ui.el('button', 'cmdref-cat', cat);
      btn.type = 'button';
      btn.setAttribute('data-cat', cat);
      btn.addEventListener('click', function () { choose(cat); });
      return btn;
    }

    var buttons = cats.map(makeButton);
    buttons.forEach(function (btn) { box.appendChild(btn); });

    var moreBtn = ui.el('button', 'cmdref-cat cmdref-cat-more', '更多 ▾');
    moreBtn.type = 'button';
    moreBtn.hidden = true;
    moreBtn.setAttribute('aria-haspopup', 'true');
    moreBtn.setAttribute('aria-expanded', 'false');
    box.appendChild(moreBtn);

    var menu = ui.el('div', 'cmdref-cat-menu');
    menu.hidden = true;
    var menuButtons = cats.map(makeButton);
    menuButtons.forEach(function (btn) { menu.appendChild(btn); });
    box.appendChild(menu);

    var hiddenCats = [];

    function closeMenu() {
      menu.hidden = true;
      moreBtn.setAttribute('aria-expanded', 'false');
    }

    function applyState() {
      buttons.concat(menuButtons).forEach(function (btn) {
        var on = btn.getAttribute('data-cat') === active;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var hiddenActive = hiddenCats.indexOf(active) >= 0;
      moreBtn.textContent = hiddenActive ? active + ' ▾' : '更多 ' + hiddenCats.length + ' ▾';
      moreBtn.classList.toggle('is-active', hiddenActive);
      moreBtn.setAttribute('aria-pressed', hiddenActive ? 'true' : 'false');
      menuButtons.forEach(function (btn) {
        btn.hidden = hiddenCats.indexOf(btn.getAttribute('data-cat')) < 0;
      });
    }

    function choose(cat) {
      active = cat;
      closeMenu();
      applyState();
      if (typeof options.onChange === 'function') options.onChange(cat);
    }

    var lastWidth = -1;
    function layout(force) {
      var avail = box.clientWidth;
      if (avail < 60 || !cats.length) return;
      if (!force && avail === lastWidth) return;
      lastWidth = avail;
      var cs = root.getComputedStyle(box);
      var gap = parseFloat(cs.columnGap || cs.gap || '0') || 0;

      buttons.forEach(function (btn) { btn.hidden = false; });
      moreBtn.hidden = false;
      moreBtn.textContent = '更多 ' + cats.length + ' ▾';
      var moreWidth = moreBtn.getBoundingClientRect().width;
      var widths = buttons.map(function (btn) { return btn.getBoundingClientRect().width; });
      moreBtn.hidden = true;

      var used = 0;
      var visible = 0;
      while (visible < cats.length) {
        var reserve = visible + 1 < cats.length ? gap + moreWidth + 16 : 0;
        var next = widths[visible] + (visible ? gap : 0);
        if (used + next + reserve > avail - 8) break;
        used += next;
        visible++;
      }
      if (!visible) visible = 1;

      var changed = hiddenCats.join('|') !== cats.slice(visible).join('|');
      hiddenCats = cats.slice(visible);
      buttons.forEach(function (btn, i) { btn.hidden = i >= visible; });
      moreBtn.hidden = hiddenCats.length === 0;
      if (changed) closeMenu();
      applyState();
    }

    moreBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = menu.hidden;
      menu.hidden = !open;
      moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('pointerdown', function (e) {
      if (!menu.hidden && !box.contains(e.target)) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });

    layout(true);
    if (root.ResizeObserver) {
      new root.ResizeObserver(function () { layout(); }).observe(box);
    } else {
      root.addEventListener('resize', function () { layout(true); });
    }

    return {
      root: box,
      relayout: function () { layout(true); },
      sync: function (next) {
        if (next != null) active = next;
        closeMenu();
        applyState();
      }
    };
  }

  function build(config) {
    config = config || {};
    var data = config.data || {};
    var CATS = data.CATS || [];
    var COMMANDS = data.COMMANDS || [];
    var OPTS = data.OPTS || {};
    var EX = data.EX || {};

    var state = {
      query: '',
      cat: '全部',
      open: Object.create(null)
    };

    function matchItem(item, query, cat) {
      if (cat && cat !== '全部' && item.cat !== cat) return false;
      if (!query) return true;

      var q = normalize(query);
      var hay = normalize(
        item.cmd + ' ' + item.title + ' ' + item.cat + ' ' + item.desc + ' ' +
        (item.usage || '') + ' ' + (item.example || '') + ' ' +
        (item.pitfalls || '') + ' ' + (item.opts || '') + ' ' +
        (OPTS[item.cmd] || '') + ' ' + (EX[item.cmd] || '') + ' ' +
        (item.tags || []).join(' ')
      );
      return hay.indexOf(q) >= 0;
    }

    var rootEl = ui.el('section', 't-page');
    rootEl.appendChild(ui.head({
      icon: config.icon || 'i-terminal',
      title: config.title || '命令速查',
      desc: config.desc || '',
      search: true
    }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');

    var searchWrap = ui.el('div', 'cmdref-search');
    var searchIcon = ui.icon('i-search', 'cmdref-search-icon');
    var searchInput = ui.el('input', 't-input cmdref-search-input');
    searchInput.type = 'search';
    searchInput.placeholder = config.searchPlaceholder || '搜索命令、用途或关键词…';
    searchInput.setAttribute('aria-label', config.searchAria || '搜索命令');
    searchInput.autocomplete = 'off';
    searchInput.spellcheck = false;
    var searchKbd = ui.el('kbd', 'cmdref-search-kbd', 'Ctrl F');
    searchWrap.appendChild(searchIcon);
    searchWrap.appendChild(searchInput);
    searchWrap.appendChild(searchKbd);
    options.appendChild(searchWrap);
    options.classList.add('cmdref-options');
    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    var countBadge = ui.el('span', 'badge', COMMANDS.length + ' 条');
    var clearBtn = ui.miniButton('清空', {
      icon: 'i-trash',
      danger: true,
      title: '清空搜索与筛选',
      onClick: function () {
        state.query = '';
        state.cat = '全部';
        searchInput.value = '';
        syncCats();
        resetCmdBodyScroll();
        render();
        searchInput.focus();
      }
    });
    actions.appendChild(countBadge);
    actions.appendChild(clearBtn);
    toolbar.appendChild(actions);

    var noteText = config.note || '命令速查内容在本地展示，仅供参考；执行前请确认系统环境。';
    var note = ui.el('div', 't-note');
    note.appendChild(ui.icon('i-lock'));
    note.appendChild(ui.el('span', '', noteText));
    rootEl.appendChild(note);
    rootEl.appendChild(toolbar);

    var catBar = createCatBar({
      cats: CATS,
      active: state.cat,
      onChange: function (cat) {
        state.cat = cat;
        resetCmdBodyScroll();
        render();
      }
    });
    rootEl.appendChild(catBar.root);
    catBar.relayout();

    function syncCats() {
      catBar.sync(state.cat);
    }

    var body = ui.el('div', 't-scroll cmdref-body');
    var list = ui.el('div', 'cmdref-list');
    body.appendChild(list);
    rootEl.appendChild(body);

    function resetCmdBodyScroll() {
      if (body) body.scrollTop = 0;
    }

    function render() {
      var items = [];
      COMMANDS.forEach(function (item) {
        if (matchItem(item, state.query, state.cat)) items.push(item);
      });

      list.textContent = '';
      countBadge.textContent = items.length + ' / ' + COMMANDS.length + ' 条';

      if (!items.length) {
        var empty = ui.el('div', 't-empty cmdref-empty');
        empty.appendChild(ui.icon('i-search'));
        empty.appendChild(ui.el('span', '', '没有匹配的命令，试试其他关键词'));
        list.appendChild(empty);
        return;
      }

      items.forEach(function (item) {
        list.appendChild(buildCard(item));
      });
    }

    function buildCard(item) {
      var card = ui.el('article', 'cmdref-card');
      card.setAttribute('data-cmd', item.cmd);

      var isOpen = !!state.open[item.cmd];
      if (isOpen) card.classList.add('is-open');

      var headBtn = ui.el('button', 'cmdref-card-head');
      headBtn.type = 'button';
      headBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');

      var left = ui.el('div', 'cmdref-card-main');
      var cmd = ui.el('code', 'cmdref-cmd', item.cmd);
      cmd.title = '点击复制命令';
      cmd.setAttribute('role', 'button');
      cmd.tabIndex = 0;
      var copyCmd = function (e) {
        if (e) e.stopPropagation();
        ui.copyText(item.cmd).then(function (ok) {
          ui.toast(ok ? '命令已复制' : '复制失败');
          if (ok) {
            cmd.classList.add('is-copied');
            setTimeout(function () { cmd.classList.remove('is-copied'); }, 1200);
          }
        });
      };
      cmd.addEventListener('click', copyCmd);
      cmd.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); copyCmd(e); }
      });
      var meta = ui.el('span', 'cmdref-meta');
      meta.appendChild(ui.el('span', 'cmdref-cat-tag', item.cat));
      meta.appendChild(ui.el('span', 'cmdref-title', item.title));
      left.appendChild(cmd);
      left.appendChild(meta);
      headBtn.appendChild(left);

      var actionsEl = ui.el('span', 'cmdref-card-actions');
      var expandBtn = ui.el('button', 'cmdref-expand-btn');
      expandBtn.type = 'button';
      expandBtn.title = '全屏查看该命令';
      expandBtn.setAttribute('aria-label', '全屏查看该命令');
      expandBtn.appendChild(ui.icon('i-maximize'));
      var fsPlaceholder = null;

      function setFsRect(rect) {
        card.style.setProperty('--cmdref-fs-top', rect.top + 'px');
        card.style.setProperty('--cmdref-fs-left', rect.left + 'px');
        card.style.setProperty('--cmdref-fs-width', rect.width + 'px');
        card.style.setProperty('--cmdref-fs-height', rect.height + 'px');
        card.style.setProperty('--cmdref-fs-right', (rect.left + rect.width) + 'px');
        card.style.setProperty('--cmdref-fs-bottom', (rect.top + rect.height) + 'px');
      }

      function restoreFromFullscreen() {
        if (fsPlaceholder && fsPlaceholder.parentNode) {
          fsPlaceholder.parentNode.insertBefore(card, fsPlaceholder);
          fsPlaceholder.parentNode.removeChild(fsPlaceholder);
        }
        fsPlaceholder = null;
        card._cmdrefFsPlaceholder = null;
        card.classList.remove('is-fullscreen', 'is-closing');
        card.style.removeProperty('--cmdref-fs-top');
        card.style.removeProperty('--cmdref-fs-left');
        card.style.removeProperty('--cmdref-fs-width');
        card.style.removeProperty('--cmdref-fs-height');
        card.style.removeProperty('--cmdref-fs-right');
        card.style.removeProperty('--cmdref-fs-bottom');
        if (!document.querySelector('.cmdref-card.is-fullscreen')) document.body.classList.remove('cmdref-fs-active');
      }

      function closeFullscreen() {
        if (!card.classList.contains('is-fullscreen')) return;
        if (fsPlaceholder) setFsRect(fsPlaceholder.getBoundingClientRect());
        card.classList.add('is-closing');
        expandBtn.title = '全屏查看该命令';
        expandBtn.setAttribute('aria-label', '全屏查看该命令');
        expandBtn.textContent = '';
        expandBtn.appendChild(ui.icon('i-maximize'));
        setTimeout(function () { restoreFromFullscreen(); }, 380);
      }

      expandBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var willOpen = !card.classList.contains('is-fullscreen');
        var others = document.querySelectorAll('.cmdref-card.is-fullscreen');
        others.forEach(function (c) {
          if (c === card) return;
          var ph = c._cmdrefFsPlaceholder;
          if (ph && ph.parentNode) { ph.parentNode.insertBefore(c, ph); ph.parentNode.removeChild(ph); }
          c._cmdrefFsPlaceholder = null;
          c.classList.remove('is-fullscreen', 'is-closing');
          document.body.classList.remove('cmdref-fs-active');
          var btn = c.querySelector('.cmdref-expand-btn');
          if (btn) {
            btn.textContent = '';
            btn.appendChild(ui.icon('i-maximize'));
            btn.title = '全屏查看该命令';
            btn.setAttribute('aria-label', '全屏查看该命令');
          }
        });
        if (willOpen) {
          var rect = card.getBoundingClientRect();
          if (!fsPlaceholder) {
            fsPlaceholder = document.createElement('div');
            fsPlaceholder.className = 'cmdref-fs-placeholder';
            fsPlaceholder.style.height = rect.height + 'px';
            fsPlaceholder.style.display = 'block';
            card._cmdrefFsPlaceholder = fsPlaceholder;
            card.parentNode.insertBefore(fsPlaceholder, card);
          }
          setFsRect(rect);
          document.body.appendChild(card);
          card.classList.add('is-open', 'is-fullscreen');
          card.classList.remove('is-closing');
          detail.hidden = false;
          headBtn.setAttribute('aria-expanded', 'true');
          toggle.textContent = '收起';
          expandBtn.title = '退出全屏';
          expandBtn.setAttribute('aria-label', '退出全屏');
          expandBtn.textContent = '';
          expandBtn.appendChild(ui.icon('i-minimize'));
          document.body.classList.add('cmdref-fs-active');
        } else {
          closeFullscreen();
        }
      });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && card.classList.contains('is-fullscreen')) {
          e.stopPropagation();
          closeFullscreen();
        }
      });

      var toggle = ui.el('span', 'cmdref-toggle', isOpen ? '收起' : '详情');
      actionsEl.appendChild(expandBtn);
      actionsEl.appendChild(toggle);
      headBtn.appendChild(actionsEl);

      headBtn.addEventListener('click', function () {
        if (card.classList.contains('is-fullscreen')) return;
        var open = !state.open[item.cmd];
        state.open[item.cmd] = open;
        card.classList.toggle('is-open', open);
        headBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.textContent = open ? '收起' : '详情';
        detail.hidden = !open;
      });

      card.appendChild(headBtn);

      var detail = ui.el('div', 'cmdref-detail');
      detail.hidden = !isOpen;

      detail.appendChild(ui.el('p', 'cmdref-desc', item.desc));

      if (item.usage) {
        detail.appendChild(sectionBlock('用法', item.usage, item));
      }
      var opts = item.opts || OPTS[item.cmd];
      if (opts) {
        detail.appendChild(optionBlock(opts));
      }
      var samples = EX[item.cmd] || item.example;
      if (samples) {
        detail.appendChild(sectionBlock('示例', samples, item));
      }
      if (item.pitfalls) {
        detail.appendChild(sectionBlock('常见坑 / 注意', item.pitfalls, item));
      }

      card.appendChild(detail);
      return card;
    }

    function optionBlock(text) {
      var wrap = ui.el('div', 'cmdref-block');
      var head = ui.el('div', 'cmdref-block-head');
      head.appendChild(ui.el('span', 'cmdref-block-label', '常用选项'));
      head.appendChild(ui.miniButton('', {
        icon: 'i-copy',
        title: '复制常用选项',
        onClick: function () {
          ui.copyText(text).then(function (ok) {
            ui.toast(ok ? '已复制' : '复制失败');
          });
        }
      }));
      wrap.appendChild(head);

      var list = ui.el('dl', 'cmdref-opts');
      String(text).split('\n').forEach(function (line) {
        var sep = line.indexOf(': ');
        if (sep < 0) {
          list.appendChild(ui.el('dd', 'cmdref-opt-note', line));
          return;
        }
        var row = ui.el('div', 'cmdref-opt-row');
        row.appendChild(ui.el('dt', 'cmdref-opt-term', line.slice(0, sep)));
        row.appendChild(ui.el('dd', 'cmdref-opt-def', line.slice(sep + 2)));
        list.appendChild(row);
      });
      wrap.appendChild(list);
      return wrap;
    }

    function detectCmdLang(text, item) {
      var cmd = ((item && item.cmd) || '').toLowerCase();
      var src = String(text || '');
      if (root.Syntax && root.Syntax.detect) {
        var d = root.Syntax.detect(src);
        if (d && d !== 'text') return d;
      }
      if (/^(git|docker|kubectl|helm|npm|pnpm|yarn|node|python|pip|curl|wget|ssh|scp|rsync|tar|grep|find|awk|sed|ls|cd|cat|echo|sudo|chmod|chown|ps|kill|systemctl|journalctl|apt|apt-get|dnf|yum|brew|make|go|cargo|java|mvn|gradle)/.test(cmd)) return 'shell';
      if (/^(dir|copy|move|del|type|findstr|ipconfig|netsh|powershell|pwsh|Get-|Set-|New-|Remove-|Test-|Invoke-|Start-|Stop-)/i.test((item && item.cmd) || '')) return 'shell';
      if (/[#]|\$\w|\b(echo|export|sudo|cd|ls|grep|awk|sed|cat|chmod|chown|mkdir|rm|cp|mv|set|docker|git)\b/.test(src)) return 'shell';
      return 'shell';
    }

    function extractCmdFromLine(line) {
      var trimmed = String(line || '').trim();
      if (!trimmed) return null;
      if (trimmed.charAt(0) === '#') return null;
      var hash = trimmed.indexOf('#');
      var cmdPart = (hash >= 0 ? trimmed.slice(0, hash) : trimmed).replace(/\s+$/, '');
      if (!cmdPart || cmdPart.length < 2) return null;
      // Skip descriptive/prose lines (CJK-heavy, or no command-like token)
      if (/[\u3400-\u9FFF\uF900-\uFAFF]/.test(cmdPart)) return null;
      if (!/^[A-Za-z0-9_./~$"'\-\\(]/.test(cmdPart)) return null;
      return cmdPart;
    }

    function sectionBlock(label, text, item) {
      var wrap = ui.el('div', 'cmdref-block is-terminal');
      var head = ui.el('div', 'cmdref-block-head');
      var title = ui.el('div', 'cmdref-block-title');
      var dots = ui.el('span', 'cmdref-term-dots');
      dots.innerHTML = '<i></i><i></i><i></i>';
      title.appendChild(dots);
      title.appendChild(ui.el('span', 'cmdref-block-label', label));
      head.appendChild(title);

      var actionsEl = ui.el('div', 'cmdref-block-actions');
      var autoLang = detectCmdLang(text, item) || 'text';
      var langSel = document.createElement('select');
      langSel.className = 'cmdref-lang-select';
      langSel.title = '切换高亮语言';
      var langOptions = (root.Syntax && root.Syntax.LANGUAGES ? root.Syntax.LANGUAGES : [{ id: 'text', label: '纯文本' }, { id: 'shell', label: 'Shell / 命令' }]);
      var optAuto = document.createElement('option');
      optAuto.value = autoLang;
      optAuto.textContent = '自动 (' + (root.Syntax && root.Syntax.labelOf ? root.Syntax.labelOf(autoLang) : autoLang) + ')';
      langSel.appendChild(optAuto);
      for (var lo = 0; lo < langOptions.length; lo++) {
        var loid = langOptions[lo].id;
        if (loid === autoLang) continue;
        var opt = document.createElement('option');
        opt.value = loid;
        opt.textContent = langOptions[lo].label;
        langSel.appendChild(opt);
      }
      langSel.value = autoLang;
      actionsEl.appendChild(langSel);
      var copyBtn = ui.miniButton('复制', {
        icon: 'i-copy',
        title: '复制' + label,
        onClick: function () {
          ui.copyText(text).then(function (ok) {
            ui.toast(ok ? '已复制' : '复制失败');
            if (ok) {
              copyBtn.classList.add('cmdref-copy-feedback');
              copyBtn.title = '已复制';
              var labelNode = copyBtn.querySelector('span');
              var old = labelNode ? labelNode.textContent : '';
              if (labelNode) labelNode.textContent = '已复制';
              setTimeout(function () {
                copyBtn.classList.remove('cmdref-copy-feedback');
                copyBtn.title = '复制' + label;
                if (labelNode) labelNode.textContent = old || '复制';
              }, 1200);
            }
          });
        }
      });
      actionsEl.appendChild(copyBtn);
      head.appendChild(actionsEl);
      wrap.appendChild(head);

      var pre = ui.el('pre', 'cmdref-pre');
      var lines = String(text).split(/\r?\n/);

      function renderPre(useLang) {
        pre.setAttribute('data-lang', useLang || 'text');
        pre.innerHTML = '';
        if (root.Syntax && root.Syntax.highlight && useLang && useLang !== 'text') {
          var highlighted = root.Syntax.highlight(useLang, text);
          var hLines = highlighted.split(/\r?\n/);
          for (var i = 0; i < hLines.length; i++) {
            var lineWrap = document.createElement('div');
            lineWrap.className = 'cmdref-line';
            var lineContent = document.createElement('span');
            lineContent.className = 'cmdref-line-text';
            lineContent.innerHTML = hLines[i] === '' ? ' ' : hLines[i];
            lineWrap.appendChild(lineContent);
            var rawCmd = extractCmdFromLine(lines[i] || '');
            if (rawCmd) {
              (function (cmdText) {
                var lbtn = document.createElement('button');
                lbtn.type = 'button';
                lbtn.className = 'cmdref-line-copy';
                lbtn.title = '复制此命令';
                lbtn.textContent = '复制';
                lbtn.addEventListener('click', function (ev) {
                  ev.preventDefault();
                  ev.stopPropagation();
                  ui.copyText(cmdText).then(function (ok) {
                    ui.toast(ok ? '已复制命令' : '复制失败');
                    if (ok) {
                      lbtn.classList.add('is-copied');
                      lbtn.textContent = '已复制';
                      setTimeout(function () { lbtn.classList.remove('is-copied'); lbtn.textContent = '复制'; }, 1100);
                    }
                  });
                });
                lineWrap.appendChild(lbtn);
              })(rawCmd);
            }
            pre.appendChild(lineWrap);
          }
          pre.classList.add('is-highlighted');
        } else {
          for (var j = 0; j < lines.length; j++) {
            var lw = document.createElement('div');
            lw.className = 'cmdref-line';
            var lc = document.createElement('span');
            lc.className = 'cmdref-line-text';
            lc.textContent = lines[j];
            lw.appendChild(lc);
            var rc = extractCmdFromLine(lines[j] || '');
            if (rc) {
              (function (cmdText) {
                var lb = document.createElement('button');
                lb.type = 'button';
                lb.className = 'cmdref-line-copy';
                lb.title = '复制此命令';
                lb.textContent = '复制';
                lb.addEventListener('click', function (ev) {
                  ev.preventDefault();
                  ev.stopPropagation();
                  ui.copyText(cmdText).then(function (ok) {
                    ui.toast(ok ? '已复制命令' : '复制失败');
                    if (ok) {
                      lb.classList.add('is-copied');
                      lb.textContent = '已复制';
                      setTimeout(function () { lb.classList.remove('is-copied'); lb.textContent = '复制'; }, 1100);
                    }
                  });
                });
                lw.appendChild(lb);
              })(rc);
            }
            pre.appendChild(lw);
          }
          pre.classList.toggle('is-highlighted', !!(useLang && useLang !== 'text' && root.Syntax && root.Syntax.highlight));
        }
      }

      renderPre(autoLang);
      langSel.addEventListener('change', function () { renderPre(langSel.value); });
      wrap.appendChild(pre);
      return wrap;
    }

    var runSearch = ui.debounce(function () {
      state.query = searchInput.value.trim();
      render();
    }, 120);

    searchInput.addEventListener('input', runSearch);

    render();

    return {
      root: rootEl,
      focus: function () { searchInput.focus(); },
      find: function () {
        searchInput.focus();
        searchInput.select();
        return true;
      }
    };
  }

  root.CmdRef = { build: build };
})(typeof window !== 'undefined' ? window : this);
