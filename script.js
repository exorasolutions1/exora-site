/* Avenor static site interactions. No data leaves the browser. */
(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('[data-header]');
  const nav = document.querySelector('[data-nav]');
  const navToggle = document.querySelector('[data-nav-toggle]');
  const updateHeader = () => header?.classList.toggle('is-scrolled', window.scrollY > 18);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  function closeNavigation(returnFocus = false) {
    if (!nav || !navToggle) return;
    nav.classList.remove('is-open');
    header?.classList.remove('menu-open');
    document.body.classList.remove('nav-open');
    navToggle.setAttribute('aria-expanded', 'false');
    if (returnFocus) navToggle.focus();
  }
  navToggle?.addEventListener('click', () => {
    const willOpen = navToggle.getAttribute('aria-expanded') !== 'true';
    navToggle.setAttribute('aria-expanded', String(willOpen));
    nav?.classList.toggle('is-open', willOpen);
    header?.classList.toggle('menu-open', willOpen);
    document.body.classList.toggle('nav-open', willOpen);
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeNavigation()));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navToggle?.getAttribute('aria-expanded') === 'true') closeNavigation(true);
  });
  document.addEventListener('click', event => {
    if (navToggle?.getAttribute('aria-expanded') === 'true' && !header?.contains(event.target)) closeNavigation();
  });
  window.addEventListener('resize', () => { if (window.innerWidth > 800) closeNavigation(); });
  document.querySelectorAll('[data-year]').forEach(node => { node.textContent = new Date().getFullYear(); });

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    document.documentElement.classList.add('reveal-enabled');
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px' });
    revealItems.forEach(item => revealObserver.observe(item));
  } else revealItems.forEach(item => item.classList.add('is-visible'));

  if ('IntersectionObserver' in window && nav) {
    const links = [...nav.querySelectorAll('a[href^="#"]')];
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        links.forEach(link => {
          const active = link.getAttribute('href') === `#${entry.target.id}`;
          link.classList.toggle('is-active', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-30% 0px -60%', threshold: 0 });
    links.forEach(link => {
      const section = document.querySelector(link.getAttribute('href'));
      if (section) sectionObserver.observe(section);
    });
  }
  // Local, deterministic recommendations; no quiz data is collected.
  const finderOptions = [...document.querySelectorAll('[data-finder-option]')];
  const resultTitle = document.querySelector('[data-result-title]');
  const resultCopy = document.querySelector('[data-result-copy]');
  const resultNext = document.querySelector('[data-result-next]');
  const finderCta = document.querySelector('[data-finder-cta]');
  const interestSelect = document.querySelector('[data-interest-select]');
  const recommendations = {
    direction: { title: 'Digital strategy & transformation', copy: 'Align stakeholders around the highest-value opportunities, constraints and a realistic sequence of investment.', next: 'A focused discovery and prioritisation workshop.', interest: 'Digital strategy and transformation' },
    systems: { title: 'Cloud & platform modernisation', copy: 'Identify the sources of operational friction and agree which systems to retain, improve, replace or retire.', next: 'A current-state architecture and modernisation assessment.', interest: 'Cloud and platform modernisation' },
    intelligence: { title: 'Data & artificial intelligence', copy: 'Test whether the opportunity, data and operating conditions are strong enough to support a responsible, valuable use case.', next: 'A use-case, data-readiness and risk discovery session.', interest: 'Data and artificial intelligence' },
    product: { title: 'Product & experience', copy: 'Validate the user problem and narrow the first release before committing to a full design and engineering programme.', next: 'A product discovery and rapid prototyping sprint.', interest: 'Product and experience' }
  };
  function selectRecommendation(key) {
    const recommendation = recommendations[key];
    if (!recommendation || !resultTitle || !resultCopy || !resultNext) return;
    finderOptions.forEach(option => {
      const selected = option.dataset.finderOption === key;
      option.classList.toggle('is-selected', selected);
      option.setAttribute('aria-pressed', String(selected));
    });
    resultTitle.textContent = recommendation.title;
    resultCopy.textContent = recommendation.copy;
    resultNext.textContent = recommendation.next;
    if (finderCta) finderCta.dataset.serviceLink = recommendation.interest;
    if (interestSelect) interestSelect.value = recommendation.interest;
    document.querySelector('[data-finder-result]')?.classList.add('has-selection');
  }
  finderOptions.forEach(option => option.addEventListener('click', () => selectRecommendation(option.dataset.finderOption)));

  // Every service CTA preselects the relevant enquiry topic.
  document.querySelectorAll('[data-service-link]').forEach(link => {
    link.addEventListener('click', () => {
      if (interestSelect) interestSelect.value = link.dataset.serviceLink;
    });
  });

  // Native details are enhanced so only one FAQ is open at a time.
  const faqItems = [...document.querySelectorAll('.faq-list details')];
  faqItems.forEach(item => item.addEventListener('toggle', () => {
    if (!item.open) return;
    faqItems.forEach(other => { if (other !== item) other.open = false; });
  }));

  // Static enquiry: validate locally and open the visitor's email application.
  // Replace this reserved demonstration address before deploying a real business site.
  const CONTACT_EMAIL = 'hello@example.com';
  const contactForm = document.querySelector('[data-contact-form]');
  const formStatus = document.querySelector('[data-form-status]');
  contactForm?.addEventListener('submit', event => {
    event.preventDefault();
    if (!contactForm.reportValidity()) {
      if (formStatus) formStatus.textContent = 'Please complete the required fields before continuing.';
      return;
    }
    const data = new FormData(contactForm);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const company = String(data.get('company') || '').trim();
    const interest = String(data.get('interest') || 'General consultation').trim();
    const message = String(data.get('message') || '').trim();
    const subject = `Consultancy enquiry: ${interest} — ${name}`;
    const body = [
      `Name: ${name}`,
      `Work email: ${email}`,
      `Organisation: ${company || 'Not provided'}`,
      `Area of interest: ${interest}`,
      '',
      'Challenge / context:',
      message,
      '',
      'Prepared using the static Avenor demonstration website.'
    ].join('\n');
    if (formStatus) formStatus.textContent = 'Your email application should open now. Review the prepared message there and send it yourself; nothing has been submitted or stored by this website.';
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
  contactForm?.addEventListener('input', () => {
    if (formStatus?.textContent.startsWith('Please')) formStatus.textContent = '';
  });

  // Dependency-free 3D network. Points are rotated in 3D and perspective-projected.
  const canvas = document.querySelector('[data-network]');
  const networkContainer = document.querySelector('[data-network-container]');
  if (canvas && networkContainer) {
    const context = canvas.getContext('2d');
    if (context) {
      let width = 0;
      let height = 0;
      let points = [];
      let edges = [];
      let animationFrame = null;
      let running = false;
      let inView = true;
      const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

      function buildNetwork() {
        const count = width < 430 ? 64 : 88;
        points = Array.from({ length: count }, (_, index) => {
          const y = 1 - (index / (count - 1)) * 2;
          const radius = Math.sqrt(1 - y * y);
          const theta = Math.PI * (3 - Math.sqrt(5)) * index;
          return { x: Math.cos(theta) * radius, y, z: Math.sin(theta) * radius, accent: index % 9 === 0 };
        });
        edges = [];
        for (let a = 0; a < points.length; a += 1) {
          for (let b = a + 1; b < points.length; b += 1) {
            const dx = points[a].x - points[b].x;
            const dy = points[a].y - points[b].y;
            const dz = points[a].z - points[b].z;
            if (dx * dx + dy * dy + dz * dz < 0.19 && edges.length < 360) edges.push([a, b]);
          }
        }
      }

      function resizeNetwork() {
        const bounds = canvas.getBoundingClientRect();
        width = Math.max(1, bounds.width);
        height = Math.max(1, bounds.height);
        const density = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * density);
        canvas.height = Math.round(height * density);
        context.setTransform(density, 0, 0, density, 0, 0);
        buildNetwork();
        renderNetwork(performance.now());
      }

      function renderNetwork(time) {
        context.clearRect(0, 0, width, height);
        pointer.x += (pointer.targetX - pointer.x) * 0.045;
        pointer.y += (pointer.targetY - pointer.y) * 0.045;
        const rotationY = (reduceMotion.matches ? 0.45 : time * 0.000075) + pointer.x * 0.5;
        const rotationX = -0.19 + pointer.y * 0.3;
        const cosY = Math.cos(rotationY);
        const sinY = Math.sin(rotationY);
        const cosX = Math.cos(rotationX);
        const sinX = Math.sin(rotationX);
        const scale = Math.min(width, height) * 0.35;
        const centreX = width / 2;
        const centreY = height / 2;
        const projected = points.map(point => {
          const x1 = point.x * cosY - point.z * sinY;
          const z1 = point.x * sinY + point.z * cosY;
          const y2 = point.y * cosX - z1 * sinX;
          const z2 = point.y * sinX + z1 * cosX;
          const perspective = 1 + z2 * 0.14;
          return { x: centreX + x1 * scale * perspective, y: centreY + y2 * scale * perspective, z: z2, depth: (z2 + 1) / 2, accent: point.accent };
        });

        edges.forEach(([a, b]) => {
          const start = projected[a];
          const end = projected[b];
          const depth = (start.depth + end.depth) / 2;
          context.beginPath();
          context.moveTo(start.x, start.y);
          context.lineTo(end.x, end.y);
          context.strokeStyle = `rgba(137, 225, 202, ${0.025 + depth * 0.19})`;
          context.lineWidth = 0.35 + depth * 0.65;
          context.stroke();
        });

        projected.sort((a, b) => a.z - b.z).forEach(point => {
          const radius = 0.65 + point.depth * 1.45 + (point.accent ? 0.8 : 0);
          context.beginPath();
          context.arc(point.x, point.y, radius, 0, Math.PI * 2);
          context.fillStyle = point.accent
            ? `rgba(134, 200, 239, ${0.3 + point.depth * 0.7})`
            : `rgba(174, 246, 215, ${0.16 + point.depth * 0.75})`;
          context.fill();
          if (point.accent && point.depth > 0.55) {
            context.beginPath();
            context.arc(point.x, point.y, radius + 4, 0, Math.PI * 2);
            context.strokeStyle = `rgba(134, 200, 239, ${(point.depth - 0.5) * 0.22})`;
            context.lineWidth = 1;
            context.stroke();
          }
        });
      }

      function frame(time) {
        renderNetwork(time);
        animationFrame = running ? window.requestAnimationFrame(frame) : null;
      }
      function startNetwork() {
        if (running || reduceMotion.matches || !inView || document.hidden) return;
        running = true;
        animationFrame = window.requestAnimationFrame(frame);
      }
      function stopNetwork() {
        running = false;
        if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
        animationFrame = null;
      }

      networkContainer.addEventListener('pointermove', event => {
        if (reduceMotion.matches || event.pointerType === 'touch') return;
        const bounds = networkContainer.getBoundingClientRect();
        pointer.targetX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
        pointer.targetY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
      });
      networkContainer.addEventListener('pointerleave', () => {
        pointer.targetX = 0;
        pointer.targetY = 0;
      });
      if ('ResizeObserver' in window) new ResizeObserver(resizeNetwork).observe(canvas);
      else window.addEventListener('resize', resizeNetwork);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(entries => {
          inView = entries[0]?.isIntersecting ?? true;
          if (inView) startNetwork(); else stopNetwork();
        }, { rootMargin: '100px' }).observe(networkContainer);
      }
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopNetwork(); else startNetwork();
      });
      reduceMotion.addEventListener('change', () => {
        stopNetwork();
        pointer.x = pointer.y = pointer.targetX = pointer.targetY = 0;
        renderNetwork(0);
        startNetwork();
      });
      window.addEventListener('pagehide', stopNetwork);
      window.addEventListener('pageshow', startNetwork);
      resizeNetwork();
      startNetwork();
    }
  }
})();
