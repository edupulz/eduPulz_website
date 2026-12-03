/**
 * eduPulz – Smart School Management ERP
 * Production Interactions & Lightweight Motion Engine (Vanilla JS)
 */
(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* =========================================================================
     1. STICKY HEADER & HERO SUBTLE PARALLAX
     ========================================================================= */
  const header = document.getElementById('site-header');
  const heroVisual = document.querySelector('[data-hero-parallax]');
  let scrollTicking = false;

  const updateOnScroll = () => {
    const scrollY = window.scrollY || window.pageYOffset;

    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 24);
    }

    if (heroVisual && !prefersReducedMotion && window.innerWidth > 1140 && scrollY < 800) {
      const offset = Math.min(scrollY * 0.045, 28);
      heroVisual.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    } else if (heroVisual) {
      heroVisual.style.transform = '';
    }

    scrollTicking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateOnScroll);
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  updateOnScroll();

  /* =========================================================================
     2. MOBILE NAVIGATION DRAWER
     ========================================================================= */
  const menuToggle = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  const setMobileMenuState = (open) => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    mobileDrawer.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenuState(!isOpen);
    });

    mobileDrawer.querySelectorAll('a, [data-open-demo]').forEach((el) => {
      el.addEventListener('click', () => setMobileMenuState(false));
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 960) {
        setMobileMenuState(false);
      }
    });
  }

  /* =========================================================================
     3. ACTIVE SECTION NAVIGATION SPY
     ========================================================================= */
  const navLinks = Array.from(document.querySelectorAll('[data-nav-link]'));
  const trackedIds = ['home', 'about', 'features', 'parent-app', 'modules', 'contact'];
  const trackedSections = trackedIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const setActiveNav = (id) => {
    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      link.classList.toggle('is-active', href === `#${id}`);
    });
  };

  if ('IntersectionObserver' in window && trackedSections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-28% 0px -55% 0px',
        threshold: 0
      }
    );

    trackedSections.forEach((sec) => navObserver.observe(sec));
  }

  /* =========================================================================
     4. SCROLL-TRIGGERED REVEAL ANIMATIONS
     ========================================================================= */
  const revealElements = document.querySelectorAll('.reveal-up');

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
        rootMargin: '0px 0px -40px 0px'
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* =========================================================================
     5. INTERACTIVE HERO ERP DASHBOARD TABS
     ========================================================================= */
  const erpTabs = document.querySelectorAll('[data-erp-view]');
  const erpPresets = {
    overview: {
      kpi1Label: 'Active Enrollment',
      kpi1Val: '2,480',
      kpi1Tag: 'All Grades',
      kpi2Label: 'Daily Attendance',
      kpi2Val: '96.4%',
      kpi2Tag: 'Verified',
      kpi3Label: 'Term Fee Cleared',
      kpi3Val: '91.8%',
      kpi3Tag: 'Auto-Reconciled',
      chartTitle: 'Campus Operations Pulse',
      line: 'M8 68 C42 62, 65 40, 98 44 C132 48, 155 24, 192 28 C218 30, 236 15, 252 14',
      area: 'M8 68 C42 62, 65 40, 98 44 C132 48, 155 24, 192 28 C218 30, 236 15, 252 14 L252 80 L8 80 Z'
    },
    academics: {
      kpi1Label: 'Classes Scheduled',
      kpi1Val: '184',
      kpi1Tag: '0 Conflicts',
      kpi2Label: 'Exams Published',
      kpi2Val: '100%',
      kpi2Tag: 'Term II Ready',
      kpi3Label: 'Homework Sync',
      kpi3Val: '48/48',
      kpi3Tag: 'Sections Sent',
      chartTitle: 'Academic Performance Index',
      line: 'M8 62 C44 54, 70 48, 98 34 C130 22, 162 30, 192 20 C220 14, 238 18, 252 11',
      area: 'M8 62 C44 54, 70 48, 98 34 C130 22, 162 30, 192 20 C220 14, 238 18, 252 11 L252 80 L8 80 Z'
    },
    finance: {
      kpi1Label: 'Online Receipts',
      kpi1Val: '1,942',
      kpi1Tag: 'Instant PDF',
      kpi2Label: 'Auto Reminders',
      kpi2Val: 'Active',
      kpi2Tag: 'SMS & App',
      kpi3Label: 'Ledger Accuracy',
      kpi3Val: '100%',
      kpi3Tag: 'Audit Ready',
      chartTitle: 'Fee Realization Trajectory',
      line: 'M8 72 C40 66, 68 56, 98 46 C132 36, 160 28, 192 22 C218 18, 236 14, 252 12',
      area: 'M8 72 C40 66, 68 56, 98 46 C132 36, 160 28, 192 22 C218 18, 236 14, 252 12 L252 80 L8 80 Z'
    }
  };

  erpTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const view = tab.getAttribute('data-erp-view');
      const data = erpPresets[view];
      if (!data) return;

      erpTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      const setText = (id, val) => {
        const node = document.getElementById(id);
        if (node) node.textContent = val;
      };

      setText('mock-kpi-1-label', data.kpi1Label);
      setText('mock-kpi-1-val', data.kpi1Val);
      setText('mock-kpi-1-tag', data.kpi1Tag);
      setText('mock-kpi-2-label', data.kpi2Label);
      setText('mock-kpi-2-val', data.kpi2Val);
      setText('mock-kpi-2-tag', data.kpi2Tag);
      setText('mock-kpi-3-label', data.kpi3Label);
      setText('mock-kpi-3-val', data.kpi3Val);
      setText('mock-kpi-3-tag', data.kpi3Tag);
      setText('mock-chart-title', data.chartTitle);

      const linePath = document.getElementById('mock-chart-line');
      const areaPath = document.getElementById('mock-chart-area');
      if (linePath) linePath.setAttribute('d', data.line);
      if (areaPath) areaPath.setAttribute('d', data.area);
    });
  });

  /* =========================================================================
     6. ANIMATED STATISTICS COUNTERS (SECTION 03)
     ========================================================================= */
  const counterNodes = document.querySelectorAll('[data-counter-target]');

  const formatNumber = (value, format) => {
    if (format === 'comma') {
      return Math.round(value).toLocaleString('en-US');
    }
    return String(Math.round(value));
  };

  const animateCounter = (node) => {
    const target = Number(node.getAttribute('data-counter-target') || 0);
    const suffix = node.getAttribute('data-counter-suffix') || '';
    const format = node.getAttribute('data-counter-format') || 'plain';

    if (prefersReducedMotion) {
      node.textContent = `${formatNumber(target, format)}${suffix}`;
      return;
    }

    const duration = 1750;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Cubic ease-out for crisp deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;
      node.textContent = `${formatNumber(current, format)}${suffix}`;

      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        node.textContent = `${formatNumber(target, format)}${suffix}`;
      }
    };

    window.requestAnimationFrame(step);
  };

  if ('IntersectionObserver' in window && counterNodes.length) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );

    counterNodes.forEach((node) => counterObserver.observe(node));
  }

  /* =========================================================================
     7. SCROLL-DRIVEN SMARTPHONE FEATURE STORYTELLING (SECTION 04)
     ========================================================================= */
  const storyTrack = document.getElementById('features-story-track');
  const storyChapters = Array.from(document.querySelectorAll('[data-story-step]'));
  const phoneScreens = Array.from(document.querySelectorAll('[data-phone-screen]'));
  const mobileFeatureTabs = Array.from(document.querySelectorAll('[data-story-tab]'));
  const phoneActiveBadge = document.getElementById('phone-active-badge');
  const storyBadgeLabels = ['Attendance', 'Fees', 'Students', 'Exams', 'Parent App'];
  let activeStoryStep = -1;

  const activateStoryStep = (stepIndex) => {
    const idx = Math.max(0, Math.min(storyChapters.length - 1, Number(stepIndex)));
    if (idx === activeStoryStep) return;
    activeStoryStep = idx;

    storyChapters.forEach((chapter, i) => {
      const isCurrent = i === idx;
      chapter.classList.toggle('is-active', isCurrent);
      chapter.setAttribute('aria-hidden', String(!isCurrent));
    });

    phoneScreens.forEach((screen, i) => {
      const isCurrent = i === idx;
      screen.classList.toggle('is-active', isCurrent);
      screen.setAttribute('aria-hidden', String(!isCurrent));
    });

    mobileFeatureTabs.forEach((tab, i) => {
      const isCurrent = i === idx;
      tab.classList.toggle('is-active', isCurrent);
      tab.setAttribute('aria-selected', String(isCurrent));
    });

    if (phoneActiveBadge && storyBadgeLabels[idx]) {
      phoneActiveBadge.textContent = storyBadgeLabels[idx];
    }
  };

  if (storyTrack && storyChapters.length && phoneScreens.length) {
    activateStoryStep(0);

    let storyTicking = false;
    const updateStoryOnScroll = () => {
      if (window.innerWidth > 960) {
        const rect = storyTrack.getBoundingClientRect();
        const headerOffset = header ? header.offsetHeight : 82;
        const scrollable = Math.max(1, storyTrack.offsetHeight - window.innerHeight);
        const progress = Math.max(0, Math.min(0.9999, (headerOffset - rect.top) / scrollable));
        const nextStep = Math.floor(progress * storyChapters.length);
        activateStoryStep(nextStep);
      }
      storyTicking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!storyTicking) {
          window.requestAnimationFrame(updateStoryOnScroll);
          storyTicking = true;
        }
      },
      { passive: true }
    );

    mobileFeatureTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const step = tab.getAttribute('data-story-tab');
        if (step !== null) activateStoryStep(step);
      });
    });

    storyChapters.forEach((chapter) => {
      chapter.addEventListener('click', () => {
        const step = chapter.getAttribute('data-story-step');
        if (step !== null) activateStoryStep(step);
      });
    });
  }

  /* =========================================================================
     8. CONNECTED SCHOOL ECOSYSTEM INTERACTIVE HUB (SECTION 05)
     ========================================================================= */
  const benefitItems = Array.from(document.querySelectorAll('[data-ecosystem-node]'));
  const ecoNodes = Array.from(document.querySelectorAll('[data-node]'));
  const ecoSpokes = Array.from(document.querySelectorAll('[data-spoke]'));
  let ecoInterval = null;
  let ecoIndex = 0;

  const activateEcosystemKey = (key, highlightCard = false) => {
    ecoNodes.forEach((n) => n.classList.toggle('is-active', n.getAttribute('data-node') === key));
    ecoSpokes.forEach((s) => s.classList.toggle('is-active', s.getAttribute('data-spoke') === key));
    if (highlightCard) {
      benefitItems.forEach((b) =>
        b.classList.toggle('is-highlighted', b.getAttribute('data-ecosystem-node') === key)
      );
    } else {
      benefitItems.forEach((b) => b.classList.remove('is-highlighted'));
    }
  };

  const startEcosystemCycle = () => {
    if (prefersReducedMotion || !benefitItems.length) return;
    stopEcosystemCycle();
    ecoInterval = window.setInterval(() => {
      const key = benefitItems[ecoIndex % benefitItems.length].getAttribute('data-ecosystem-node');
      activateEcosystemKey(key, false);
      ecoIndex += 1;
    }, 2400);
  };

  const stopEcosystemCycle = () => {
    if (ecoInterval) {
      window.clearInterval(ecoInterval);
      ecoInterval = null;
    }
  };

  if (benefitItems.length) {
    activateEcosystemKey(benefitItems[0].getAttribute('data-ecosystem-node'), false);
    startEcosystemCycle();

    benefitItems.forEach((item) => {
      const key = item.getAttribute('data-ecosystem-node');
      item.addEventListener('mouseenter', () => {
        stopEcosystemCycle();
        activateEcosystemKey(key, true);
      });
      item.addEventListener('mouseleave', () => {
        benefitItems.forEach((b) => b.classList.remove('is-highlighted'));
        startEcosystemCycle();
      });
    });
  }

  /* =========================================================================
     9. INTERACTIVE 16-MODULE CATEGORY FILTER (SECTION 06)
     ========================================================================= */
  const filterButtons = document.querySelectorAll('[data-module-filter]');
  const moduleCards = document.querySelectorAll('.module-card[data-category]');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-module-filter');

      filterButtons.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('is-active', isActive);
        b.setAttribute('aria-selected', String(isActive));
      });

      moduleCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        const matches = filter === 'all' || category === filter;
        card.hidden = !matches;

        // When filtering a subset, make featured cards span 1 column so layout stays balanced
        if (filter !== 'all' && card.classList.contains('module-featured')) {
          card.style.gridColumn = 'span 1';
        } else {
          card.style.gridColumn = '';
        }
      });
    });
  });

  /* =========================================================================
     10. SUBTLE MAGNETIC HOVER FOR PRIMARY CTAS
     ========================================================================= */
  if (hasFinePointer && !prefersReducedMotion) {
    document.querySelectorAll('.magnetic-btn').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const deltaX = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
        const deltaY = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
        btn.style.transform = `translate3d(${deltaX.toFixed(1)}px, ${deltaY.toFixed(1)}px, 0)`;
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* =========================================================================
     11. ACCESSIBLE BOOK A FREE DEMO MODAL
     ========================================================================= */
  const demoModal = document.getElementById('demo-modal');
  const demoCloseBtn = document.getElementById('demo-modal-close');
  const demoForm = document.getElementById('demo-form');
  const demoInterestInput = document.getElementById('demo-interest');
  const demoSubtitle = document.getElementById('demo-modal-subtitle');
  const demoError = document.getElementById('demo-form-error');
  const demoSuccess = document.getElementById('demo-success-state');
  const demoMailtoBtn = document.getElementById('demo-mailto-btn');
  let lastFocusedTrigger = null;

  const openDemoModal = (contextLabel, triggerEl) => {
    if (!demoModal) return;
    lastFocusedTrigger = triggerEl || document.activeElement;

    if (demoForm && demoSuccess) {
      demoForm.hidden = false;
      demoSuccess.hidden = true;
    }
    if (demoError) {
      demoError.hidden = true;
      demoError.textContent = '';
    }

    const cleanContext = contextLabel || 'Complete School ERP';
    if (demoInterestInput) {
      demoInterestInput.value = cleanContext;
    }

    if (demoSubtitle) {
      const isSpecificModule =
        cleanContext &&
        ![
          'Header Navigation',
          'Mobile Menu',
          'Hero Section',
          'Bottom CTA Banner',
          'Footer Contact Us',
          'Explore All Modules'
        ].includes(cleanContext);

      demoSubtitle.textContent = isSpecificModule
        ? `Request a live walkthrough focused on ${cleanContext} alongside the complete eduPulz School ERP platform.`
        : 'See how eduPulz streamlines admissions, attendance, fees, exams, and parent communication for your institution.';
    }

    demoModal.classList.add('is-open');
    demoModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    const firstInput = document.getElementById('demo-name');
    window.setTimeout(() => {
      if (firstInput) firstInput.focus();
    }, 60);
  };

  const closeDemoModal = () => {
    if (!demoModal) return;
    demoModal.classList.remove('is-open');
    demoModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');

    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    }
  };

  document.querySelectorAll('[data-open-demo]').forEach((trigger) => {
    // Allow keyboard activation on module cards too
    if (trigger.tagName === 'ARTICLE') {
      trigger.setAttribute('tabindex', '0');
      trigger.setAttribute('role', 'button');
      trigger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openDemoModal(trigger.getAttribute('data-open-demo'), trigger);
        }
      });
    }

    trigger.addEventListener('click', (e) => {
      if (trigger.tagName === 'A') {
        e.preventDefault();
      }
      openDemoModal(trigger.getAttribute('data-open-demo'), trigger);
    });
  });

  if (demoCloseBtn) {
    demoCloseBtn.addEventListener('click', closeDemoModal);
  }

  if (demoModal) {
    demoModal.addEventListener('click', (e) => {
      if (e.target === demoModal) {
        closeDemoModal();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (demoModal && demoModal.classList.contains('is-open')) {
        closeDemoModal();
      } else if (mobileDrawer && mobileDrawer.classList.contains('is-open')) {
        setMobileMenuState(false);
      }
    }

    // Focus Trap inside Open Modal
    if (e.key === 'Tab' && demoModal && demoModal.classList.contains('is-open')) {
      const focusables = Array.from(
        demoModal.querySelectorAll(
          'button:not([hidden]), [href]:not([hidden]), input:not([type="hidden"]), select'
        )
      ).filter((el) => !el.closest('[hidden]'));

      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  if (demoForm) {
    demoForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('demo-name')?.value.trim() || '';
      const role = document.getElementById('demo-role')?.value.trim() || '';
      const school = document.getElementById('demo-school')?.value.trim() || '';
      const phone = document.getElementById('demo-phone')?.value.trim() || '';
      const email = document.getElementById('demo-email')?.value.trim() || '';
      const interest = demoInterestInput?.value.trim() || 'Complete School ERP';

      if (!name || !school || !phone) {
        if (demoError) {
          demoError.textContent = 'Please enter your name, school name, and phone number so our team can reach you.';
          demoError.hidden = false;
        }
        return;
      }

      const subject = encodeURIComponent(`eduPulz Free Demo Request – ${school}`);
      const body = encodeURIComponent(
        `Hello eduPulz Team,\n\nI would like to schedule a personalized demo of eduPulz Smart School Management ERP.\n\n` +
          `Name: ${name}\n` +
          `Role: ${role}\n` +
          `School / Institution: ${school}\n` +
          `Phone / WhatsApp: ${phone}\n` +
          (email ? `Email: ${email}\n` : '') +
          `Focus Area: ${interest}\n\nThank you.`
      );

      if (demoMailtoBtn) {
        demoMailtoBtn.setAttribute('href', `mailto:support@edupulz.com?subject=${subject}&body=${body}`);
      }

      demoForm.hidden = true;
      if (demoSuccess) {
        demoSuccess.hidden = false;
      }
    });
  }

  /* =========================================================================
     12. LEGAL LINKS GRACEFUL HANDLER
     ========================================================================= */
  document.querySelectorAll('[data-legal-link]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const docType = link.getAttribute('data-legal-link');
      openDemoModal(`Enquiry regarding ${docType}`, link);
    });
  });
})();
