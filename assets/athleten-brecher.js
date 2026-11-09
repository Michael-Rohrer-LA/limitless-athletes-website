/* Optional calendar enhancement. Direct booking and all content work without JS. */
(() => {
  'use strict';
  const namespace = 'kostenloses-telefongesprach-fur-allfallige-fragen';
  const toggle = document.querySelector('.calendar-toggle');
  const calendar = document.getElementById('audit-calendar');
  if (!toggle || !calendar) return;
  let initialized = false;

  function initializeCalendar() {
    if (initialized) return;
    initialized = true;
    // Cal.com's queue API loads only when the visitor requests the calendar.
    if (!window.Cal) {
      const queue = (api, args) => api.q.push(args);
      window.Cal = function () {
        const cal = window.Cal;
        const args = arguments;
        if (args[0] === 'init') {
          const api = function () { queue(api, arguments); };
          api.q = [];
          cal.ns[args[1]] = cal.ns[args[1]] || api;
          queue(cal.ns[args[1]], args);
          queue(cal, ['initNamespace', args[1]]);
        } else queue(cal, args);
      };
      window.Cal.q = [];
      window.Cal.ns = {};
      window.Cal.loaded = true;
      const script = document.createElement('script');
      script.src = 'https://app.cal.com/embed/embed.js';
      script.async = true;
      script.addEventListener('error', () => {
        calendar.querySelector('.calendar-status').textContent = 'Der Kalender konnte nicht geladen werden. Über den Buchungsbutton oben kannst du deinen Termin direkt bei Cal.com auswählen.';
      });
      document.head.appendChild(script);
    }
    window.Cal.config = window.Cal.config || {};
    window.Cal.config.forwardQueryParams = true;
    window.Cal('init', namespace, { origin: 'https://app.cal.com' });
    const api = window.Cal.ns[namespace];
    api('on', {
      action: 'bookingSuccessfulV2',
      callback: event => {
        if (window.LAMarketing) window.LAMarketing.schedule(event);
      }
    });
    api('inline', {
      elementOrSelector: '#audit-cal-inline',
      calLink: `michaelrohrer/${namespace}`,
      config: { layout: 'month_view', useSlotsViewOnSmallScreen: 'true', theme: 'dark' }
    });
    api('ui', { hideEventTypeDetails: true, layout: 'month_view', theme: 'dark' });
  }

  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const opening = calendar.hidden;
    calendar.hidden = !opening;
    toggle.setAttribute('aria-expanded', String(opening));
    toggle.innerHTML = opening
      ? 'Kalender ausblenden <span aria-hidden="true">↑</span>'
      : 'Oder Kalender direkt hier anzeigen <span aria-hidden="true">↓</span>';
    if (opening) initializeCalendar();
  });
})();
