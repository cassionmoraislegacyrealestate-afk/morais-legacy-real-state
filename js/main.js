/* Morais Legacy Real Estate — progressive site interactions */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  function scheduleInquiryPopup() {
    const storageKey = 'mlre-inquiry-popup-shown';
    try {
      if (sessionStorage.getItem(storageKey)) return;
    } catch {
      // The popup can still open when browser storage is disabled.
    }

    const popup = document.createElement('dialog');
    if (typeof popup.showModal !== 'function') return;
    popup.className = 'inquiry-popup';
    popup.setAttribute('aria-labelledby', 'inquiry-popup-title');
    popup.setAttribute('aria-describedby', 'inquiry-popup-description');
    popup.innerHTML = `
      <form method="dialog" class="inquiry-popup-dismiss">
        <button type="submit" aria-label="Close inquiry popup" autofocus>×</button>
      </form>
      <img class="inquiry-popup-logo" src="/assets/logo.webp" width="443" height="253" alt="Morais Legacy Real Estate">
      <h2 id="inquiry-popup-title">Ready to sell <em>your property?</em></h2>
      <p id="inquiry-popup-description"><span>Request a no-obligation cash offer.</span><span>Sell as-is and discuss a closing date that works for you.</span></p>
      <div class="inquiry-popup-actions">
        <a class="btn" href="/sell-your-house#cash-offer">Request My Cash Offer <span aria-hidden="true">→</span></a>
        <a class="inquiry-popup-phone" href="tel:+18573981553">Call (857) 398-1553</a>
      </div>
    `;

    popup.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => popup.close());
    });

    window.setTimeout(() => {
      document.body.append(popup);
      popup.showModal();
      try {
        sessionStorage.setItem(storageKey, '1');
      } catch {
        // Dismissal still works when browser storage is disabled.
      }
    }, 2000);
  }

  scheduleInquiryPopup();

  const toggle = document.querySelector('.menu-toggle');
  const links = document.getElementById('nav-links');
  const mobile = window.matchMedia('(max-width: 1200px)');
  const setMenu = (open) => {
    links.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };

  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  links.addEventListener('click', (event) => {
    if (mobile.matches && event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && links.classList.contains('open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  mobile.addEventListener('change', () => setMenu(false));

  document.getElementById('year').textContent = new Date().getFullYear();
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    });
    items.forEach((item) => observer.observe(item));
  } else {
    items.forEach((item) => item.classList.add('in'));
  }

  const hero = document.querySelector('[data-hero-slideshow]');
  if (hero) {
    const slides = hero.querySelectorAll('.hero-slide');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let index = 0;
    let hovering = false;
    let timer = null;

    const advance = () => {
      for (let offset = 1; offset < slides.length; offset += 1) {
        const nextIndex = (index + offset) % slides.length;
        const next = slides[nextIndex];
        if (!next.complete) return;
        if (!next.naturalWidth) continue;
        slides[index].classList.remove('is-active');
        next.classList.add('is-active');
        index = nextIndex;
        return;
      }
    };
    const syncPlayback = () => {
      window.clearInterval(timer);
      if (!hovering || reducedMotion.matches || document.hidden) {
        timer = null;
        return;
      }
      hero.querySelectorAll('img[data-src]').forEach((slide) => {
        slide.src = slide.dataset.src;
        slide.removeAttribute('data-src');
      });
      timer = window.setInterval(advance, 3600);
    };

    hero.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse') return;
      hovering = true;
      syncPlayback();
    });
    hero.addEventListener('pointerleave', (event) => {
      if (event.pointerType !== 'mouse') return;
      hovering = false;
      syncPlayback();
    });
    reducedMotion.addEventListener('change', syncPlayback);
    document.addEventListener('visibilitychange', syncPlayback);
  }

  const faqSection = document.querySelector('.faq-topics-section');
  if (faqSection) {
    const topics = faqSection.querySelector('.home-faq-topics');
    const choices = Array.from(topics.querySelectorAll('button')).map((button) => ({
      button,
      panel: document.getElementById(button.getAttribute('aria-controls')),
    }));
    const showTopic = (selected) => {
      choices.forEach(({ button, panel }) => {
        const active = button === selected;
        button.setAttribute('aria-pressed', String(active));
        panel.hidden = !active;
      });
    };
    choices.forEach(({ button, panel }) => {
      button.addEventListener('click', () => showTopic(button));
      panel.querySelector('.home-faq-topic-heading').classList.add('sr-only');
    });
    showTopic(choices[0].button);
    topics.hidden = false;
  }

  document.querySelectorAll('[data-project-gallery]').forEach((gallery) => {
    const filterGroup = gallery.querySelector('.filters');
    const filters = gallery.querySelectorAll('[data-filter]');
    const projects = gallery.querySelectorAll('[data-category]');
    const results = gallery.querySelector('[data-results]');
    filterGroup.hidden = false;

    filters.forEach((button) => button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      filters.forEach((option) => option.setAttribute('aria-pressed', String(option === button)));
      let visible = 0;
      projects.forEach((project) => {
        const categories = project.dataset.category.split(/\s+/);
        const matches = filter === 'all' || categories.includes(filter);
        project.hidden = !matches;
        if (matches) visible += 1;
      });
      results.textContent = visible === 0 ? 'No projects are published in this category yet.' :
        visible + (visible === 1 ? ' project card shown.' : ' project cards shown.');
    }));

    const requestedCategory = new URLSearchParams(window.location.search).get('category');
    Array.from(filters).find((button) => button.dataset.filter === requestedCategory)?.click();
  });

  document.querySelectorAll('[data-comparison]').forEach((comparison) => {
    const slider = comparison.querySelector('input[type="range"]');
    const sync = () => comparison.style.setProperty('--split', slider.valueAsNumber + '%');
    slider.addEventListener('input', sync);
    sync();
  });

  document.querySelectorAll('.inquiry-form').forEach((form) => {
    const status = form.querySelector('.form-status');
    const submit = form.querySelector('[type="submit"]');
    const steps = Array.from(form.querySelectorAll('[data-step]'));
    const isStaged = steps.length > 0;
    const firstInvalid = (scope) => Array.from(scope.querySelectorAll('input, select, textarea'))
      .find((field) => field.willValidate && !field.validity.valid);
    let currentStep = 0;
    let attempt;

    const showStep = (index, focus = true) => {
      steps.forEach((step, position) => { step.hidden = index !== position; });
      form.querySelector('#offer-step').textContent = 'Step ' + (index + 1) + ' of ' + steps.length;
      form.querySelector('[data-final]').hidden = index !== steps.length - 1;
      form.querySelector('[data-delivery-note]').hidden = index !== steps.length - 1;
      currentStep = index;
      if (focus) steps[index].querySelector('input, select, textarea').focus();
    };

    if (isStaged) {
      form.noValidate = true;
      form.querySelector('[data-next]').addEventListener('click', () => {
        const invalid = firstInvalid(steps[currentStep]);
        if (invalid) invalid.reportValidity();
        else showStep(currentStep + 1);
      });
      form.querySelector('[data-back]').addEventListener('click', () => showStep(currentStep - 1));
      showStep(0, false);
    }
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (submit.disabled) return;
      const invalid = firstInvalid(form);
      if (invalid) {
        if (isStaged) showStep(steps.indexOf(invalid.closest('[data-step]')), false);
        invalid.reportValidity();
        return;
      }
      const fields = Object.fromEntries(new FormData(form));
      const fingerprint = JSON.stringify(fields);
      const buttonLabel = submit.textContent;
      submit.disabled = true;
      submit.textContent = 'Sending...';
      status.classList.remove('ok');
      status.textContent = 'Sending...';
      try {
        if (!attempt || attempt.fingerprint !== fingerprint) {
          attempt = { fingerprint, id: crypto.randomUUID(), submittedAt: new Date().toISOString() };
        }
        const response = await fetch(form.action, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ kind: form.dataset.inquiryKind, id: attempt.id, submittedAt: attempt.submittedAt, fields }),
          signal: AbortSignal.timeout(15000)
        });
        const result = await response.json();
        if (!response.ok || result.ok !== true) throw new Error('Form delivery failed');
        form.reset();
        attempt = undefined;
        if (isStaged) showStep(0);
        status.classList.add('ok');
        status.textContent = 'Thank you for contacting Morais Legacy Real Estate. Your inquiry has been submitted successfully. Our team will be in touch shortly.';
      } catch {
        status.textContent = 'We couldn’t confirm your inquiry. Please try again or call 857-398-1553.';
      } finally {
        submit.textContent = buttonLabel;
        submit.disabled = false;
      }
    });
    form.hidden = false;
  });
})();
