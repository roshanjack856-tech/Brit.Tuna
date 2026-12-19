/* ==========================================================
   REXBAZAAR  -  Cloudflare Turnstile CAPTCHA helper (free)
   1. Create a Turnstile widget at dash.cloudflare.com -> Turnstile
   2. Paste the SITE KEY (public) below, or in config.js as
      turnstileSiteKey: '...'
   3. Put the SECRET KEY only in Supabase ->
      Authentication -> Attack Protection -> CAPTCHA
   While SITE_KEY is empty the CAPTCHA is simply switched off.
========================================================== */
(function () {
  'use strict';

  var SITE_KEY = '0x4AAAAAAG3TYi5_wmUfQFOi';   // <-- paste your Turnstile SITE key here

  var key = (window.BT_CONFIG && window.BT_CONFIG.turnstileSiteKey) || SITE_KEY;
  var loading = null;

  function load() {
    if (window.turnstile) return Promise.resolve();
    if (loading) return loading;
    loading = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.async = true; s.defer = true;
      s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
    return loading;
  }

  function mount(el) {
    var off = { enabled: false, token: function () { return Promise.resolve(''); }, reset: function () {} };
    if (!key || !el) return off;

    var tok = '', id = null, waiters = [];
    function give(t) { tok = t; waiters.splice(0).forEach(function (w) { w(t); }); }

    load().then(function () {
      id = window.turnstile.render(el, {
        sitekey: key,
        theme: 'light',
        callback: function (t) { give(t); },
        'expired-callback': function () { tok = ''; },
        'error-callback': function () { tok = ''; }
      });
    }).catch(function () { give(''); });

    return {
      enabled: true,
      // resolves with the token (waits up to 15 s for the check to finish)
      token: function () {
        if (tok) return Promise.resolve(tok);
        return new Promise(function (res) {
          waiters.push(res);
          setTimeout(function () { res(tok); }, 15000);
        });
      },
      // a token works only once: call this after every attempt
      reset: function () {
        tok = '';
        try { if (id !== null && window.turnstile) window.turnstile.reset(id); } catch (e) {}
      }
    };
  }

  window.BTCaptcha = { mount: mount, enabled: !!key };
})();
