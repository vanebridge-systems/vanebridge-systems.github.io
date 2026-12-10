(function () {
  'use strict';
  var cfg = window.VANEBRIDGE_CONFIG || {};
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* Pause SMIL animation for reduced-motion users */
  if (reduce) $$('svg').forEach(function (s) { if (s.pauseAnimations) s.pauseAnimations(); });

  /* Mobile navigation */
  var toggle = $('.menu-toggle'), links = $('#nav-links');
  function setMenu(open) {
    links.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (toggle && links) {
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    links.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
    });
  }

  /* Verified facts from site-config.js (hidden when empty) */
  (function () {
    var box = $('#verified-facts'); if (!box) return;
    var ex = cfg.experience || {}, parts = [];
    if (ex.summary) { var p = document.createElement('p'); p.textContent = ex.summary; parts.push(p); }
    if (ex.teamQualifications && ex.teamQualifications.length) {
      var h = document.createElement('h3'); h.textContent = 'Team qualifications';
      var ul = document.createElement('ul');
      ex.teamQualifications.forEach(function (q) { var li = document.createElement('li'); li.textContent = q; ul.appendChild(li); });
      parts.push(h, ul);
    }
    if (parts.length) { parts.forEach(function (n) { box.appendChild(n); }); box.hidden = false; }
    var phone = cfg.contact && cfg.contact.phone, side = $('.side');
    if (phone && side) {
      var a = document.createElement('a'); a.href = 'tel:' + phone.replace(/[^+\d]/g, ''); a.textContent = phone;
      var anchor = $('.side a[href^="mailto:"]'); if (anchor) anchor.insertAdjacentElement('afterend', a);
    }
  })();

  /* Service links pre-select the project type */
  var typeSel = $('#f-type');
  $$('[data-project]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (!typeSel) return;
      var want = a.getAttribute('data-project');
      Array.prototype.some.call(typeSel.options, function (o) { if (o.text === want) { typeSel.value = o.value || o.text; return true; } });
    });
  });

  /* Enquiry form */
  var form = $('#enquiry'); if (!form) return;
  var status = $('#form-status'), btn = $('#submit-btn');
  var EMAIL = 'divyanshusingh@vanebridgesystems.tech';
  var rules = {
    name: function (v) { return v.trim().length < 2 ? 'Enter your full name.' : ''; },
    email: function (v) {
      v = v.trim();
      if (!v) return 'Enter your business email address.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter a valid email address, for example name@company.com.';
    },
    country: function (v) { return v ? '' : 'Select your country.'; },
    project_type: function (v) { return v ? '' : 'Select a project type.'; },
    message: function (v) { return v.trim().length < 20 ? 'Describe your project in at least 20 characters.' : ''; }
  };
  var errIds = { name: 'e-name', email: 'e-email', country: 'e-country', project_type: 'e-type', message: 'e-msg' };

  function check(name) {
    var el = form.elements[name], msg = rules[name](el.value), out = document.getElementById(errIds[name]);
    out.textContent = msg;
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    return !msg;
  }
  Object.keys(rules).forEach(function (n) {
    var el = form.elements[n];
    el.addEventListener('blur', function () { check(n); });
    el.addEventListener('input', function () { if (el.getAttribute('aria-invalid')) check(n); });
    el.addEventListener('change', function () { if (el.getAttribute('aria-invalid')) check(n); });
  });

  function show(kind, html) {
    status.className = 'status full show ' + kind;
    status.innerHTML = html;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(rules).forEach(function (n) { if (!check(n) && !firstBad) firstBad = form.elements[n]; });
    if (firstBad) {
      show('fail', 'Please correct the highlighted fields and send again.');
      firstBad.focus();
      return;
    }
    if (form.elements._honey && form.elements._honey.value) return;
    btn.disabled = true; btn.textContent = 'Sending...';
    show('wait', 'Sending your enquiry...');
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
    var payload = {};
    new FormData(form).forEach(function (v, k) { payload[k] = v; });
    fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload),
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (j) {
        if (String(j.success) !== 'true') {
          var err = new Error(j.message || 'rejected'); err.serverMessage = j.message || ''; throw err;
        }
        form.reset();
        show('ok', 'Thank you. Your enquiry has been sent. We will reply by email to arrange an introductory call.');
        status.focus();
      })
      .catch(function (err) {
        var msg = (err && err.serverMessage) || '';
        if (/activat/i.test(msg)) {
          show('fail', 'The form needs a one-time activation. An activation email has been sent to ' + EMAIL + '. Open it, click "Activate Form", then send your enquiry again. Meanwhile you can email us at <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>.');
        } else {
          show('fail', 'Your enquiry could not be sent' + (msg ? ' (' + msg.replace(/[<>]/g, '') + ')' : '') + '. Please try again, or email us at <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>.');
        }
        status.focus();
      })
      .then(function () { clearTimeout(timer); btn.disabled = false; btn.textContent = 'Send enquiry'; });
  });
})();
