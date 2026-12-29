'use strict';

(() => {
  const WHATSAPP_NUMBER = '593998874632';

  /* ------------------------------------------------------------------------
     1. Fixed Navbar Scroll State
     ------------------------------------------------------------------------ */
  const navbar = document.getElementById('navbar');

  const updateNavbarState = () => {
    if (!navbar) return;
    navbar.classList.toggle('is-scrolled', window.scrollY > 24);
  };

  updateNavbarState();
  window.addEventListener('scroll', updateNavbarState, { passive: true });

  /* ------------------------------------------------------------------------
     2. Accessible Mobile Navigation Drawer + Smart Sticky Mobile Bar
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const stickyBar = document.getElementById('mobile-sticky-bar');
  const heroSection = document.getElementById('inicio');
  const trialSection = document.getElementById('clase-de-prueba');

  let isHeroInView = true;
  let isTrialInView = false;

  const updateStickyBar = () => {
    if (!stickyBar) return;
    const menuOpen = menuToggle && menuToggle.getAttribute('aria-expanded') === 'true';
    const shouldShow = !isHeroInView && !isTrialInView && !menuOpen;
    stickyBar.classList.toggle('is-visible', shouldShow);
  };

  if (stickyBar && 'IntersectionObserver' in window) {
    if (heroSection) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          isHeroInView = entries[0].isIntersecting;
          updateStickyBar();
        },
        { threshold: 0.25 }
      );
      heroObserver.observe(heroSection);
    }

    if (trialSection) {
      const trialObserver = new IntersectionObserver(
        (entries) => {
          isTrialInView = entries[0].isIntersecting;
          updateStickyBar();
        },
        { threshold: 0.15 }
      );
      trialObserver.observe(trialSection);
    }
  }

  const setMenuState = (isOpen) => {
    if (!menuToggle || !mobileMenu || !navbar) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute(
      'aria-label',
      isOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'
    );
    mobileMenu.hidden = !isOpen;
    navbar.classList.toggle('is-menu-open', isOpen);
    document.body.classList.toggle('no-scroll', isOpen);
    updateStickyBar();
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isCurrentlyOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuState(!isCurrentlyOpen);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuState(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 900 && !mobileMenu.hidden) {
        setMenuState(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Subtle Scroll Reveal (IntersectionObserver)
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll('.reveal');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     4. Pre-select Discipline from Discipline Cards
     ------------------------------------------------------------------------ */
  const disciplineSelect = document.getElementById('disciplina');
  const nameInput = document.getElementById('nombre');

  document.querySelectorAll('[data-select-discipline]').forEach((cta) => {
    cta.addEventListener('click', () => {
      const chosen = cta.getAttribute('data-select-discipline');
      if (disciplineSelect && chosen) {
        disciplineSelect.value = chosen;
      }
      if (nameInput) {
        window.setTimeout(() => nameInput.focus({ preventScroll: true }), 550);
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. Trial Class Form Validation & Instant Confirmation
     ------------------------------------------------------------------------ */
  const trialForm = document.getElementById('trial-form');
  const phoneInput = document.getElementById('telefono');
  const scheduleSelect = document.getElementById('horario');
  const errorNombre = document.getElementById('error-nombre');
  const errorTelefono = document.getElementById('error-telefono');
  const successBox = document.getElementById('form-success');
  const successText = document.getElementById('form-success-text');
  const whatsappConfirmLink = document.getElementById('form-whatsapp-confirm');
  const resetButton = document.getElementById('form-reset');

  const clearFieldError = (input, errorEl) => {
    if (input) input.removeAttribute('aria-invalid');
    if (errorEl) errorEl.textContent = '';
  };

  if (nameInput) {
    nameInput.addEventListener('input', () => clearFieldError(nameInput, errorNombre));
  }
  if (phoneInput) {
    phoneInput.addEventListener('input', () => clearFieldError(phoneInput, errorTelefono));
  }

  if (trialForm && nameInput && phoneInput && disciplineSelect && scheduleSelect) {
    const formFields = trialForm.querySelectorAll('.form-field, .form-row, button[type="submit"], .form-note');

    trialForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const nombre = nameInput.value.trim();
      const telefono = phoneInput.value.trim();
      const disciplina = disciplineSelect.value;
      const horario = scheduleSelect.value;

      let hasError = false;

      if (nombre.length < 2) {
        nameInput.setAttribute('aria-invalid', 'true');
        if (errorNombre) errorNombre.textContent = 'Ingresa tu nombre completo.';
        hasError = true;
      } else {
        clearFieldError(nameInput, errorNombre);
      }

      const digitsOnly = telefono.replace(/\D/g, '');
      if (digitsOnly.length < 8) {
        phoneInput.setAttribute('aria-invalid', 'true');
        if (errorTelefono) errorTelefono.textContent = 'Ingresa un número de WhatsApp o teléfono válido.';
        hasError = true;
      } else {
        clearFieldError(phoneInput, errorTelefono);
      }

      if (hasError) {
        const firstInvalid = trialForm.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // Show confirmation state
      formFields.forEach((el) => {
        el.hidden = true;
      });

      if (successText) {
        successText.textContent =
          `Gracias, ${nombre}. Recibimos tu solicitud para tu clase de prueba de ${disciplina} en horario de ${horario}. Nuestro equipo se pondrá en contacto al ${telefono}.`;
      }

      if (whatsappConfirmLink) {
        const message = encodeURIComponent(
          `Hola HOOKS FIGHT CREW, soy ${nombre}. Acabo de solicitar mi clase de prueba de ${disciplina} (${horario}). Mi número es ${telefono}.`
        );
        whatsappConfirmLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
      }

      if (successBox) {
        successBox.hidden = false;
      }
    });

    if (resetButton) {
      resetButton.addEventListener('click', () => {
        trialForm.reset();
        clearFieldError(nameInput, errorNombre);
        clearFieldError(phoneInput, errorTelefono);
        formFields.forEach((el) => {
          el.hidden = false;
        });
        if (successBox) successBox.hidden = true;
        nameInput.focus();
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. Current Year in Footer
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
