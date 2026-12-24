// Customer report page (/report.html?id=CP-XXXXXXXX), linked from the WhatsApp message the team sends.
// The PDF is stored on the inspection app's file server, whose address carries another brand name,
// so it is fetched here and opened as a file of this page: the customer only sees carmasters.co.in.
(function () {
  'use strict';
  const FILES = 'https://cdn.carparakh.in';
  const $ = id => document.getElementById(id);
  const id = (new URLSearchParams(location.search).get('id') || '').trim().toUpperCase();
  const fileName = 'Car-PDI-Masters-Report-' + id + '.pdf';
  let fileUrl = '';

  function show(heading, status, buttons) {
    $('reportHeading').textContent = heading;
    $('reportStatus').textContent = status;
    for (const b of ['reportOpen', 'reportDownload', 'reportRetry']) $(b).hidden = !buttons.includes(b);
  }

  function download() {
    const a = document.createElement('a');
    a.href = fileUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function load() {
    if (!/^CP-[0-9A-F]{8}$/.test(id)) {
      show('Report link is incomplete', 'Please open the full link from your WhatsApp message, or call us and we will send it again.', []);
      return;
    }
    show('Getting your report', 'Booking ID ' + id + '. This takes a few seconds.', []);
    try {
      const res = await fetch(FILES + '/inspections/' + id + '/inspection_report/' + id + '.pdf');
      if (res.status === 403 || res.status === 404) {
        show('Report not found', 'We could not find a report for booking ID ' + id + '. Please call us and we will help.', []);
        return;
      }
      if (!res.ok) throw new Error('HTTP ' + res.status);
      fileUrl = URL.createObjectURL(new Blob([await res.arrayBuffer()], { type: 'application/pdf' }));
      // Chrome on Android cannot show a PDF inside a tab: there the report is saved and opens from the phone.
      const android = /Android/i.test(navigator.userAgent);
      show('Your report is ready', 'Booking ID ' + id, android ? ['reportDownload'] : ['reportOpen', 'reportDownload']);
      if (android) $('reportStatus').textContent += '. Tap Download PDF, then open the file.';
    } catch (e) {
      show('Report did not load', 'Please check your internet connection and try again.', ['reportRetry']);
    }
  }

  $('reportOpen').addEventListener('click', () => { if (!window.open(fileUrl, '_blank')) download(); });
  $('reportDownload').addEventListener('click', download);
  $('reportRetry').addEventListener('click', load);
  load();
})();
