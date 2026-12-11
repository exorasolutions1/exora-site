/* ExoraSolutions Careers — local interactions; answers never leave the browser automatically. */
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
    const open = navToggle.getAttribute('aria-expanded') !== 'true';
    navToggle.setAttribute('aria-expanded', String(open));
    nav?.classList.toggle('is-open', open);
    header?.classList.toggle('menu-open', open);
    document.body.classList.toggle('nav-open', open);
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
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.08, rootMargin: '0px 0px -25px' });
    revealItems.forEach(item => observer.observe(item));
  } else revealItems.forEach(item => item.classList.add('is-visible'));

  if ('IntersectionObserver' in window && nav) {
    const links = [...nav.querySelectorAll('a[href^="#"]')];
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(link => {
        const active = link.getAttribute('href') === `#${entry.target.id}`;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }), { rootMargin: '-30% 0px -60%', threshold: 0 });
    links.forEach(link => {
      const section = document.querySelector(link.getAttribute('href'));
      if (section) observer.observe(section);
    });
  }

  const faqItems = [...document.querySelectorAll('.faq-list details')];
  faqItems.forEach(item => item.addEventListener('toggle', () => {
    if (item.open) faqItems.forEach(other => { if (other !== item) other.open = false; });
  }));

  // Career-path recommendations are transparent rules, not an AI assessment.
  const finderOptions = [...document.querySelectorAll('[data-finder-option]')];
  const resultTitle = document.querySelector('[data-result-title]');
  const resultCopy = document.querySelector('[data-result-copy]');
  const resultNext = document.querySelector('[data-result-next]');
  const finderCta = document.querySelector('[data-finder-cta]');
  const recommendations = {
    first: { title: 'First-job launch plan', copy: 'Choose realistic target roles, turn projects and education into evidence, and build a job-search routine you can sustain.', next: 'A direction and first-job readiness session.', goal: 'Land my first job', service: 'Career direction and role targeting' },
    switch: { title: 'Career-switch strategy', copy: 'Position your transferable experience, identify the right companies and prepare a clear explanation for why you are moving.', next: 'A target-role and career-story review.', goal: 'Switch to a better company or role', service: 'Career switch and growth strategy' },
    interviews: { title: 'Interview-to-offer review', copy: 'Find where your interview story loses impact, practise likely questions and get structured feedback on your answers.', next: 'A diagnostic mock interview and feedback session.', goal: 'Turn more interviews into offers', service: 'Interview preparation and mock practice' },
    direction: { title: 'Career clarity session', copy: 'Map your strengths, interests and constraints to a focused set of roles before spending time on applications or courses.', next: 'A strengths, goals and target-role mapping session.', goal: 'Get clarity on my career direction', service: 'Career direction and role targeting' }
  };
  function selectRecommendation(key) {
    const item = recommendations[key];
    if (!item) return;
    finderOptions.forEach(option => {
      const selected = option.dataset.finderOption === key;
      option.classList.toggle('is-selected', selected);
      option.setAttribute('aria-pressed', String(selected));
    });
    if (resultTitle) resultTitle.textContent = item.title;
    if (resultCopy) resultCopy.textContent = item.copy;
    if (resultNext) resultNext.textContent = item.next;
    if (finderCta) {
      finderCta.dataset.goalLink = item.goal;
      finderCta.dataset.serviceLink = item.service;
    }
  }
  finderOptions.forEach(option => option.addEventListener('click', () => selectRecommendation(option.dataset.finderOption)));

  // Four-step career consultation form with conditional goals and answer review.
  const careerForm = document.querySelector('[data-career-form]');
  const formStatus = document.querySelector('[data-form-status]');
  if (careerForm) {
    const steps = [...careerForm.querySelectorAll('[data-form-step]')];
    const backButton = careerForm.querySelector('[data-step-back]');
    const nextButton = careerForm.querySelector('[data-step-next]');
    const submitButton = careerForm.querySelector('[data-form-submit]');
    const stepLabel = careerForm.querySelector('[data-step-label]');
    const stepName = careerForm.querySelector('[data-step-name]');
    const progressBar = careerForm.querySelector('[data-progress-bar]');
    const announcement = careerForm.querySelector('[data-step-announcement]');
    const goalChoices = [...careerForm.querySelectorAll('[data-goal-choice]')];
    const serviceInput = careerForm.querySelector('[name="service"]');
    const servicePrefill = careerForm.querySelector('[data-service-prefill]');
    const stepNames = ['Your profile', 'Your goal', 'Your blockers', 'Your brief'];
    let currentStep = 1;
    let selectedService = '';

    const selected = name => careerForm.querySelector(`[name="${name}"]:checked`);
    const selectedProfile = () => selected('profile');
    const selectedGoal = () => selected('goal');
    const challenges = () => [...careerForm.querySelectorAll('[name="challenges"]:checked')];

    function clearError(step = currentStep) {
      const error = careerForm.querySelector(`[data-form-step="${step}"] [data-step-error]`);
      if (error) error.textContent = '';
    }
    function showError(step, message) {
      const error = careerForm.querySelector(`[data-form-step="${step}"] [data-step-error]`);
      if (error) error.textContent = message;
      steps[step - 1]?.focus();
    }
    function filterGoals() {
      const profile = selectedProfile()?.dataset.profileKey;
      goalChoices.forEach(choice => {
        const allowed = !profile || choice.dataset.profiles.split(' ').includes(profile);
        choice.hidden = !allowed;
        const input = choice.querySelector('input');
        if (!allowed && input.checked) input.checked = false;
      });
    }
    function recommendedFocus() {
      const primary = challenges()[0]?.dataset.key;
      const focuses = {
        'no-calls': 'Target-role alignment and resume/LinkedIn positioning',
        'no-offers': 'Mock-interview diagnosis and structured answer practice',
        unclear: 'Strengths, interests and target-role mapping',
        story: 'Career narrative and evidence-based positioning',
        skills: 'Skill-gap, project and portfolio roadmap',
        confidence: 'Interview confidence and offer-conversation practice'
      };
      return focuses[primary] || selectedService || 'Career direction and a practical next-action plan';
    }
    function updateReview() {
      const values = {
        profile: selectedProfile()?.value || 'Not provided',
        goal: selectedGoal()?.value || 'Not provided',
        challenges: challenges().map(input => input.value).join(' + ') || 'Not provided',
        focus: recommendedFocus()
      };
      Object.entries(values).forEach(([key, value]) => {
        const node = careerForm.querySelector(`[data-review-${key}]`);
        if (node) node.textContent = value;
      });
    }
    function showStep(number, moveFocus = true) {
      currentStep = Math.max(1, Math.min(4, number));
      steps.forEach((step, index) => {
        const active = index + 1 === currentStep;
        step.hidden = !active;
        step.classList.toggle('is-active', active);
      });
      if (currentStep === 2) filterGoals();
      if (currentStep === 4) updateReview();
      if (backButton) backButton.hidden = currentStep === 1;
      if (nextButton) nextButton.hidden = currentStep === 4;
      if (submitButton) submitButton.hidden = currentStep !== 4;
      if (stepLabel) stepLabel.textContent = `Step ${currentStep} of 4`;
      if (stepName) stepName.textContent = stepNames[currentStep - 1];
      if (progressBar) progressBar.style.width = `${currentStep * 25}%`;
      if (announcement) announcement.textContent = `Step ${currentStep} of 4: ${stepNames[currentStep - 1]}`;
      clearError();
      if (moveFocus) {
        careerForm.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
        steps[currentStep - 1]?.focus({ preventScroll: true });
      }
    }
    function validateStep(step) {
      clearError(step);
      if (step === 1 && !selectedProfile()) {
        showError(step, 'Choose the career stage that fits you best to continue.');
        return false;
      }
      if (step === 2 && !selectedGoal()) {
        showError(step, 'Choose the goal you most want help with.');
        return false;
      }
      if (step === 3 && (challenges().length < 1 || challenges().length > 2)) {
        showError(step, 'Choose one or two challenges so we can prioritise your brief.');
        return false;
      }
      return true;
    }

    nextButton?.addEventListener('click', () => { if (validateStep(currentStep)) showStep(currentStep + 1); });
    backButton?.addEventListener('click', () => showStep(currentStep - 1));
    careerForm.querySelectorAll('[data-edit-step]').forEach(button => button.addEventListener('click', () => showStep(Number(button.dataset.editStep))));
    careerForm.querySelectorAll('[name="profile"]').forEach(input => input.addEventListener('change', () => { filterGoals(); clearError(1); }));
    careerForm.querySelectorAll('[name="goal"]').forEach(input => input.addEventListener('change', () => clearError(2)));
    careerForm.querySelectorAll('[name="challenges"]').forEach(input => input.addEventListener('change', () => {
      if (challenges().length > 2) {
        input.checked = false;
        showError(3, 'Choose up to two challenges. Remove one before adding another.');
      } else clearError(3);
    }));

    function prefillService(link) {
      selectedService = link.dataset.serviceLink || '';
      if (serviceInput) serviceInput.value = selectedService;
      if (servicePrefill) {
        servicePrefill.hidden = !selectedService;
        servicePrefill.textContent = selectedService ? `Starting from: ${selectedService}. You can still shape the brief around your own situation.` : '';
      }
      const goal = link.dataset.goalLink;
      if (goal) {
        const goalInput = [...careerForm.querySelectorAll('[name="goal"]')].find(input => input.value === goal);
        if (goalInput) goalInput.checked = true;
      }
    }
    document.querySelectorAll('[data-service-link]').forEach(link => link.addEventListener('click', () => prefillService(link)));

    careerForm.addEventListener('submit', event => {
      event.preventDefault();
      for (let step = 1; step <= 3; step += 1) {
        if (!validateStep(step)) {
          const message = careerForm.querySelector(`[data-form-step="${step}"] [data-step-error]`)?.textContent || '';
          showStep(step);
          showError(step, message);
          return;
        }
      }
      showStep(4, false);
      if (!careerForm.reportValidity()) return;
      const data = new FormData(careerForm);
      const name = String(data.get('name') || '').trim();
      const email = String(data.get('email') || '').trim();
      const targetRole = String(data.get('targetRole') || '').trim();
      const context = String(data.get('context') || '').trim();
      const profile = String(data.get('profile') || 'Not provided');
      const goal = String(data.get('goal') || 'Not provided');
      const blockers = data.getAll('challenges').join(' + ');
      const subject = `Career consultation: ${goal} — ${name}`;
      const body = [
        'CAREER CONSULTATION BRIEF', '',
        `Name: ${name}`, `Email: ${email}`, `Career stage: ${profile}`,
        `Primary goal: ${goal}`, `Target role: ${targetRole}`,
        `Current blockers: ${blockers}`, `Starting service: ${selectedService || 'Not specified'}`,
        `Suggested discussion focus: ${recommendedFocus()}`, '',
        'Additional context:', context || 'Not provided', '',
        'Prepared using the static ExoraSolutions Careers demonstration website.'
      ].join('\n');
      if (formStatus) formStatus.textContent = 'Your email application should open with your career brief. Review and send it yourself; this website has not submitted or stored your answers.';
      window.location.href = `mailto:hello@example.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
    careerForm.addEventListener('input', () => { if (formStatus) formStatus.textContent = ''; });
    showStep(1, false);
  }

  // Goal controls update both the HTML destination and the 3D scene palette.
  const sceneState = { goal: 'first' };
  const sceneGoals = {
    first: { title: 'Your first offer', caption: 'Direction · Portfolio · Interviews' },
    switch: { title: 'Your next company', caption: 'Positioning · Story · Negotiation' },
    growth: { title: 'Your bigger role', caption: 'Leadership · Visibility · Growth' }
  };
  const networkContainer = document.querySelector('[data-network-container]');
  document.querySelectorAll('[data-scene-goal]').forEach(button => button.addEventListener('click', () => {
    const goal = button.dataset.sceneGoal;
    const content = sceneGoals[goal];
    if (!content) return;
    sceneState.goal = goal;
    document.querySelectorAll('[data-scene-goal]').forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    if (networkContainer) {
      networkContainer.dataset.activeGoal = goal;
      networkContainer.dispatchEvent(new CustomEvent('careergoalchange'));
    }
    const title = document.querySelector('[data-hero-goal]');
    const caption = document.querySelector('[data-hero-caption]');
    if (title) title.textContent = content.title;
    if (caption) caption.textContent = content.caption;
  }));

  // The dependency-free career-bridge diorama is implemented in scene.js.
})();
