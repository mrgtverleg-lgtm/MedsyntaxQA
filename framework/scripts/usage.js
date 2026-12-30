/* Counts visits in Matomo (https://www.medsyntax.org/matomo/), without cookies.
   The page address holds the whole search (?s=...), so only the fixed texts below are sent, never location.href.
   For the same reason, don't add Matomo's own tracking code: it sends the page address.
   Nothing is sent from another address (localhost, a fork), after "Don't count my visits", or when the browser asks
   not to be tracked (Do Not Track, Global Privacy Control). To switch it off: remove this script from index.html. */
(function () {
  const MATOMO = 'https://www.medsyntax.org/matomo/matomo.php';
  const SITE_ID = 3; // "MedSyntax Framework" in Matomo
  const PAGE = 'https://mrgtverleg-lgtm.github.io/MedsyntaxQA/framework/';
  const OPT_OUT_KEY = 'medsyntax.usageOptOut';

  const box = document.getElementById('usage-opt-out');
  try { box.checked = localStorage.getItem(OPT_OUT_KEY) === '1'; } catch (e) { /* storage blocked */ }
  box.addEventListener('change', () => {
    try {
      if (box.checked) localStorage.setItem(OPT_OUT_KEY, '1');
      else localStorage.removeItem(OPT_OUT_KEY);
    } catch (e) { box.checked = false; /* storage blocked: the choice can't be kept */ }
  });

  const refused = navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  if (box.checked || refused || !location.href.startsWith(PAGE)) return;

  const visit = new URLSearchParams({
    idsite: SITE_ID, rec: 1, apiv: 1, send_image: 0, rand: String(Math.random()).slice(2),
    url: PAGE, action_name: 'MedSyntax Framework',
  });
  fetch(MATOMO + '?' + visit, { mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true })
    .catch(() => { /* Matomo can't be reached: the page works without it */ });
})();
