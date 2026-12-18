/* GENERATED from src/extension-bridge.js. Edit src/ and rebuild. */
/* =========================================================================
   AI Source Scraper — extension storage bridge (ISOLATED world)
   The panel runs in the MAIN world, where chrome.storage is not exposed.
   This script listens for window.postMessage requests from the panel and
   relays them to chrome.storage.local, then posts the value back.
   Cross-site by design: chrome.storage.local is shared by the extension
   across all @match hosts, so a value entered on one platform is available
   on the others.
   ========================================================================= */

(function () {
  'use strict';

  var KEY = 'aisc_custom_framings_v1';

  window.addEventListener('message', function (e) {
    if (e.source !== window || !e.data || e.data.__aiscStore !== 'get') return;
    try {
      chrome.storage.local.get([KEY], function (res) {
        var value = res && res[KEY];
        window.postMessage({
          __aiscStore: 'reply',
          nonce: e.data.nonce,
          value: Array.isArray(value) ? value : []
        }, '*');
      });
    } catch (err) {
      window.postMessage({ __aiscStore: 'reply', nonce: e.data.nonce, value: [] }, '*');
    }
  });

  window.addEventListener('message', function (e) {
    if (e.source !== window || !e.data || e.data.__aiscStore !== 'set') return;
    var value = Array.isArray(e.data.value) ? e.data.value.filter(function (s) {
      return typeof s === 'string' && s.trim();
    }) : [];
    try {
      var obj = {};
      obj[KEY] = value;
      chrome.storage.local.set(obj);
    } catch (err) { /* storage unavailable; the in-page cache still holds the value */ }
  });
})();

