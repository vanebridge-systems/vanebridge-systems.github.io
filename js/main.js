(function () {
  'use strict';
  var cfg = window.VANEBRIDGE_CONFIG || {};
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

    /* Pause SMIL animation for reduced-motion users */
  if (reduce) $$('svg').forEach(function (s) { if (s.pauseAnimations) s.pauseAnimations(); });

  /* Mobile navigation */
  var toggle = $('.menu-toggle'), links = $('#nav-links');
  function setMenu(open) {
    if (!links || !toggle) return;
    links.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (!open && subBtn && subMenu) setSub(false);
  }
  if (toggle && links) {
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    links.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (toggle.getAttribute('aria-expanded') === 'true' && !e.target.closest('.site-header')) setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1280) setMenu(false);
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


  /* Privacy-first Google Analytics 4: analytics stays off until explicit opt-in. */
  var GA_ID = 'G-70CEG7P8QT';
  var analyticsChoice = null;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });

  function loadAnalytics() {
    if (window.__vbsAnalyticsLoaded) return;
    window.__vbsAnalyticsLoaded = true;
    window.gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
    var gaScript = document.createElement('script');
    gaScript.async = true;
    gaScript.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    document.head.appendChild(gaScript);
  }

  function saveAnalyticsChoice(choice) {
    analyticsChoice = choice;
    try { window.localStorage.setItem('vbs_analytics_consent', choice); }
    catch (e) { /* If storage is unavailable, do not enable analytics persistently. */ }
    if (choice === 'accepted') loadAnalytics();
    else window.gtag('consent', 'update', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    var banner = document.getElementById('vbs-cookie-banner');
    if (banner) banner.hidden = true;
  }

  try {
    var savedChoice = window.localStorage.getItem('vbs_analytics_consent');
    if (savedChoice === 'accepted') { analyticsChoice = savedChoice; loadAnalytics(); }
    else if (savedChoice === 'rejected') analyticsChoice = savedChoice;
  } catch (e) { /* No stored choice: show the consent prompt and keep analytics off. */ }

  if (!analyticsChoice) {
    var banner = document.createElement('section');
    banner.id = 'vbs-cookie-banner';
    banner.className = 'cookie-banner';
    banner.setAttribute('aria-label', 'Analytics preferences');
    banner.innerHTML = '<div class="cookie-copy"><strong>Privacy preferences</strong><p>We use optional Google Analytics to understand how visitors use this website and improve it. Analytics stays off unless you choose to allow it. Read our <a href="/privacy-policy/">Privacy Policy</a>.</p></div><div class="cookie-actions"><button type="button" class="btn btn-sm" data-vbs-consent="accept">Accept analytics</button><button type="button" class="btn btn-sm btn-ghost cookie-reject" data-vbs-consent="reject">Reject</button></div>';
    document.body.appendChild(banner);
    banner.addEventListener('click', function (e) {
      var choice = e.target.closest('[data-vbs-consent]');
      if (choice) saveAnalyticsChoice(choice.getAttribute('data-vbs-consent') === 'accept' ? 'accepted' : 'rejected');
    });
  }

  /* Keep a visible way to change the analytics choice after the banner is dismissed. */
  var footer = $('.site-footer .foot');
  if (footer && !$('#vbs-cookie-settings')) {
    var settings = document.createElement('button');
    settings.type = 'button';
    settings.id = 'vbs-cookie-settings';
    settings.className = 'cookie-settings';
    settings.textContent = 'Cookie settings';
    settings.addEventListener('click', function () {
      var banner = $('#vbs-cookie-banner');
      if (!banner) {
        banner = document.createElement('section');
        banner.id = 'vbs-cookie-banner';
        banner.className = 'cookie-banner';
        banner.setAttribute('aria-label', 'Analytics preferences');
        banner.innerHTML = '<div class="cookie-copy"><strong>Privacy preferences</strong><p>We use optional Google Analytics to understand how visitors use this website and improve it. Analytics stays off unless you choose to allow it. Read our <a href="/privacy-policy/">Privacy Policy</a>.</p></div><div class="cookie-actions"><button type="button" class="btn btn-sm" data-vbs-consent="accept">Accept analytics</button><button type="button" class="btn btn-sm btn-ghost cookie-reject" data-vbs-consent="reject">Reject</button></div>';
        document.body.appendChild(banner);
        banner.addEventListener('click', function (e) {
          var choice = e.target.closest('[data-vbs-consent]');
          if (choice) saveAnalyticsChoice(choice.getAttribute('data-vbs-consent') === 'accept' ? 'accepted' : 'rejected');
        });
      }
      banner.hidden = false;
    });
    var footerText = footer.querySelector('p');
    if (footerText) footerText.insertAdjacentElement('beforebegin', settings);
    else footer.appendChild(settings);
  }

  /* Contact intent events are tracked only after explicit analytics consent. */
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href]');
    if (!link || !window.__vbsAnalyticsLoaded) return;
    var href = link.getAttribute('href') || '';
    if (/^mailto:/i.test(href)) window.gtag('event', 'email_click', { link_url: href });
    else if (/^tel:/i.test(href)) window.gtag('event', 'phone_click', { link_url: href });
    else if (/wa\.me\//i.test(href) || /whatsapp\.com/i.test(href)) window.gtag('event', 'whatsapp_click', { link_url: href });
    if (/(^|\/)#contact$/.test(href) || href.indexOf('#contact') !== -1) {
      window.gtag('event', 'contact_cta_click', {
        page_path: window.location.pathname,
        cta_text: (link.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80)
      });
    }
  });

  /* Premium interaction layer: scroll progress, reveal-on-view and subtle pointer lighting. */
  (function () {
    var progress = document.createElement('div');
    progress.id = 'vbs-scroll-progress';
    progress.setAttribute('aria-hidden', 'true');
    progress.innerHTML = '<span></span>';
    document.body.appendChild(progress);
    var bar = progress.firstElementChild;
    var header = $('.site-header');
    var ticking = false;
    function updateScrollUI() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar) bar.style.transform = 'scaleX(' + ratio + ')';
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 12);
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { window.requestAnimationFrame(updateScrollUI); ticking = true; }
    }, { passive: true });
    window.addEventListener('resize', updateScrollUI, { passive: true });
    updateScrollUI();

    if (reduce) return;
    var revealItems = Array.prototype.slice.call(document.querySelectorAll('.panel,.service,.cap,.stack-cat,.cred-group,.person,.steps li,.faq details,.opening,.defs>div,.project-card,.case-study-card,.project-screens figure,.section .split,.section > .wrap > h2,.section > .wrap > .sub'));
    revealItems.forEach(function (node, index) {
      node.setAttribute('data-reveal', '');
      var siblings = node.parentElement ? Array.prototype.filter.call(node.parentElement.children, function (el) {
        return el.matches('.panel,.service,.cap,.stack-cat,.cred-group,.person,.steps li,.faq details,.opening,.defs>div,.project-card,.case-study-card');
      }) : [];
      var position = siblings.indexOf(node);
      if (position >= 0) node.style.setProperty('--reveal-delay', Math.min(position % 4, 3) * 75 + 'ms');
    });
    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
      revealItems.forEach(function (node) { observer.observe(node); });
    } else {
      revealItems.forEach(function (node) { node.classList.add('is-visible'); });
    }

    if (window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
      $$('.panel,.service,.stack-cat,.person,.cred-group').forEach(function (card) {
        card.addEventListener('pointermove', function (event) {
          var rect = card.getBoundingClientRect();
          card.style.setProperty('--spot-x', (event.clientX - rect.left) + 'px');
          card.style.setProperty('--spot-y', (event.clientY - rect.top) + 'px');
        }, { passive: true });
      });
    }
  })();

  /* Small, consistent control feedback: ripple, invalid-form nudge and submit progress. */
  (function () {
    if (reduce) return;
    document.addEventListener('click', function (event) {
      var button = event.target.closest('.btn,button');
      if (!button || button.disabled || button.classList.contains('menu-toggle')) return;
      var rect = button.getBoundingClientRect();
      var ripple = document.createElement('span');
      ripple.className = 'vbs-ripple';
      ripple.setAttribute('aria-hidden', 'true');
      var size = Math.max(rect.width, rect.height) * 1.8;
      ripple.style.width = size + 'px';
      ripple.style.height = size + 'px';
      ripple.style.left = (event.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (event.clientY - rect.top - size / 2) + 'px';
      button.appendChild(ripple);
      window.setTimeout(function () { ripple.remove(); }, 650);
    });
    document.addEventListener('submit', function (event) {
      var target = event.target;
      if (!target || !target.matches('form')) return;
      if (!target.checkValidity()) {
        target.classList.remove('is-invalid');
        void target.offsetWidth;
        target.classList.add('is-invalid');
        window.setTimeout(function () { target.classList.remove('is-invalid'); }, 420);
      }
    }, true);
    if (window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
      Array.prototype.slice.call(document.querySelectorAll('.btn:not(.btn-ghost)')).forEach(function (button) {
        button.addEventListener('pointermove', function (event) {
          var rect = button.getBoundingClientRect();
          var x = (event.clientX - rect.left - rect.width / 2) / rect.width;
          var y = (event.clientY - rect.top - rect.height / 2) / rect.height;
          button.style.setProperty('--magnet-x', (x * 3) + 'px');
          button.style.setProperty('--magnet-y', (y * 3) + 'px');
        }, { passive: true });
        button.addEventListener('pointerleave', function () {
          button.style.setProperty('--magnet-x', '0px');
          button.style.setProperty('--magnet-y', '0px');
        });
      });
    }
  })();

  /* Enquiry form (Formspree, AJAX) */
  var form = $('#enquiry'); if (!form) return;
  var status = $('#form-status'), btn = $('#submit-btn');
  var EMAIL = 'sales@vanebridgesystems.tech';
  var BTN_TEXT = btn.textContent;
  var ENDPOINT = (cfg.form && typeof cfg.form.endpoint === 'string') ? cfg.form.endpoint.trim() : '';
  var ENDPOINT_OK = /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(ENDPOINT) && !/YOUR_ACTUAL/i.test(ENDPOINT);
  if (ENDPOINT_OK) form.setAttribute('action', ENDPOINT);
  else if (window.console) console.warn('VaneBridge: Formspree endpoint is not configured in js/site-config.js (form.endpoint).');
  var submitting = false;
  var formStarted = false;
  form.addEventListener('focusin', function () {
    if (formStarted || !window.__vbsAnalyticsLoaded) return;
    formStarted = true;
    window.gtag('event', 'form_start', {
      form_name: 'project_enquiry',
      page_path: window.location.pathname
    });
  });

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
        if (window.__vbsAnalyticsLoaded) {
          window.gtag('event', 'contact_form_submit', { form_name: 'project_enquiry' });
          window.gtag('event', 'generate_lead', { method: 'Formspree' });
        }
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

/* VaneBridge AI website assistant. Configure window.VANEBRIDGE_CHAT_ENDPOINT after deploying the Worker. */
(function () {
  'use strict';
  if (document.getElementById('vbs-chat-launch')) return;
  // Set this to your deployed Cloudflare Worker URL ending in /chat before enabling live AI replies.
  var endpoint = window.VANEBRIDGE_CHAT_ENDPOINT || 'https://wild-base-49ffvanebridge-gemini-chat.vanebridgesystems-tech.workers.dev/chat';
  var history = [];
  var launch = document.createElement('button');
  launch.id = 'vbs-chat-launch'; launch.className = 'vbs-chat-launch'; launch.type = 'button';
  launch.setAttribute('aria-haspopup','dialog'); launch.setAttribute('aria-expanded','false');
  launch.innerHTML = '<span class="vbs-chat-orb" aria-hidden="true">✦</span><span>Ask VaneBridge AI</span>';
  var panel = document.createElement('section');
  panel.className = 'vbs-chat-panel'; panel.id = 'vbs-chat-panel'; panel.hidden = true;
  panel.setAttribute('role','dialog'); panel.setAttribute('aria-modal','false'); panel.setAttribute('aria-label','VaneBridge AI assistant');
  panel.innerHTML = '<div class="vbs-chat-head"><div class="vbs-chat-brand"><span class="vbs-chat-orb" aria-hidden="true">✦</span><span><strong>VaneBridge AI</strong><small>Software & AI project assistant</small></span></div><button class="vbs-chat-close" type="button" aria-label="Close chat">×</button></div><div class="vbs-chat-messages" aria-live="polite" aria-relevant="additions"></div><div class="vbs-chat-quick"><button type="button">AI integration</button><button type="button">Build an application</button><button type="button">Mobile app</button></div><p class="vbs-chat-note">Please do not share passwords, API keys, or confidential information.</p><form class="vbs-chat-form"><input name="message" maxlength="4000" autocomplete="off" placeholder="Tell us what you want to build…" aria-label="Your message" required><button type="submit" aria-label="Send message">➤</button></form>';
  document.body.appendChild(launch); document.body.appendChild(panel);
  var messages = panel.querySelector('.vbs-chat-messages'), form = panel.querySelector('form'), input = form.elements.message;
  function addMessage(text, who) { var node=document.createElement('div'); node.className='vbs-chat-msg '+who; node.textContent=text; messages.appendChild(node); messages.scrollTop=messages.scrollHeight; return node; }
  function openChat() { panel.hidden=false; launch.setAttribute('aria-expanded','true'); input.focus(); }
  function closeChat() { panel.hidden=true; launch.setAttribute('aria-expanded','false'); launch.focus(); }
  addMessage('Hello! Welcome to VaneBridge Systems. I can help you explore AI integrations, custom software, web and mobile applications. What are you looking to build?', 'bot');
  launch.addEventListener('click', function(){ if(panel.hidden) openChat(); else closeChat(); });
  panel.querySelector('.vbs-chat-close').addEventListener('click',closeChat);
  panel.querySelectorAll('.vbs-chat-quick button').forEach(function(b){b.addEventListener('click',function(){input.value=b.textContent;form.requestSubmit();});});
  var chatSubmitting=false, activeChatController=null;
  var sendButton=form.querySelector('button[type="submit"]');
  var quickButtons=panel.querySelectorAll('.vbs-chat-quick button');
  form.addEventListener('submit',async function(e){
    e.preventDefault();
    if(chatSubmitting) return;
    var message=input.value.trim(); if(!message) return;
    chatSubmitting=true; sendButton.disabled=true; input.disabled=true;
    quickButtons.forEach(function(button){button.disabled=true;});
    addMessage(message,'user'); input.value=''; history.push({role:'user',text:message});
    var typing=addMessage('Connecting…','bot'); typing.classList.add('vbs-chat-typing');
    var timeoutId=null;
    try {
      if(!endpoint) throw new Error('The AI connection is not configured yet. Please use the Contact form.');
      activeChatController=window.AbortController ? new AbortController() : null;
      if(activeChatController) timeoutId=setTimeout(function(){activeChatController.abort();},60000);
      var requestHistory=history.slice(-16);
      if(requestHistory.length && requestHistory[0].role==='model') requestHistory.shift();
      var response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:requestHistory}),signal:activeChatController ? activeChatController.signal : undefined});
      if(!response.ok) {
        var errorData=await response.json().catch(function(){return {};});
        if(response.status===409) throw new Error('A response is already being generated. Please wait for it to finish.');
        if(response.status===429) throw new Error(errorData.error || 'Too many messages. Please wait a moment before trying again.');
        if(response.status===400 || response.status===413) throw new Error(errorData.error || 'Please check your message and try again.');
        throw new Error(errorData.error || 'The AI service is temporarily unavailable. Please try again shortly.');
      }
      if(!response.body || !response.body.getReader) throw new Error('Your browser does not support streamed chat responses. Please refresh or try another browser.');
      var reader=response.body.getReader(), decoder=new TextDecoder(), buffer='', fullReply='';
      function consumeFrame(frame) {
        frame.split(/\r?\n/).forEach(function(line) {
          if(line.slice(0,5)!=='data:') return;
          var payload=line.slice(5).trim(); if(!payload || payload==='[DONE]') return;
          try {
            var event=JSON.parse(payload);
            (event.candidates || []).forEach(function(candidate) {
              (candidate.content && candidate.content.parts || []).forEach(function(part) {
                if(part.text && !part.thought) { fullReply += part.text; typing.textContent=fullReply; typing.classList.remove('vbs-chat-typing'); messages.scrollTop=messages.scrollHeight; }
              });
            });
          } catch(ignore) {}
        });
      }
      while(true) {
        var chunk=await reader.read(); if(chunk.done) break;
        buffer += decoder.decode(chunk.value,{stream:true});
        var frames=buffer.split(/\r?\n\r?\n/); buffer=frames.pop(); frames.forEach(consumeFrame);
      }
      buffer += decoder.decode(); if(buffer.trim()) consumeFrame(buffer);
      if(!fullReply.trim()) throw new Error('The assistant did not return a response. Please try again.');
      history.push({role:'model',text:fullReply.slice(0,5000)});
    } catch(err) {
      typing.textContent=err && err.name==='AbortError' ? 'This is taking longer than expected. Please try again in a moment.' : (err && err.message ? err.message : 'The AI service is temporarily unavailable. Please try again shortly.');
      typing.classList.remove('vbs-chat-typing');
      if(history.length && history[history.length-1].role==='user') history.pop();
    } finally {
      if(timeoutId) clearTimeout(timeoutId);
      activeChatController=null; chatSubmitting=false; sendButton.disabled=false; input.disabled=false;
      quickButtons.forEach(function(button){button.disabled=false;}); input.focus();
    }
  });
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden)closeChat();});
})();
