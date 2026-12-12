/* Morais Legacy Real Estate — site behaviour */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  // Mobile menu
  var toggle = document.querySelector('.menu-toggle');
  var links = document.getElementById('nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && links.classList.contains('open')) {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  // Footer year
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Reveal on scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Portfolio filter
  var filters = document.querySelectorAll('.filter');
  var projects = document.querySelectorAll('[data-category]');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.getAttribute('data-filter');
      filters.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      projects.forEach(function (p) {
        p.hidden = !(cat === 'all' || p.getAttribute('data-category') === cat);
      });
    });
  });

  // Contact form
  // If data-endpoint is set (e.g. a form service URL), the form posts there.
  // Otherwise it opens the visitor's email app with the message filled in.
  var form = document.getElementById('contact-form');
  if (form) {
    var status = document.getElementById('form-status');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.website && form.website.value) return; // spam trap
      var d = new FormData(form);
      var endpoint = form.getAttribute('data-endpoint');
      var to = form.getAttribute('data-email');
      var done = function (msg) {
        status.className = 'form-status ok';
        status.textContent = msg;
      };
      if (endpoint) {
        status.className = 'form-status';
        status.textContent = 'Sending…';
        fetch(endpoint, { method: 'POST', body: d, headers: { Accept: 'application/json' } })
          .then(function (r) {
            if (!r.ok) throw new Error('send failed');
            form.reset();
            done('Thank you, ' + (d.get('name') || '') + '. Your message has been sent — we will be in touch soon.');
          })
          .catch(function () {
            status.className = 'form-status';
            status.textContent = 'Sorry, the message could not be sent. Please email ' + to + ' or call us directly.';
          });
        return;
      }
      var body = 'Name: ' + d.get('name') + '\nEmail: ' + d.get('email') + '\nPhone: ' + (d.get('phone') || '—') +
        '\nInterested in: ' + d.get('interest') + '\n\n' + d.get('message');
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent('Website inquiry — ' + d.get('interest')) +
        '&body=' + encodeURIComponent(body);
      done('Your email app should now open with your message ready to send. If it does not, please email ' + to + '.');
    });
  }
})();
