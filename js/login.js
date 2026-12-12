/* =========================================================
 * 登录 / 会话：启动时检查 /api/me，未登录则盖一层登录页。
 * 本地 file:// 或没有后端时自动进入离线模式，不遮挡工具。
 * ========================================================= */
(function () {
  'use strict';

  var state = { user: '', csrf: '', ready: false, local: false };
  var overlay = null;

  function api(path, options) {
    options = options || {};
    var init = {
      method: options.method || 'GET',
      credentials: 'same-origin',
      cache: 'no-store'
    };

    if (options.body !== undefined) {
      var headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers || {});
      if (state.csrf && options.csrf !== false) headers['X-CSRF-Token'] = state.csrf;
      init.headers = headers;
      init.body = JSON.stringify(options.body);
    }

    return fetch(path, init).then(function (response) {
      return response.json().then(function (data) {
        return { ok: response.ok, status: response.status, data: data || {} };
      }, function () {
        return { ok: response.ok, status: response.status, data: {} };
      });
    });
  }

  function addLogoutButton() {
    var host = document.querySelector('.sidebar-foot-actions');
    if (!host || host.querySelector('.auth-logout')) return;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'icon-btn auth-logout';
    btn.title = '退出登录（' + state.user + '）';
    btn.setAttribute('aria-label', '退出登录');
    btn.textContent = '退出';
    btn.addEventListener('click', function () {
      api('/api/logout', { method: 'POST', body: {} }).then(function () {
        location.reload();
      });
    });
    host.insertBefore(btn, host.firstChild);
  }

  function showOverlay() {
    if (overlay) return;

    overlay = document.createElement('div');
    overlay.className = 'auth-overlay';
    overlay.innerHTML = ''
      + '<div class="auth-card">'
      + '  <div class="auth-mark" aria-hidden="true">{ }</div>'
      + '  <h1>开发工具箱</h1>'
      + '  <p class="auth-sub">登录后使用接口调试、工作区保存与代理功能；其余工具也可离线使用。</p>'
      + '  <form class="auth-form" autocomplete="on">'
      + '    <label class="auth-field"><span>用户名</span>'
      + '      <input class="t-input" name="username" autocomplete="username" spellcheck="false" required></label>'
      + '    <label class="auth-field"><span>密码</span>'
      + '      <input class="t-input" name="password" type="password" autocomplete="current-password" required></label>'
      + '    <button class="btn btn-primary auth-submit" type="submit">登录</button>'
      + '    <p class="auth-error" role="alert"></p>'
      + '  </form>'
      + '</div>';

    document.body.appendChild(overlay);

    var form = overlay.querySelector('.auth-form');
    var error = overlay.querySelector('.auth-error');
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var username = form.elements.username.value.trim();
      var password = form.elements.password.value;
      if (!username || !password) {
        error.textContent = '请输入用户名和密码';
        return;
      }

      error.textContent = '正在登录…';
      api('/api/login', { method: 'POST', body: { username: username, password: password }, csrf: false })
        .then(function (result) {
          if (result.ok) {
            location.reload();
            return;
          }
          error.textContent = result.data && result.data.error ? result.data.error : '登录失败';
        })
        .catch(function () {
          error.textContent = '无法连接服务，请确认已启动 npm start';
        });
    });

    form.elements.username.focus();
  }

  function boot() {
    fetch('/api/me', { credentials: 'same-origin', cache: 'no-store' }).then(function (response) {
      if (response.status === 401) {
        showOverlay();
        return;
      }
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json().then(function (data) {
        state.user = data.username || '';
        state.csrf = data.csrfToken || '';
        state.ready = true;
        addLogoutButton();
      });
    }).catch(function () {
      /* 离线 / file:// / 静态托管：没有后端时保持原有用法 */
      state.local = true;
      state.ready = true;
    });
  }

  window.Auth = {
    get user() { return state.user; },
    get csrfToken() { return state.csrf; },
    get isLocal() { return state.local; },
    get isReady() { return state.ready; },
    api: api,
    expire: function () {
      state.user = '';
      state.csrf = '';
      showOverlay();
    }
  };

  boot();
})();
