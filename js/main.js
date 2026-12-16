/* Morais Legacy Real Estate — progressive site interactions */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  const toggle = document.querySelector('.menu-toggle');
  const links = document.getElementById('nav-links');
  const mobile = window.matchMedia('(max-width: 1140px)');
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
      slides[index].classList.remove('is-active');
      index = (index + 1) % slides.length;
      slides[index].classList.add('is-active');
    };
    const syncPlayback = () => {
      window.clearInterval(timer);
      timer = hovering && !reducedMotion.matches && !document.hidden ? window.setInterval(advance, 3600) : null;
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

  const founderSection = document.getElementById('meet-our-founder');
  if (founderSection) {
    const story = document.getElementById('marco-full-bio');
    const storyButton = founderSection.querySelector('button[aria-controls="marco-full-bio"]');
    const setStoryOpen = (open) => {
      if (!open && story.contains(document.activeElement)) storyButton.focus();
      story.hidden = !open;
      storyButton.setAttribute('aria-expanded', String(open));
    };

    storyButton.addEventListener('click', () => setStoryOpen(story.hidden));
    founderSection.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'mouse' && !story.hidden) setStoryOpen(false);
    });
    founderSection.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !story.hidden) setStoryOpen(false);
    });
    storyButton.hidden = false;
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
    const endpoint = form.dataset.endpoint;
    const email = form.dataset.email;
    const steps = Array.from(form.querySelectorAll('[data-step]'));
    const isStaged = steps.length > 0;
    const firstInvalid = (scope) => Array.from(scope.querySelectorAll('input, select, textarea'))
      .find((field) => field.willValidate && !field.validity.valid);
    let currentStep = 0;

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
    if (endpoint) form.querySelector('[data-delivery-note]').textContent = 'We’ll use the details you provide to respond to your inquiry.';

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (form.elements.namedItem('website').value || submit.disabled) return;
      const invalid = firstInvalid(form);
      if (invalid) {
        if (isStaged) showStep(steps.indexOf(invalid.closest('[data-step]')), false);
        invalid.reportValidity();
        return;
      }
      const data = new FormData(form);
      data.delete('website');
      if (!endpoint) {
        const description = Array.from(data.entries(), ([name, value]) => value ? name + ': ' + value : '').filter(Boolean).join('\n\n');
        const draft = 'mailto:' + email + '?subject=' + encodeURIComponent(form.dataset.subject) + '&body=' + encodeURIComponent(description);
        status.classList.add('ok');
        status.textContent = 'Your email app should open a draft. Send it from there to complete your inquiry.';
        window.location.href = draft;
        return;
      }

      submit.disabled = true;
      status.classList.remove('ok');
      status.textContent = 'Sending…';
      try {
        const url = new URL(endpoint, window.location.href);
        const isLocal = url.origin === window.location.origin && url.protocol === 'http:' &&
          ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
        if (url.protocol !== 'https:' && !isLocal) throw new Error('Invalid form endpoint');
        const response = await fetch(url, {
          method: 'POST',
          body: data,
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(15000)
        });
        if (!response.ok) throw new Error('Form delivery failed');
        form.reset();
        if (isStaged) showStep(0);
        status.classList.add('ok');
        status.textContent = 'Thank you. Your inquiry was submitted.';
      } catch {
        status.textContent = 'We couldn’t confirm delivery. Please email ' + email + ' or call the office.';
      } finally {
        submit.disabled = false;
      }
    });
    form.hidden = false;
  });
})();
