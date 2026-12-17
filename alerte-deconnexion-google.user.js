// ==UserScript==
// @name        Alerte déconnexion Google Workspace
// @namespace   local.alerte-deconnexion-google
// @version     1.0
// @homepageURL https://github.com/Fileboss/alerte-deconnexion-google
// @downloadURL https://raw.githubusercontent.com/Fileboss/alerte-deconnexion-google/main/alerte-deconnexion-google.user.js
// @updateURL   https://raw.githubusercontent.com/Fileboss/alerte-deconnexion-google/main/alerte-deconnexion-google.user.js
// @license     MIT
// @description Vérifie régulièrement que la session Google est active et lance une grosse alerte (notif répétée, son, titre qui clignote) si elle a expiré.
// @match       https://mail.google.com/*
// @match       https://chat.google.com/*
// @grant       GM_xmlhttpRequest
// @grant       GM_notification
// @connect     mail.google.com
// @connect     chat.google.com
// @connect     accounts.google.com
// @run-at      document-idle
// @noframes
// ==/UserScript==

(() => {
  const CHECK_EVERY_MS = 3 * 60 * 1000;   // vérification toutes les 3 min
  const REPEAT_ALERT_MS = 2 * 60 * 1000;  // re-notifie toutes les 2 min tant que pas reconnecté

  // Compte concerné : celui de l'onglet (/u/0/, /u/1/…)
  const m = location.pathname.match(/\/u\/(\d+)/);
  const idx = m ? m[1] : '0';
  const probeUrl = location.host === 'mail.google.com'
    ? `https://mail.google.com/mail/u/${idx}/`
    : `https://chat.google.com/u/${idx}/`;

  const originalTitle = () => document.title.replace(/^⚠️ DÉCONNECTÉ — /, '');
  let alerting = false;
  let repeatTimer = null;
  let flashTimer = null;

  function beep() {
    try {
      const ctx = new AudioContext();
      [0, 0.35, 0.7].forEach((t) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.frequency.value = 880;
        g.gain.value = 0.3;
        o.connect(g).connect(ctx.destination);
        o.start(ctx.currentTime + t);
        o.stop(ctx.currentTime + t + 0.2);
      });
    } catch (_) { /* son bloqué : tant pis, la notif suffit */ }
  }

  function notify() {
    GM_notification({
      title: '⚠️ Google : tu es déconnecté',
      text: 'Ta session Google a expiré. Clique pour te reconnecter, sinon tu ne reçois plus rien.',
      tag: 'alerte-deconnexion-google',
      onclick: () => { window.focus(); location.reload(); },
    });
    beep();
  }

  function startAlert() {
    if (alerting) return;
    alerting = true;
    notify();
    repeatTimer = setInterval(notify, REPEAT_ALERT_MS);
    let on = false;
    flashTimer = setInterval(() => {
      on = !on;
      document.title = on ? '⚠️ DÉCONNECTÉ — ' + originalTitle() : originalTitle();
    }, 1000);
  }

  function stopAlert() {
    if (!alerting) return;
    alerting = false;
    clearInterval(repeatTimer);
    clearInterval(flashTimer);
    document.title = originalTitle();
  }

  function check() {
    GM_xmlhttpRequest({
      method: 'GET',
      url: probeUrl,
      timeout: 20000,
      onload: (r) => {
        let host = '';
        try { host = new URL(r.finalUrl).host; } catch (_) {}
        if (host === 'accounts.google.com' || r.status === 401) startAlert();
        else if (r.status === 200) stopAlert();
      },
      // Erreur réseau / timeout (wifi coupé, veille…) : on ne conclut rien.
      onerror: () => {},
      ontimeout: () => {},
    });
  }

  check();
  setInterval(check, CHECK_EVERY_MS);
  // Re-vérifie dès qu'on revient sur l'onglet ou que le Mac sort de veille
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
  window.addEventListener('online', check);
})();
