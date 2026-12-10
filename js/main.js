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

  /* Services submenu (disclosure pattern) */
  var subBtn = $('.sub-toggle'), subMenu = $('#svc-menu');
  function setSub(open) { if (!subBtn) return; subMenu.classList.toggle('open', open); subBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  if (subBtn && subMenu) {
    subBtn.addEventListener('click', function () { setSub(subBtn.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && subBtn.getAttribute('aria-expanded') === 'true') { setSub(false); subBtn.focus(); } });
    document.addEventListener('click', function (e) { if (!e.target.closest('.has-sub')) setSub(false); });
    subMenu.addEventListener('focusout', function (e) { if (!e.relatedTarget || !e.relatedTarget.closest('.has-sub')) setSub(false); });
    subMenu.addEventListener('click', function () { setSub(false); });
  }

  /* Careers openings from site-config.js (list stays empty unless real roles are added) */
  var openBox = $('#openings'), none = $('#no-openings'), roles = cfg.careers && Array.isArray(cfg.careers.openings) ? cfg.careers.openings : [];
  if (openBox && roles.length) {
    roles.forEach(function (r) {
      if (!r || !r.title) return;
      var d = document.createElement('div'); d.className = 'opening';
      var h = document.createElement('h3'); h.textContent = r.title; d.appendChild(h);
      if (r.details) { var p = document.createElement('p'); p.textContent = r.details; d.appendChild(p); }
      openBox.appendChild(d);
    });
    if (openBox.children.length && none) none.hidden = true;
  }

  /* Verified company information and team, rendered from site-config.js (hidden when empty) */
  function el(tag, text, cls) { var n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; }
  (function () {
    var box = $('#credibility');
    var groups = [
      ['founder', 'Founder professional experience'],
      ['individual', 'Individual team member experience'],
      ['team', 'Combined team experience'],
      ['company', 'Company operating history']
    ];
    var items = Array.isArray(cfg.credibility) ? cfg.credibility : [];
    if (box) {
      var any = false;
      groups.forEach(function (g) {
        var texts = items.filter(function (i) { return i && i.type === g[0] && i.text; });
        if (!texts.length) return;
        any = true;
        var wrap = el('div', null, 'cred-group');
        wrap.appendChild(el('h3', g[1]));
        var ul = el('ul');
        texts.forEach(function (t) { ul.appendChild(el('li', t.text)); });
        wrap.appendChild(ul); box.appendChild(wrap);
      });
      if (any) box.hidden = false;
    }
    var sec = $('#team'), list = $('#team-list'), team = Array.isArray(cfg.team) ? cfg.team : [];
    if (sec && list && team.length) {
      team.forEach(function (p) {
        if (!p || !p.name) return;
        var li = el('li', null, 'person');
        if (p.photo) { var img = el('img'); img.src = p.photo; img.alt = 'Photo of ' + p.name; img.width = 96; img.height = 96; img.loading = 'lazy'; li.appendChild(img); }
        li.appendChild(el('h3', p.name));
        if (p.designation) li.appendChild(el('p', p.designation, 'role'));
        if (p.experience) li.appendChild(el('p', p.experience));
        if (p.skills && p.skills.length) {
          var ul = el('ul', null, 'pills');
          p.skills.forEach(function (s) { ul.appendChild(el('li', s, 'pill')); });
          li.appendChild(ul);
        }
        if (p.linkedin && /^https:\/\/([a-z]+\.)?linkedin\.com\//i.test(p.linkedin)) {
          var a = el('a', 'LinkedIn profile'); a.href = p.linkedin; a.target = '_blank'; a.rel = 'noopener noreferrer';
          a.setAttribute('aria-label', 'LinkedIn profile of ' + p.name); li.appendChild(a);
        }
        list.appendChild(li);
      });
      if (list.children.length) sec.hidden = false;
    }
    var phone = cfg.contact && cfg.contact.phone, side = $('.side');
    if (phone && side) {
      var a2 = document.createElement('a'); a2.href = 'tel:' + phone.replace(/[^+\d]/g, ''); a2.textContent = phone;
      var anchor = $('.side a[href^="mailto:"]'); if (anchor) anchor.insertAdjacentElement('afterend', a2);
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

  /* Pre-select project type from ?project= (service-page links) */
  if (typeSel && window.URLSearchParams) {
    var qp = new URLSearchParams(location.search).get('project');
    if (qp) Array.prototype.some.call(typeSel.options, function (o) { if (o.text === qp) { typeSel.value = o.value || o.text; return true; } });
  }

  /* Enquiry form (Formspree, AJAX) */
  var form = $('#enquiry'); if (!form) return;
  var status = $('#form-status'), btn = $('#submit-btn');
  var EMAIL = 'divyanshusingh@vanebridgesystems.tech';
  var BTN_TEXT = btn.textContent;
  var ENDPOINT = (cfg.form && typeof cfg.form.endpoint === 'string') ? cfg.form.endpoint.trim() : '';
  var ENDPOINT_OK = /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(ENDPOINT) && !/YOUR_ACTUAL/i.test(ENDPOINT);
  if (ENDPOINT_OK) form.setAttribute('action', ENDPOINT);
  else if (window.console) console.warn('VaneBridge: Formspree endpoint is not configured in js/site-config.js (form.endpoint).');
  var submitting = false;

  var MSG_OK = 'Thank you for contacting VaneBridge Systems. Your enquiry has been submitted successfully. Our team will review your requirements and contact you by email.';
  var MSG_FAIL = 'We couldn\u2019t submit your enquiry right now. Please check your details and try again, or email us directly at <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>.';

  var rules = {
    name: function (v) { return v.trim().length < 2 ? 'Enter your full name.' : ''; },
    email: function (v) {
      v = v.trim();
      if (!v) return 'Enter your business email address.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter a valid email address, for example name@company.com.';
    },
    country: function (v) { return v ? '' : 'Select your country.'; },
    project_type: function (v) { return v ? '' : 'Select a project type.'; },
    message: function (v) { return v.trim().length < 20 ? 'Describe your project in at least 20 characters.' : ''; },
    privacy_consent: function (v, el) { return el.checked ? '' : 'Please confirm that you agree to the Privacy Policy.'; }
  };
  var errIds = { name: 'e-name', email: 'e-email', country: 'e-country', project_type: 'e-type', message: 'e-msg', privacy_consent: 'e-consent' };

  function setErr(name, msg) {
    var el = form.elements[name], out = document.getElementById(errIds[name]);
    out.textContent = msg || '';
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
  }
  function check(name) {
    var el = form.elements[name], msg = rules[name](el.value, el);
    setErr(name, msg);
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
  function setBusy(on) {
    submitting = on;
    btn.disabled = on;
    btn.textContent = on ? 'Sending\u2026' : BTN_TEXT;
    if (on) form.setAttribute('aria-busy', 'true'); else form.removeAttribute('aria-busy');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (submitting) return;                       /* prevents duplicate submissions */
    var firstBad = null;
    Object.keys(rules).forEach(function (n) { if (!check(n) && !firstBad) firstBad = form.elements[n]; });
    if (firstBad) {
      show('fail', 'Please correct the highlighted fields and send again.');
      firstBad.focus();
      return;
    }
    if (form.elements._gotcha && form.elements._gotcha.value) return;   /* honeypot: bots only */
    if (!ENDPOINT_OK) { show('fail', MSG_FAIL); status.focus(); return; } /* never claim success when not configured */

    setBusy(true);
    show('wait', 'Sending your enquiry\u2026');
    var data = new FormData(form);
    data.set('_subject', 'New project enquiry: ' + form.elements.project_type.value + ' (' + form.elements.name.value.trim() + ')');
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 20000);

    fetch(ENDPOINT, { method: 'POST', body: data, headers: { 'Accept': 'application/json' }, signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, body: j }; });
      })
      .then(function (res) {
        /* Success only when Formspree itself confirms it */
        if (!(res.ok && res.body && res.body.ok === true)) {
          var err = new Error('rejected'); err.details = res.body && res.body.errors; throw err;
        }
        form.reset();
        Object.keys(rules).forEach(function (n) { setErr(n, ''); });
        show('ok', MSG_OK);
        status.focus();
      })
      .catch(function (err) {
        /* Form values are kept so the visitor can retry */
        if (err && err.details && err.details.length) {
          err.details.forEach(function (d) {
            var f = d && d.field;
            if (f === 'email' && errIds.email) setErr('email', 'Enter a valid email address, for example name@company.com.');
          });
        }
        show('fail', MSG_FAIL);
        status.focus();
      })
      .then(function () { clearTimeout(timer); setBusy(false); });
  });
})();
