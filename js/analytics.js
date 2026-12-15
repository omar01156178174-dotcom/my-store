// Driply: توحيد الدومين + الإحصائيات (Microsoft Clarity + Meta Pixel)
// عشان تشغّل الإحصائيات: حط الـ ID في السطرين دول بس.
const CLARITY_ID = 'ztivm8us42';      // من clarity.microsoft.com → Settings → Overview → Project ID
const META_PIXEL_ID = '1531063345504093';   // من Meta Events Manager → Data sources → Pixel ID (رقم)

// www.driplyeg.com و driplyeg.com كانوا بيتعاملوا كموقعين مختلفين، فالسلة كانت بتضيع لما تتنقل بينهم.
// كله بيتحوّل على driplyeg.com عشان السلة تفضل واحدة.
(function () {
  if (location.hostname === 'www.driplyeg.com') {
    location.replace('https://driplyeg.com' + location.pathname + location.search + location.hash);
  }
  // نطلب من المتصفح ميمسحش بيانات الموقع (السلة) لوحده
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
})();

(function () {
  if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') return;
  if (CLARITY_ID) {
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', CLARITY_ID);
  }
  if (META_PIXEL_ID) {
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('set', 'autoConfig', false, META_PIXEL_ID);
    fbq('init', META_PIXEL_ID);
    fbq('track', 'PageView');
  }
})();

// أحداث المبيعات: ViewContent / AddToCart / InitiateCheckout / Purchase
function dTrack(event, params) {
  try {
    if (window.fbq) fbq('track', event, Object.assign({ currency: 'EGP' }, params || {}));
    if (window.clarity) clarity('event', event);
  } catch (e) {}
}
