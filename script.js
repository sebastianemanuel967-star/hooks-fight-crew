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
        { threshold: 0.05 }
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
     5. Trial Class Form Validation (blur + submit), Loading State & WhatsApp
     ------------------------------------------------------------------------ */
  const trialForm = document.getElementById('trial-form');
  const phoneInput = document.getElementById('telefono');
  const scheduleSelect = document.getElementById('horario');
  const submitBtn = document.getElementById('trial-submit');
  const submitLabel = submitBtn ? submitBtn.querySelector('.btn__label') : null;
  const errorNombre = document.getElementById('error-nombre');
  const errorTelefono = document.getElementById('error-telefono');
  const successBox = document.getElementById('form-success');
  const successText = document.getElementById('form-success-text');
  const whatsappConfirmLink = document.getElementById('form-whatsapp-confirm');
  const resetButton = document.getElementById('form-reset');

  let isSubmitting = false;

  const clearFieldError = (input, errorEl) => {
    if (input) input.removeAttribute('aria-invalid');
    if (errorEl) errorEl.textContent = '';
  };

  const validateNombre = () => {
    if (!nameInput) return true;
    const nombre = nameInput.value.trim();
    if (nombre.length < 2) {
      nameInput.setAttribute('aria-invalid', 'true');
      if (errorNombre) errorNombre.textContent = 'Ingresa tu nombre completo.';
      return false;
    }
    clearFieldError(nameInput, errorNombre);
    return true;
  };

  const validateTelefono = () => {
    if (!phoneInput) return true;
    const digitsOnly = phoneInput.value.trim().replace(/\D/g, '');
    if (digitsOnly.length < 8) {
      phoneInput.setAttribute('aria-invalid', 'true');
      if (errorTelefono) errorTelefono.textContent = 'Ingresa un número de WhatsApp o teléfono válido.';
      return false;
    }
    clearFieldError(phoneInput, errorTelefono);
    return true;
  };

  // Validate only on blur (never on initial page load) and clear live once fixed
  if (nameInput) {
    nameInput.addEventListener('blur', validateNombre);
    nameInput.addEventListener('input', () => {
      if (nameInput.getAttribute('aria-invalid') === 'true') {
        validateNombre();
      }
    });
  }

  if (phoneInput) {
    phoneInput.addEventListener('blur', validateTelefono);
    phoneInput.addEventListener('input', () => {
      if (phoneInput.getAttribute('aria-invalid') === 'true') {
        validateTelefono();
      }
    });
  }

  if (trialForm && nameInput && phoneInput && disciplineSelect && scheduleSelect) {
    const formFields = trialForm.querySelectorAll('.form-field, .form-row, button[type="submit"], .form-note');

    const setLoadingState = (loading) => {
      isSubmitting = loading;
      if (!submitBtn) return;
      submitBtn.disabled = loading;
      submitBtn.classList.toggle('is-loading', loading);
      submitBtn.setAttribute('aria-busy', String(loading));
      if (submitLabel) {
        submitLabel.textContent = loading ? 'Procesando reserva...' : 'Solicitar clase de prueba';
      }
    };

    trialForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (isSubmitting) return;

      const isNombreValid = validateNombre();
      const isTelefonoValid = validateTelefono();

      if (!isNombreValid || !isTelefonoValid) {
        const firstInvalid = trialForm.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const nombre = nameInput.value.trim();
      const telefono = phoneInput.value.trim();
      const disciplina = disciplineSelect.value;
      const horario = scheduleSelect.value;

      const whatsappMessage =
        `Hola, soy ${nombre}. Quiero reservar una clase de prueba de ${disciplina} en horario ${horario}.`;
      const whatsappUrl =
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;

      setLoadingState(true);

      window.setTimeout(() => {
        setLoadingState(false);

        formFields.forEach((el) => {
          el.hidden = true;
        });

        if (successText) {
          successText.textContent =
            `¡Listo, ${nombre}! Tu solicitud para la clase de prueba de ${disciplina} en horario ${horario} está preparada. Abrimos WhatsApp para confirmar de inmediato o puedes usar el botón de abajo.`;
        }

        if (whatsappConfirmLink) {
          whatsappConfirmLink.href = whatsappUrl;
        }

        if (successBox) {
          successBox.hidden = false;
        }

        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      }, 450);
    });

    if (resetButton) {
      resetButton.addEventListener('click', () => {
        trialForm.reset();
        setLoadingState(false);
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
