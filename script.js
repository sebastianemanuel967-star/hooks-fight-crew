'use strict';

(() => {
  const WHATSAPP_NUMBER = '593998874632';

  /* ------------------------------------------------------------------------
     0. GA4 Analytics Event Helper
     ------------------------------------------------------------------------ */
  const trackEvent = (eventName, params = {}) => {
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, params);
      } else {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: eventName, ...params });
      }
    } catch (_) {
      // Never break UX if analytics is blocked
    }
  };

  // Track every WhatsApp click across navbar drawer, sticky bar, trial section, footer & confirmation
  document.querySelectorAll('[data-track-whatsapp]').forEach((link) => {
    link.addEventListener('click', () => {
      const location = link.getAttribute('data-track-whatsapp') || 'unknown';
      const disciplineEl = document.getElementById('disciplina');
      trackEvent('whatsapp_click', {
        event_category: 'conversion',
        event_label: location,
        discipline: disciplineEl ? disciplineEl.value : '',
      });
    });
  });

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
     4. Accessible Testimonials Carousel (Buttons, Dots, Keyboard & Swipe)
     ------------------------------------------------------------------------ */
  const carousel = document.getElementById('testimonials-carousel');
  const carouselTrack = document.getElementById('carousel-track');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  const counterEl = document.getElementById('carousel-counter');

  if (carousel && carouselTrack) {
    const slides = Array.from(carouselTrack.children);
    const dots = Array.from(carousel.querySelectorAll('.carousel__dot'));
    const totalSlides = slides.length;
    let activeIndex = 0;
    let touchStartX = 0;

    const goToSlide = (index) => {
      activeIndex = (index + totalSlides) % totalSlides;
      carouselTrack.style.transform = `translateX(-${activeIndex * 100}%)`;

      dots.forEach((dot, idx) => {
        const isActive = idx === activeIndex;
        dot.classList.toggle('is-active', isActive);
        dot.setAttribute('aria-selected', String(isActive));
      });

      if (counterEl) {
        const current = String(activeIndex + 1).padStart(2, '0');
        const total = String(totalSlides).padStart(2, '0');
        counterEl.textContent = `${current} / ${total}`;
      }
    };

    if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(activeIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(activeIndex + 1));

    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = Number(dot.getAttribute('data-slide'));
        if (!Number.isNaN(idx)) goToSlide(idx);
      });
    });

    carousel.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') goToSlide(activeIndex - 1);
      if (event.key === 'ArrowRight') goToSlide(activeIndex + 1);
    });

    carouselTrack.addEventListener(
      'touchstart',
      (event) => {
        touchStartX = event.changedTouches[0].clientX;
      },
      { passive: true }
    );

    carouselTrack.addEventListener(
      'touchend',
      (event) => {
        const deltaX = event.changedTouches[0].clientX - touchStartX;
        if (Math.abs(deltaX) > 40) {
          goToSlide(deltaX > 0 ? activeIndex - 1 : activeIndex + 1);
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     5. Pre-select Discipline from Discipline Cards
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
     6. Trial Class Form Validation (blur + submit), Loading State & WhatsApp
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
      const disciplina = disciplineSelect.value;
      const horario = scheduleSelect.value;

      const whatsappMessage =
        `Hola, soy ${nombre}. Quiero reservar una clase de prueba de ${disciplina} en horario ${horario}.`;
      const whatsappUrl =
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;

      setLoadingState(true);

      // Fire GA4 conversion event
      trackEvent('generate_lead', {
        event_category: 'conversion',
        event_label: disciplina,
        discipline: disciplina,
        schedule: horario,
        form_id: 'trial-form',
      });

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
     7. Current Year in Footer
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
