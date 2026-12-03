/* Staging tracking: visits, sign-ups and feedback go to the Google Sheet behind STAGING_TRACK_URL.
   Testers get links ending in ?t=their-name so every row says who it came from. */
(function () {
  var me = document.currentScript, PAGE = (me && me.getAttribute('data-page')) || location.pathname;
  var URL_ = window.STAGING_TRACK_URL || '';
  var t = null;
  try { t = new URLSearchParams(location.search).get('t'); } catch (e) {}
  try { if (t) localStorage.setItem('fb_tester', t); else t = localStorage.getItem('fb_tester'); } catch (e) {}
  t = String(t || 'unknown').replace(/[^\w .@-]/g, '').slice(0, 40) || 'unknown';
  function send(type, data) {
    var body = { type: type, tester: t, page: PAGE, at: new Date().toISOString() };
    for (var k in (data || {})) body[k] = data[k];
    if (!URL_) { if (window.console) console.info('[staging] tracking is off', body); return Promise.resolve(false); }
    return fetch(URL_, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
      .then(function () { return true; }, function () { return false; });
  }
  window.stagingTrack = send;
  window.stagingTester = t;
  send('visit', { referrer: (document.referrer || '').slice(0, 200), device: (window.innerWidth < 700 ? 'phone' : 'desktop') });

  // Feedback button and panel
  var css = '.fbk-b{position:fixed;right:16px;bottom:16px;z-index:2147483000;background:#28316F;color:#fff;border:0;border-radius:999px;padding:12px 18px;font:700 15px Figtree,system-ui,sans-serif;box-shadow:0 8px 24px rgba(27,33,80,.3);cursor:pointer}' +
    '.fbk-p{position:fixed;right:16px;bottom:72px;z-index:2147483000;width:min(340px,calc(100vw - 32px));background:#fff;color:#1B2150;border:1px solid #DCDFEA;border-radius:16px;padding:18px;box-shadow:0 16px 48px rgba(27,33,80,.25);font:15px/1.45 Figtree,system-ui,sans-serif}' +
    '.fbk-p h3{margin:0 0 4px;font-size:17px}.fbk-p p{margin:0 0 12px;color:#5B6187;font-size:14px}.fbk-r{display:flex;gap:6px;margin:0 0 12px}' +
    '.fbk-r button{flex:1;min-height:40px;border:1px solid #DCDFEA;background:#fff;border-radius:10px;font:600 15px Figtree,system-ui,sans-serif;color:#1B2150;cursor:pointer}' +
    '.fbk-r button[aria-pressed=true]{background:#28316F;border-color:#28316F;color:#fff}' +
    '.fbk-p textarea{width:100%;box-sizing:border-box;min-height:90px;border:1px solid #DCDFEA;border-radius:10px;padding:10px;font:15px Figtree,system-ui,sans-serif;color:#1B2150}' +
    '.fbk-a{display:flex;gap:8px;justify-content:flex-end;margin-top:10px}.fbk-a button{min-height:40px;border-radius:10px;padding:0 14px;font:600 15px Figtree,system-ui,sans-serif;cursor:pointer}' +
    '.fbk-s{background:#C8480F;color:#fff;border:0}.fbk-c{background:#fff;color:#1B2150;border:1px solid #DCDFEA}';
  // Keep the tester's name in links between staging pages, for browsers that block saved data.
  function tagLinks() {
    if (t === 'unknown') return;
    document.querySelectorAll('a[href]').forEach(function (a) {
      try {
        var u = new URL(a.getAttribute('href'), location.href);
        if (u.origin !== location.origin || u.hash && u.pathname === location.pathname) return;
        u.searchParams.set('t', t); a.setAttribute('href', u.pathname + u.search + u.hash);
      } catch (e) {}
    });
  }
  function init() {
    tagLinks();
    if (PAGE === 'app') css += '@media(max-width:700px){.fbk-b{bottom:84px}.fbk-p{bottom:140px}}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'fbk-b'; b.textContent = 'Feedback';
    var p = document.createElement('div'); p.className = 'fbk-p'; p.hidden = true; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Send feedback');
    p.innerHTML = '<h3>How is this working for you?</h3><p>Tell us what confused you, what broke, or what you liked.</p>' +
      '<div class="fbk-r" role="group" aria-label="Rating from 1 to 5"><button type="button">1</button><button type="button">2</button><button type="button">3</button><button type="button">4</button><button type="button">5</button></div>' +
      '<label for="fbk-m" style="position:absolute;left:-9999px">Your feedback</label><textarea id="fbk-m" placeholder="What happened?"></textarea>' +
      '<div class="fbk-a"><button type="button" class="fbk-c">Close</button><button type="button" class="fbk-s">Send</button></div><p class="fbk-ok" role="status" style="margin:10px 0 0"></p>';
    document.body.appendChild(p); document.body.appendChild(b);
    var rating = '';
    p.querySelectorAll('.fbk-r button').forEach(function (x) { x.addEventListener('click', function () { rating = x.textContent; p.querySelectorAll('.fbk-r button').forEach(function (y) { y.setAttribute('aria-pressed', String(y === x)); }); }); });
    b.addEventListener('click', function () { p.hidden = !p.hidden; });
    p.querySelector('.fbk-c').addEventListener('click', function () { p.hidden = true; });
    p.querySelector('.fbk-s').addEventListener('click', function () {
      var m = p.querySelector('textarea').value.trim(), ok = p.querySelector('.fbk-ok');
      if (!m && !rating) { ok.textContent = 'Add a rating or a few words first.'; return; }
      send('feedback', { rating: rating, message: m.slice(0, 2000), screen: window.innerWidth + 'x' + window.innerHeight }).then(function (sent) {
        ok.textContent = sent ? 'Thanks, sent.' : 'Thanks. (Tracking is off on this copy, so it was not recorded.)';
        p.querySelector('textarea').value = ''; rating = ''; p.querySelectorAll('.fbk-r button').forEach(function (y) { y.setAttribute('aria-pressed', 'false'); });
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
