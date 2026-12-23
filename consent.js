/* Згода на кукі та аналітика сайту juliiyabrodska-tech.github.io
   НАЛАШТУВАННЯ: змініть лише блок CONFIG.
   provider: 'ga4' (Google Analytics 4, потрібна згода),
             'cloudflare' (Cloudflare Web Analytics, без кукі),
             'umami' (Umami Cloud, без кукі),
             'none' (аналітики немає).
   Поки ідентифікатор не вписано, аналітика не завантажується. */
(function () {
  var CONFIG = {
    provider: 'ga4',
    ga4Id: 'G-XM0JRGQW4R',          // ідентифікатор потоку даних GA4, формат G-XXXXXXXXXX
    cloudflareToken: '',            // токен Cloudflare Web Analytics
    umamiWebsiteId: ''              // Website ID з Umami Cloud
  };

  var KEY = 'yb-consent-v1';
  var lang = (document.documentElement.lang || 'uk').toLowerCase().indexOf('en') === 0 ? 'en' : 'uk';
  var T = {
    uk: {
      text: 'Я використовую Google Analytics, щоб розуміти, які сторінки корисні відвідувачам. Аналітика вмикається лише з вашої згоди.',
      accept: 'Прийняти', decline: 'Відхилити', more: 'Політика конфіденційності',
      privacy: '/privacy.html', aria: 'Згода на файли кукі'
    },
    en: {
      text: 'I use Google Analytics to understand which pages are useful to visitors. Analytics runs only with your consent.',
      accept: 'Accept', decline: 'Decline', more: 'Privacy policy',
      privacy: '/en/privacy.html', aria: 'Cookie consent'
    }
  }[lang];

  function idSet() {
    if (CONFIG.provider === 'ga4') return /^G-[A-Z0-9]+$/.test(CONFIG.ga4Id) && CONFIG.ga4Id !== 'G-XXXXXXXXXX';
    if (CONFIG.provider === 'cloudflare') return !!CONFIG.cloudflareToken;
    if (CONFIG.provider === 'umami') return !!CONFIG.umamiWebsiteId;
    return false;
  }
  var needsConsent = CONFIG.provider === 'ga4';

  function getChoice() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function setChoice(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function loadScript(src, attrs) {
    var s = document.createElement('script'); s.async = true; s.src = src;
    if (attrs) for (var k in attrs) s.setAttribute(k, attrs[k]);
    document.head.appendChild(s);
  }

  var loaded = false;
  function loadAnalytics() {
    if (loaded || !idSet()) return; loaded = true;
    if (CONFIG.provider === 'ga4') {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', CONFIG.ga4Id);
      loadScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CONFIG.ga4Id));
    } else if (CONFIG.provider === 'cloudflare') {
      loadScript('https://static.cloudflareinsights.com/beacon.min.js', { 'data-cf-beacon': JSON.stringify({ token: CONFIG.cloudflareToken }), defer: '' });
    } else if (CONFIG.provider === 'umami') {
      loadScript('https://cloud.umami.is/script.js', { 'data-website-id': CONFIG.umamiWebsiteId, defer: '' });
    }
  }

  function clearGaCookies() {
    var host = location.hostname, parts = host.split('.'), domains = ['', host];
    for (var i = 1; i < parts.length - 1; i++) domains.push('.' + parts.slice(i).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name.indexOf('_ga') === 0) {
        domains.forEach(function (d) {
          document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
        });
      }
    });
  }

  var css = '' +
    '#yb-consent{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:760px;margin:0 auto;' +
    'background:#0B2545;color:#F7F5F0;border-radius:14px;box-shadow:0 10px 30px rgba(11,37,69,.28);' +
    'padding:18px 20px;display:flex;gap:16px;align-items:center;flex-wrap:wrap;font:15px/1.5 Inter,system-ui,-apple-system,sans-serif}' +
    '#yb-consent p{margin:0;flex:1 1 320px}' +
    '#yb-consent a{color:#3DDC97;text-decoration:underline;text-underline-offset:2px}' +
    '#yb-consent .yb-btns{display:flex;gap:10px;flex-wrap:wrap}' +
    '#yb-consent button{font:600 15px/1 Inter,system-ui,sans-serif;border-radius:10px;padding:12px 18px;cursor:pointer;border:1.5px solid #3DDC97}' +
    '#yb-consent .yb-accept{background:#3DDC97;color:#0B2545}' +
    '#yb-consent .yb-decline{background:transparent;color:#F7F5F0}' +
    '#yb-consent button:focus-visible{outline:3px solid #F7F5F0;outline-offset:2px}' +
    '@media (max-width:560px){#yb-consent{left:10px;right:10px;bottom:10px;padding:16px}#yb-consent .yb-btns{width:100%}#yb-consent button{flex:1}}';

  function showBanner() {
    if (document.getElementById('yb-consent')) return;
    if (!document.getElementById('yb-consent-css')) {
      var st = document.createElement('style'); st.id = 'yb-consent-css'; st.textContent = css; document.head.appendChild(st);
    }
    var box = document.createElement('div');
    box.id = 'yb-consent'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', T.aria);
    box.innerHTML = '<p>' + T.text + ' <a href="' + T.privacy + '">' + T.more + '</a></p>' +
      '<div class="yb-btns"><button type="button" class="yb-decline">' + T.decline + '</button>' +
      '<button type="button" class="yb-accept">' + T.accept + '</button></div>';
    document.body.appendChild(box);
    box.querySelector('.yb-accept').addEventListener('click', function () { setChoice('granted'); box.remove(); loadAnalytics(); });
    box.querySelector('.yb-decline').addEventListener('click', function () {
      var was = getChoice(); setChoice('denied'); clearGaCookies(); box.remove();
      if (was === 'granted' && loaded) location.reload();
    });
  }

  // Посилання «Налаштування кукі» у футері (будь-який елемент з data-cookie-settings)
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-cookie-settings]') : null;
    if (t) { e.preventDefault(); showBanner(); }
  });

  function init() {
    if (CONFIG.provider === 'none') return;
    if (!idSet() && location.hash !== '#cookie-preview') return;   // без ідентифікатора банер не показується
    if (!needsConsent) { loadAnalytics(); return; }
    var c = getChoice();
    if (c === 'granted') loadAnalytics();
    else if (c !== 'denied') showBanner();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
