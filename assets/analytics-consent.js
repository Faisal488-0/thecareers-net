/* TheCareers — optional Google Analytics 4, loaded ONLY after the visitor accepts.
 * - Nothing is loaded or stored by Google before consent.
 * - Respects Global Privacy Control and Do Not Track (no banner, no analytics).
 * - Sends only origin + path: query strings and #fragments (search terms, reset/auth tokens) are stripped.
 * - Choice is kept in localStorage; window.tcAnalyticsSettings() reopens the choice (used on privacy.html).
 */
(() => {
  'use strict';
  if (window.__TC_ANALYTICS__) return;
  window.__TC_ANALYTICS__ = true;

  const MEASUREMENT_ID = 'G-69Y5E7Q3RE';
  const KEY = 'tc_analytics_consent_v1';
  const host = location.hostname.toLowerCase().replace(/^www\./, '');
  if (host !== 'thecareers.net') return; // never on localhost, previews or forks

  const optedOutByBrowser = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  const ar = (document.documentElement.lang || '').toLowerCase().startsWith('ar');
  const t = ar
    ? { msg: 'نستخدم Google Analytics لفهم استخدام الموقع وتحسينه، فقط إذا وافقت. لا نرسل محتوى سيرتك الذاتية أو بريدك أو كلمات بحثك.', yes: 'موافق', no: 'رفض', more: 'سياسة الخصوصية', label: 'إعدادات ملفات تعريف الارتباط' }
    : { msg: 'We use Google Analytics to understand and improve the site — only if you agree. We never send your CV content, email or search terms.', yes: 'Accept', no: 'Decline', more: 'Privacy policy', label: 'Cookie settings' };

  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const write = (v) => { try { localStorage.setItem(KEY, v); } catch {} };

  const cleanLocation = () => location.origin + location.pathname;

  let loaded = false;
  function loadAnalytics() {
    if (loaded) return; loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', MEASUREMENT_ID, {
      page_location: cleanLocation(),
      page_referrer: document.referrer ? new URL(document.referrer).origin + '/' : undefined,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + MEASUREMENT_ID;
    document.head.appendChild(s);
  }

  function clearGaCookies() {
    const domains = ['', '.' + host, '.' + location.hostname];
    document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter((n) => /^_ga/.test(n)).forEach((n) => {
      domains.forEach((d) => { document.cookie = n + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : ''); });
    });
  }

  function banner() {
    if (document.getElementById('tc-consent')) return;
    const box = document.createElement('section');
    box.id = 'tc-consent';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', t.label);
    box.dir = ar ? 'rtl' : 'ltr';
    box.style.cssText = 'position:fixed;inset-inline:12px;bottom:12px;z-index:2147483000;max-width:560px;margin-inline:auto;' +
      'background:#0b1220;color:#e5edf7;border:1px solid #2b3a55;border-radius:14px;padding:14px 16px;' +
      'font:14px/1.5 Inter,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35)';
    const p = document.createElement('p');
    p.style.margin = '0 0 10px';
    p.textContent = t.msg + ' ';
    const a = document.createElement('a');
    a.href = '/privacy.html#cookies'; a.textContent = t.more;
    a.style.cssText = 'color:#7cc4ff;text-decoration:underline';
    p.appendChild(a);
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end';
    const mk = (label, primary) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = label;
      b.style.cssText = 'min-height:40px;padding:0 16px;border-radius:10px;cursor:pointer;font:inherit;font-weight:600;' +
        (primary ? 'background:#2f80ed;color:#fff;border:1px solid #2f80ed' : 'background:transparent;color:#e5edf7;border:1px solid #4a5d80');
      return b;
    };
    const no = mk(t.no, false), yes = mk(t.yes, true); // equal prominence of choice, no pre-ticked consent
    no.addEventListener('click', () => { write('denied'); clearGaCookies(); box.remove(); });
    yes.addEventListener('click', () => { write('granted'); box.remove(); loadAnalytics(); });
    row.append(no, yes);
    box.append(p, row);
    document.body.appendChild(box);
  }

  window.tcAnalyticsSettings = () => {
    if (optedOutByBrowser) return;
    const had = read() === 'granted';
    try { localStorage.removeItem(KEY); } catch {}
    if (had) { clearGaCookies(); location.reload(); return; } // unload gtag cleanly
    banner();
  };

  if (optedOutByBrowser) return;
  const choice = read();
  if (choice === 'granted') loadAnalytics();
  else if (choice !== 'denied') {
    if (document.body) banner(); else document.addEventListener('DOMContentLoaded', banner, { once: true });
  }
})();
