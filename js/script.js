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
  let lastScrollY = window.scrollY || window.pageYOffset || 0;

  const updateOnScroll = () => {
    const scrollY = Math.max(0, window.scrollY || window.pageYOffset || 0);
    const isScrolled = scrollY > 24;

    if (header) {
      header.classList.toggle('is-scrolled', isScrolled);

      const menuOrModalOpen =
        document.body.classList.contains('menu-open') ||
        document.body.classList.contains('modal-open') ||
        Boolean(header.querySelector('.nav-item-has-mega.is-open'));

      if (scrollY <= 80 || menuOrModalOpen) {
        header.classList.remove('is-hidden');
      } else if (scrollY > lastScrollY + 6 && scrollY > 90) {
        header.classList.add('is-hidden');
      } else if (scrollY < lastScrollY - 6) {
        header.classList.remove('is-hidden');
      }
    }
    document.body.classList.toggle('header-scrolled', isScrolled);
    lastScrollY = scrollY;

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

  // Move mobile drawer to body so header backdrop-filter never traps its fixed positioning
  if (mobileDrawer && mobileDrawer.parentElement !== document.body) {
    document.body.appendChild(mobileDrawer);
  }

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

    mobileDrawer.addEventListener('click', (e) => {
      if (e.target.closest('a, [data-open-demo]')) {
        setMobileMenuState(false);
      }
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
  const trackedIds = ['home', 'about', 'features', 'parent-app'];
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
  const storyBadgeLabels = ['Attendance', 'Fees', 'Students', 'Exams', 'Parent App', 'Transport'];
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
        if (step !== null) {
          activateStoryStep(step);
          tab.scrollIntoView({ inline: 'center', block: 'nearest', behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
      });
    });

    // Touch swipe support on mobile phone mockup & active feature card
    const swipeTargets = [
      document.querySelector('.phone-chassis'),
      document.querySelector('.story-chapters-stage')
    ].filter(Boolean);

    swipeTargets.forEach((el) => {
      let touchStartX = 0;
      let touchStartY = 0;

      el.addEventListener(
        'touchstart',
        (e) => {
          touchStartX = e.changedTouches[0].clientX;
          touchStartY = e.changedTouches[0].clientY;
        },
        { passive: true }
      );

      el.addEventListener(
        'touchend',
        (e) => {
          if (window.innerWidth > 960) return;
          const dx = e.changedTouches[0].clientX - touchStartX;
          const dy = e.changedTouches[0].clientY - touchStartY;
          if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
            const nextIdx = dx < 0 ? activeStoryStep + 1 : activeStoryStep - 1;
            if (nextIdx >= 0 && nextIdx < storyChapters.length) {
              activateStoryStep(nextIdx);
              if (mobileFeatureTabs[nextIdx]) {
                mobileFeatureTabs[nextIdx].scrollIntoView({
                  inline: 'center',
                  block: 'nearest',
                  behavior: prefersReducedMotion ? 'auto' : 'smooth'
                });
              }
            }
          }
        },
        { passive: true }
      );
    });

    storyChapters.forEach((chapter) => {
      chapter.addEventListener('click', () => {
        const step = chapter.getAttribute('data-story-step');
        if (step !== null) activateStoryStep(step);
      });
    });
  }

  /* =========================================================================
     7B. SCROLL-DRIVEN MANIFESTO BAND (DOWN: REVEAL, UP: DISAPPEAR)
     ========================================================================= */
  const manifestoStatement = document.getElementById('manifesto-statement');
  const manifestoWords = manifestoStatement ? Array.from(manifestoStatement.querySelectorAll('.mw')) : [];

  if (manifestoStatement && manifestoWords.length) {
    if (prefersReducedMotion) {
      manifestoWords.forEach((w) => w.classList.add('is-lit'));
    } else {
      let manifestoTicking = false;

      const updateManifestoReveal = () => {
        const rect = manifestoStatement.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        // Reveal progressively as statement rises from 88% to 32% of viewport height;
        // scrolling back up reverses progress so words dim/disappear cleanly.
        const startY = vh * 0.88;
        const endY = vh * 0.32;
        const progress = Math.max(0, Math.min(1, (startY - rect.top) / Math.max(1, startY - endY)));
        const litCount = Math.round(progress * manifestoWords.length);

        manifestoWords.forEach((word, index) => {
          word.classList.toggle('is-lit', index < litCount);
        });

        manifestoTicking = false;
      };

      window.addEventListener(
        'scroll',
        () => {
          if (!manifestoTicking) {
            window.requestAnimationFrame(updateManifestoReveal);
            manifestoTicking = true;
          }
        },
        { passive: true }
      );
      updateManifestoReveal();
    }
  }

  /* =========================================================================
     9. INTERACTIVE FOLDER CARDS & BENTO MODULES MODAL (SECTION 06)
     ========================================================================= */
  const FOLDER_COLLECTIONS = {
    admin: {
      eyebrow: 'EXPLORE OUR MODULES',
      title: 'Everything Your School Needs, All in One Place.',
      desc: 'Admin Modules — Manage admissions, attendance, fees, academics, staff, and campus operations from one unified cloud platform.',
      modules: [
        {
          title: 'Attendance Management',
          desc: 'Automate student and staff attendance via biometric, RFID, or mobile roll call with instant parent alerts.',
          href: 'modules/attendance-management.html',
          span: 'bento-col-6',
          spotlight: true
        },
        {
          title: 'Homework Management',
          desc: 'Assign daily classwork, homework attachments, and study notes directly to students and parents.',
          href: 'modules/homework-management.html',
          span: 'bento-col-3'
        },
        {
          title: 'Exam Management',
          desc: 'Schedule examinations, enter subject marks effortlessly, and publish customizable report cards.',
          href: 'modules/exam-management.html',
          span: 'bento-col-3'
        },
        {
          title: 'Fee Collection',
          desc: 'Configure flexible fee structures, concessions, online payment gateways, instant receipts, and due tracking.',
          href: 'modules/fee-collection.html',
          span: 'bento-col-6',
          spotlight: true
        },
        {
          title: 'Notifications',
          desc: 'Broadcast urgent circulars, holiday alerts, fee reminders, and exam schedules in seconds.',
          href: 'modules/admin-notifications.html',
          span: 'bento-col-3'
        },
        {
          title: 'Staff Leave Request',
          desc: 'Digitize teaching and non-teaching staff leave applications with instant multi-level approval workflows.',
          href: 'modules/staff-leave-request.html',
          span: 'bento-col-3'
        },
        {
          title: 'Timetable Management',
          desc: 'Build conflict-free class schedules and manage daily teacher substitutions with ease.',
          href: 'modules/timetable-management.html',
          span: 'bento-col-3'
        },
        {
          title: 'Library Management',
          desc: 'Catalog books, manage barcode issue and return cycles, and track overdue library items.',
          href: 'modules/library-management.html',
          span: 'bento-col-3'
        },
        {
          title: 'Student Chronicle',
          desc: 'Maintain complete 360° student records, academic history, achievements, and behavior logs.',
          href: 'modules/student-chronicle.html',
          span: 'bento-col-3'
        },
        {
          title: 'Transport Management',
          desc: 'Organize bus routes, stop mappings, driver details, fleet compliance, and live GPS tracking.',
          href: 'modules/transport-management.html',
          span: 'bento-col-3'
        },
        {
          title: 'Inventory Management',
          desc: 'Track campus assets, lab equipment, uniforms, stationery stock, and vendor purchase orders.',
          href: 'modules/inventory-management.html',
          span: 'bento-col-4'
        },
        {
          title: 'Expense Management',
          desc: 'Record daily institutional vouchers, operational expenses, and category-wise budget tracking.',
          href: 'modules/expense-management.html',
          span: 'bento-col-4'
        },
        {
          title: 'Reports & Analytics',
          desc: 'Generate instant MIS reports across admissions, attendance, fee collections, and academic trends.',
          href: 'modules/reports-analytics.html',
          span: 'bento-col-4',
          spotlight: true
        }
      ]
    },
    parent: {
      eyebrow: 'EXPLORE OUR MODULES',
      title: 'Everything Your School Needs, All in One Place.',
      desc: 'Parent Modules — Keeping parents connected to attendance, homework, exam reports, fee payments, and live transport.',
      modules: [
        {
          title: 'Notifications',
          desc: 'Receive instant school circulars, holiday notices, attendance alerts, and important announcements.',
          href: 'modules/parent-notifications.html',
          span: 'bento-col-6',
          spotlight: true
        },
        {
          title: 'Homework',
          desc: 'View daily classwork, homework assignments, and downloadable study materials on the go.',
          href: 'modules/parent-homework.html',
          span: 'bento-col-6'
        },
        {
          title: 'Examwise Reports',
          desc: 'Access term-wise examination marks, grades, and downloadable digital report cards anytime.',
          href: 'modules/examwise-reports.html',
          span: 'bento-col-4'
        },
        {
          title: 'Class Test Reports',
          desc: 'Track periodic class test scores and subject-wise progress throughout the academic term.',
          href: 'modules/class-test-reports.html',
          span: 'bento-col-4'
        },
        {
          title: 'Attendance Reports',
          desc: 'Monitor daily check-in status, monthly attendance summaries, and leave history in real time.',
          href: 'modules/attendance-reports.html',
          span: 'bento-col-4'
        },
        {
          title: 'Online Fee Payment',
          desc: 'Pay school tuition and transport fees securely via UPI, card, or netbanking with instant PDF receipts.',
          href: 'modules/online-fee-payment.html',
          span: 'bento-col-6',
          spotlight: true
        },
        {
          title: 'Live Transport Tracking',
          desc: 'Track your child’s school bus route, live stop arrival ETAs, and boarding notifications.',
          href: 'modules/live-transport-tracking.html',
          span: 'bento-col-6'
        }
      ]
    }
  };

  const modulesModal = document.getElementById('modules-modal');
  const modulesModalClose = document.getElementById('modules-modal-close');
  const modulesModalEyebrow = document.getElementById('modules-modal-eyebrow');
  const modulesModalTitle = document.getElementById('modules-modal-title');
  const modulesModalDesc = document.getElementById('modules-modal-desc');
  const bentoModalGrid = document.getElementById('bento-modal-grid');
  const modulesModalBody = document.getElementById('modules-modal-body');
  let lastFolderTrigger = null;

  const renderBentoModules = (folderKey) => {
    const collection = FOLDER_COLLECTIONS[folderKey];
    if (!collection || !bentoModalGrid) return;

    if (modulesModalEyebrow) modulesModalEyebrow.textContent = collection.eyebrow;
    if (modulesModalTitle) modulesModalTitle.textContent = collection.title;
    if (modulesModalDesc) modulesModalDesc.textContent = collection.desc;

    bentoModalGrid.innerHTML = collection.modules
      .map(
        (mod) => `
          <a href="${mod.href}" class="bento-module-card ${mod.span} ${mod.spotlight ? 'is-spotlight' : ''}" style="text-decoration: none; cursor: pointer;">
            <div class="bento-card-content">
              <h3 class="bento-card-title">${mod.title}</h3>
              <div class="bento-card-reveal">
                <p class="bento-card-desc">${mod.desc}</p>
                <span class="bento-know-more">
                  <span>Know More &#8599;</span>
                </span>
              </div>
            </div>
          </a>
        `
      )
      .join('');

    bentoModalGrid.querySelectorAll('.bento-module-card').forEach((card) => {
      card.addEventListener('click', () => {
        closeModulesModal(false);
      });
    });
  };

  const openModulesModal = (folderKey, triggerEl) => {
    if (!modulesModal) return;
    lastFolderTrigger = triggerEl || document.activeElement;
    renderBentoModules(folderKey);
    if (modulesModalBody) modulesModalBody.scrollTop = 0;

    modulesModal.classList.add('is-open');
    modulesModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    window.setTimeout(() => {
      if (modulesModalClose) modulesModalClose.focus();
    }, 60);
  };

  const closeModulesModal = (restoreFocus = true) => {
    if (!modulesModal) return;
    modulesModal.classList.remove('is-open');
    modulesModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');

    if (restoreFocus && lastFolderTrigger && typeof lastFolderTrigger.focus === 'function') {
      lastFolderTrigger.focus();
    }
  };

  document.querySelectorAll('[data-open-folder]').forEach((folderBtn) => {
    folderBtn.addEventListener('click', () => {
      const folderKey = folderBtn.getAttribute('data-open-folder');
      if (folderKey) openModulesModal(folderKey, folderBtn);
    });
  });

  if (modulesModalClose) {
    modulesModalClose.addEventListener('click', () => closeModulesModal(true));
  }

  if (modulesModal) {
    modulesModal.addEventListener('click', (e) => {
      if (e.target === modulesModal) closeModulesModal(true);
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
      if (legalModal && legalModal.classList.contains('is-open')) {
        closeLegalModal();
      } else if (modulesModal && modulesModal.classList.contains('is-open')) {
        closeModulesModal(true);
      } else if (demoModal && demoModal.classList.contains('is-open')) {
        closeDemoModal();
      } else if (mobileDrawer && mobileDrawer.classList.contains('is-open')) {
        setMobileMenuState(false);
      }
    }

    // Focus Trap inside Open Legal Modal
    if (e.key === 'Tab' && legalModal && legalModal.classList.contains('is-open')) {
      const focusables = Array.from(
        legalModal.querySelectorAll('button, [href]')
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

    // Focus Trap inside Open Modules Modal
    if (e.key === 'Tab' && modulesModal && modulesModal.classList.contains('is-open')) {
      const focusables = Array.from(
        modulesModal.querySelectorAll('button, [href], [tabindex="0"]')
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

    // Focus Trap inside Open Demo Modal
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

  const getPhpEnquiryUrl = () =>
    (/\/modules\//i.test(window.location.pathname) ? '../' : '') + 'php/send-enquiry.php';

  if (demoForm) {
    demoForm.addEventListener('submit', async (e) => {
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

      if (demoError) demoError.hidden = true;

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

      const submitBtn = demoForm.querySelector('button[type="submit"]');
      const submitSpan = submitBtn?.querySelector('span');
      const originalText = submitSpan ? submitSpan.textContent : '';
      if (submitBtn) submitBtn.disabled = true;
      if (submitSpan) submitSpan.textContent = 'Sending...';

      try {
        const res = await fetch(getPhpEnquiryUrl(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            form_type: 'demo',
            name,
            role,
            school,
            phone,
            email,
            interest
          })
        });
        const result = await res.json().catch(() => null);
        if (res.ok && result && result.success) {
          const msgEl = document.getElementById('demo-success-message');
          if (msgEl && result.message) msgEl.textContent = result.message;
        }
      } catch (_) {
        // Fallback to mailto success view when running without PHP server
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitSpan && originalText) submitSpan.textContent = originalText;
      }

      demoForm.hidden = true;
      if (demoSuccess) {
        demoSuccess.hidden = false;
      }
    });
  }

  /* =========================================================================
     12. LEGAL DOCUMENTS MODAL (PRIVACY POLICY & TERMS OF SERVICE)
     ========================================================================= */
  const LEGAL_DOCUMENTS = {
    'Privacy Policy': {
      eyebrow: 'PRIVACY & DATA SECURITY',
      title: 'eduPulz Privacy Policy & Data Security',
      updated: 'Last Updated: December 2025',
      html: `
        <section class="legal-section">
          <h3>1. Introduction</h3>
          <p>Welcome to eduPulz. We respect your privacy and are committed to protecting your personal data. This privacy policy will inform you as to how we look after your personal data when you visit our website (regardless of where you visit it from) and tell you about your privacy rights and how the law protects you.</p>
        </section>
        <section class="legal-section">
          <h3>2. Data We Collect</h3>
          <p>We may collect, use, store and transfer different kinds of personal data about you which we have grouped together follows:</p>
          <ul>
            <li><strong>Identity Data</strong> includes first name, last name, username or similar identifier.</li>
            <li><strong>Contact Data</strong> includes billing address, delivery address, email address and telephone numbers.</li>
            <li><strong>Technical Data</strong> includes internet protocol (IP) address, your login data, browser type and version, time zone setting and location, browser plug-in types and versions, operating system and platform and other technology on the devices you use to access this website.</li>
          </ul>
        </section>
        <section class="legal-section">
          <h3>3. How We Use Your Data</h3>
          <p>We will only use your personal data when the law allows us to. Most commonly, we will use your personal data in the following circumstances:</p>
          <ul>
            <li>Where we need to perform the contract we are about to enter into or have entered into with you.</li>
            <li>Where it is necessary for our legitimate interests (or those of a third party) and your interests and fundamental rights do not override those interests.</li>
            <li>Where we need to comply with a legal or regulatory obligation.</li>
          </ul>
        </section>
        <section class="legal-section">
          <h3>4. Data Security</h3>
          <p>We have put in place appropriate security measures to prevent your personal data from being accidentally lost, used or accessed in an unauthorized way, altered or disclosed. In addition, we limit access to your personal data to those employees, agents, contractors and other third parties who have a business need to know.</p>
        </section>
        <section class="legal-section">
          <h3>5. Contact Us</h3>
          <p>If you have any questions about this privacy policy or our privacy practices, please contact us at <a href="mailto:support@edupulz.com">support@edupulz.com</a>.</p>
        </section>
      `
    },
    'Terms of Service': {
      eyebrow: 'TERMS & SOFTWARE AGREEMENT',
      title: 'eduPulz Terms of Service & Software Agreement',
      updated: 'Last Updated: December 2025',
      html: `
        <section class="legal-section">
          <h3>1. Acceptance of Terms</h3>
          <p>By accessing and using the eduPulz website and services, you accept and agree to be bound by the terms and provision of this agreement. In addition, when using these particular services, you shall be subject to any posted guidelines or rules applicable to such services.</p>
        </section>
        <section class="legal-section">
          <h3>2. Description of Service</h3>
          <p>eduPulz provides a school management system platform. You are responsible for obtaining access to the Service and that access may involve third party fees (such as Internet service provider or airtime charges). You are responsible for those fees. In addition, you must provide and be responsible for all equipment necessary to access the Service.</p>
        </section>
        <section class="legal-section">
          <h3>3. User Account</h3>
          <p>To access certain features of the website, you may be required to create an account. You are responsible for maintaining the confidentiality of your account and password and for restricting access to your computer, and you agree to accept responsibility for all activities that occur under your account or password.</p>
        </section>
        <section class="legal-section">
          <h3>4. Intellectual Property</h3>
          <p>The Service and its original content, features and functionality are and will remain the exclusive property of eduPulz and its licensors. The Service is protected by copyright, trademark, and other laws of both the India and foreign countries.</p>
        </section>
        <section class="legal-section">
          <h3>5. Termination</h3>
          <p>We may terminate or suspend access to our Service immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms. All provisions of the Terms which by their nature should survive termination shall survive termination, including, without limitation, ownership provisions, warranty disclaimers, indemnity and limitations of liability.</p>
        </section>
        <section class="legal-section">
          <h3>6. Changes to Terms</h3>
          <p>We reserve the right, at our sole discretion, to modify or replace these Terms at any time. If a revision is material we will try to provide at least 30 days notice prior to any new terms taking effect. What constitutes a material change will be determined at our sole discretion.</p>
        </section>
      `
    }
  };

  const legalModal = document.getElementById('legal-modal');
  const legalModalClose = document.getElementById('legal-modal-close');
  const legalModalEyebrow = document.getElementById('legal-modal-eyebrow');
  const legalModalTitle = document.getElementById('legal-modal-title');
  const legalModalUpdated = document.getElementById('legal-modal-updated');
  const legalModalBody = document.getElementById('legal-modal-body');
  let lastLegalTrigger = null;

  const openLegalModal = (docType, triggerEl) => {
    const doc = LEGAL_DOCUMENTS[docType];
    if (!legalModal || !doc) return;
    lastLegalTrigger = triggerEl || document.activeElement;

    if (legalModalEyebrow) legalModalEyebrow.textContent = doc.eyebrow;
    if (legalModalTitle) legalModalTitle.textContent = doc.title;
    if (legalModalUpdated) legalModalUpdated.textContent = doc.updated;
    if (legalModalBody) {
      legalModalBody.innerHTML = doc.html;
      legalModalBody.scrollTop = 0;
    }

    legalModal.classList.add('is-open');
    legalModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    window.setTimeout(() => {
      if (legalModalClose) legalModalClose.focus();
    }, 60);
  };

  const closeLegalModal = () => {
    if (!legalModal) return;
    legalModal.classList.remove('is-open');
    legalModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');

    if (lastLegalTrigger && typeof lastLegalTrigger.focus === 'function') {
      lastLegalTrigger.focus();
    }
  };

  if (legalModalClose) {
    legalModalClose.addEventListener('click', closeLegalModal);
  }

  if (legalModal) {
    legalModal.addEventListener('click', (e) => {
      if (e.target === legalModal) closeLegalModal();
    });
  }

  document.querySelectorAll('[data-legal-link]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const docType = link.getAttribute('data-legal-link');
      if (docType) openLegalModal(docType, link);
    });
  });

  /* =========================================================================
     9. MODULES FULL-WIDTH MEGA-MENU DROPDOWN & MOBILE SUBMENU
     ========================================================================= */
  const inModulesDir = /\/modules\//i.test(window.location.pathname);
  const modPrefix = inModulesDir ? '' : 'modules/';
  const rootPrefix = inModulesDir ? '../' : '';

  const adminAppModules = [
    { label: 'Attendance Management', slug: 'attendance-management.html' },
    { label: 'Homework Management', slug: 'homework-management.html' },
    { label: 'Exam Management', slug: 'exam-management.html' },
    { label: 'Fee Collection', slug: 'fee-collection.html' },
    { label: 'Notifications', slug: 'admin-notifications.html' },
    { label: 'Staff Leave Request', slug: 'staff-leave-request.html' },
    { label: 'Timetable Management', slug: 'timetable-management.html' },
    { label: 'Library Management', slug: 'library-management.html' },
    { label: 'Student Chronicle', slug: 'student-chronicle.html' },
    { label: 'Transport Management', slug: 'transport-management.html' },
    { label: 'Inventory Management', slug: 'inventory-management.html' },
    { label: 'Expense Management', slug: 'expense-management.html' },
    { label: 'Reports & Analytics', slug: 'reports-analytics.html' }
  ];

  const parentAppModules = [
    { label: 'Notifications', slug: 'parent-notifications.html' },
    { label: 'Homework', slug: 'parent-homework.html' },
    { label: 'Examwise Reports', slug: 'examwise-reports.html' },
    { label: 'Class Test Reports', slug: 'class-test-reports.html' },
    { label: 'Attendance Reports', slug: 'attendance-reports.html' },
    { label: 'Online Fee Payment', slug: 'online-fee-payment.html' },
    { label: 'Live Transport Tracking', slug: 'live-transport-tracking.html' }
  ];

  const renderLinks = (items) =>
    items
      .map((m) => `<li><a href="${modPrefix}${m.slug}" class="nav-mega-link">${m.label}</a></li>`)
      .join('');

  const modulesNavLink = document.querySelector('.primary-nav .nav-link[href*="#modules"]');
  if (modulesNavLink && modulesNavLink.parentElement) {
    const li = modulesNavLink.parentElement;
    li.classList.add('nav-item-has-mega');
    modulesNavLink.setAttribute('aria-haspopup', 'true');
    modulesNavLink.setAttribute('aria-expanded', 'false');

    const adminCol1 = adminAppModules.slice(0, 7);
    const adminCol2 = adminAppModules.slice(7);

    const dropdown = document.createElement('div');
    dropdown.className = 'nav-mega-dropdown';
    dropdown.setAttribute('role', 'region');
    dropdown.setAttribute('aria-label', 'eduPulz Modules Menu');
    dropdown.innerHTML =
      '<div class="container nav-mega-inner">' +
        '<div class="nav-mega-group nav-mega-group--admin">' +
          '<h3 class="nav-mega-heading">Admin App Modules</h3>' +
          '<div class="nav-mega-cols">' +
            `<ul class="nav-mega-list">${renderLinks(adminCol1)}</ul>` +
            `<ul class="nav-mega-list">${renderLinks(adminCol2)}</ul>` +
          '</div>' +
        '</div>' +
        '<div class="nav-mega-group nav-mega-group--parent">' +
          '<h3 class="nav-mega-heading nav-mega-heading--parent">Parent App Modules</h3>' +
          `<ul class="nav-mega-list">${renderLinks(parentAppModules)}</ul>` +
        '</div>' +
      '</div>';

    li.appendChild(dropdown);

    modulesNavLink.addEventListener('click', (e) => {
      e.preventDefault();
      const isOpen = li.classList.toggle('is-open');
      modulesNavLink.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    document.addEventListener('click', (e) => {
      if (!li.contains(e.target)) {
        li.classList.remove('is-open');
        modulesNavLink.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        li.classList.remove('is-open');
        modulesNavLink.setAttribute('aria-expanded', 'false');
      }
    });
  }

  const mobileModulesLink = document.querySelector('.mobile-nav-list a[href*="#modules"]');
  if (mobileModulesLink && mobileModulesLink.parentElement) {
    const mLi = mobileModulesLink.parentElement;
    const renderMobileLinks = (items) =>
      items.map((m) => `<li><a href="${modPrefix}${m.slug}">${m.label}</a></li>`).join('');

    mLi.innerHTML =
      '<details class="mobile-nav-details">' +
        '<summary class="mobile-nav-link">' +
          '<span>Modules</span>' +
          '<svg class="nav-chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
            '<path d="M4 6L8 10L12 6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
          '</svg>' +
        '</summary>' +
        '<div class="mobile-nav-subgroups">' +
          '<div>' +
            '<span class="mobile-nav-subhead">Admin App Modules</span>' +
            `<ul class="mobile-nav-sublist">${renderMobileLinks(adminAppModules)}</ul>` +
          '</div>' +
          '<div>' +
            '<span class="mobile-nav-subhead">Parent App Modules</span>' +
            `<ul class="mobile-nav-sublist">${renderMobileLinks(parentAppModules)}</ul>` +
          '</div>' +
        '</div>' +
      '</details>';
  }

  /* =========================================================================
     10. INTERACTIVE CONTACT POPUP MODAL (ALL PAGES)
     ========================================================================= */
  const contactModal = document.createElement('div');
  contactModal.className = 'demo-modal-backdrop';
  contactModal.id = 'contact-modal';
  contactModal.setAttribute('role', 'dialog');
  contactModal.setAttribute('aria-modal', 'true');
  contactModal.setAttribute('aria-labelledby', 'contact-modal-heading');
  contactModal.setAttribute('aria-hidden', 'true');
  contactModal.innerHTML =
    '<div class="demo-modal-card contact-modal-card">' +
      '<button type="button" class="demo-modal-close" id="contact-modal-close" aria-label="Close contact dialog">' +
        '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
          '<path d="M5 5L15 15M15 5L5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
        '</svg>' +
      '</button>' +
      '<div class="contact-modal-grid">' +
        '<div class="contact-modal-form-pane">' +
          '<h3 class="contact-modal-form-title">Send Us a Message</h3>' +
          '<form id="contact-popup-form" class="demo-form" novalidate>' +
            '<div class="form-row-2">' +
              '<div class="floating-field">' +
                '<input type="text" id="cp-name" name="name" placeholder=" " required>' +
                '<label for="cp-name">Name <span>*</span></label>' +
              '</div>' +
              '<div class="floating-field">' +
                '<input type="tel" id="cp-phone" name="phone" placeholder=" " required>' +
                '<label for="cp-phone">Phone / WhatsApp <span>*</span></label>' +
              '</div>' +
            '</div>' +
            '<div class="form-row-2">' +
              '<div class="floating-field">' +
                '<input type="email" id="cp-email" name="email" placeholder=" " required>' +
                '<label for="cp-email">Email <span>*</span></label>' +
              '</div>' +
              '<div class="floating-field">' +
                '<select id="cp-role" name="role" required>' +
                  '<option value="Principal / Director">Principal / Director</option>' +
                  '<option value="School Administrator">School Administrator</option>' +
                  '<option value="Correspondent / Trustee">Correspondent / Trustee</option>' +
                  '<option value="IT Coordinator">IT Coordinator</option>' +
                  '<option value="Parent / Teacher">Parent / Teacher</option>' +
                '</select>' +
                '<label for="cp-role">Role <span>*</span></label>' +
              '</div>' +
            '</div>' +
            '<div class="form-row-2">' +
              '<div class="floating-field">' +
                '<input type="text" id="cp-school" name="school" placeholder=" " required>' +
                '<label for="cp-school">School Name <span>*</span></label>' +
              '</div>' +
              '<div class="floating-field">' +
                '<input type="text" id="cp-location" name="location" placeholder=" " required>' +
                '<label for="cp-location">School District and State <span>*</span></label>' +
              '</div>' +
            '</div>' +
            '<div class="floating-field">' +
              '<textarea id="cp-message" name="message" placeholder=" "></textarea>' +
              '<label for="cp-message">Send a Message</label>' +
            '</div>' +
            '<p class="form-error-msg" id="contact-form-error" hidden></p>' +
            '<button type="submit" class="btn btn-accent btn-lg btn-full">' +
              '<span>Send a Message</span>' +
              '<svg class="btn-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
                '<path d="M4.5 10H15.5M15.5 10L10.75 5.25M15.5 10L10.75 14.75" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>' +
              '</svg>' +
            '</button>' +
          '</form>' +
          '<div class="demo-success-state" id="contact-success-state" hidden>' +
            '<div class="success-check-circle" aria-hidden="true">' +
              '<svg viewBox="0 0 28 28" fill="none"><path d="M7.5 14.5L12 19L20.5 9.5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
            '</div>' +
            '<h3>Message Ready</h3>' +
            '<p id="contact-success-message">Thank you for reaching out! Send your inquiry directly via email or call our support team below.</p>' +
            '<div class="success-actions">' +
              '<a href="mailto:support@edupulz.com" id="contact-mailto-btn" class="btn btn-primary btn-lg">Send via Email</a>' +
              '<a href="tel:+919840962424" class="btn btn-secondary btn-lg">Call +91 98409 62424</a>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="contact-modal-info-pane">' +
          '<div class="eyebrow">GET IN TOUCH</div>' +
          '<h2 id="contact-modal-heading">Connect with the eduPulz Team</h2>' +
          '<p class="contact-modal-lead">Have questions about eduPulz School ERP, onboarding, or custom school workflows? Reach out to our offices anytime.</p>' +
          '<div class="contact-info-list">' +
            '<div class="contact-info-item">' +
              '<span class="contact-info-label">Corporate Office</span>' +
              '<span class="contact-info-text">No. 60, First Floor, 6th Street,<br>Kumarasamy Nagar, Sholinganallur,<br>Chennai – 600119, Tamil Nadu, India</span>' +
            '</div>' +
            '<div class="contact-info-row">' +
              '<div class="contact-info-item">' +
                '<span class="contact-info-label">Branch Office</span>' +
                '<span class="contact-info-text">2/2, Thenmandal Block,<br>Mahalingapuram, Pollachi-642 002</span>' +
              '</div>' +
              '<div class="contact-info-item">' +
                '<span class="contact-info-label">Development Center</span>' +
                '<span class="contact-info-text">3/190, Vaipadi Road, Vijayamangalam,<br>Erode - 638 056</span>' +
              '</div>' +
            '</div>' +
            '<div class="contact-info-row">' +
              '<div class="contact-info-item">' +
                '<span class="contact-info-label">Phone</span>' +
                '<span class="contact-info-text"><a href="tel:+919840962424">+91 98409 62424</a> / <a href="tel:+919047562424">90475 62424</a></span>' +
              '</div>' +
              '<div class="contact-info-item">' +
                '<span class="contact-info-label">Email</span>' +
                '<a href="mailto:support@edupulz.com">support@edupulz.com</a>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';

  document.body.appendChild(contactModal);

  const contactCloseBtn = document.getElementById('contact-modal-close');
  const contactForm = document.getElementById('contact-popup-form');
  const contactError = document.getElementById('contact-form-error');
  const contactSuccess = document.getElementById('contact-success-state');
  const contactMailto = document.getElementById('contact-mailto-btn');

  const openContactModal = () => {
    if (contactForm) {
      contactForm.hidden = false;
      contactForm.reset();
    }
    if (contactSuccess) contactSuccess.hidden = true;
    if (contactError) {
      contactError.hidden = true;
      contactError.textContent = '';
    }
    contactModal.classList.add('is-open');
    contactModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    window.setTimeout(() => {
      const nameInput = document.getElementById('cp-name');
      if (nameInput) nameInput.focus();
    }, 60);
  };

  const closeContactModal = () => {
    contactModal.classList.remove('is-open');
    contactModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  };

  if (contactCloseBtn) contactCloseBtn.addEventListener('click', closeContactModal);
  contactModal.addEventListener('click', (e) => {
    if (e.target === contactModal) closeContactModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && contactModal.classList.contains('is-open')) {
      closeContactModal();
    }
  });

  document.querySelectorAll('a[href="#contact"], [data-open-contact]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      openContactModal();
    });
  });

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('cp-name').value.trim();
      const phone = document.getElementById('cp-phone').value.trim();
      const email = document.getElementById('cp-email').value.trim();
      const role = document.getElementById('cp-role').value;
      const school = document.getElementById('cp-school').value.trim();
      const location = document.getElementById('cp-location').value.trim();
      const message = document.getElementById('cp-message').value.trim();

      if (!name || !phone || !email || !school || !location) {
        contactError.textContent = 'Please fill in all required fields before sending your message.';
        contactError.hidden = false;
        return;
      }

      const subject = encodeURIComponent(`eduPulz Inquiry from ${school}`);
      const body = encodeURIComponent(
        `Name: ${name}\nPhone / WhatsApp: ${phone}\nEmail: ${email}\nRole: ${role}\nSchool Name: ${school}\nDistrict & State: ${location}` +
          (message ? `\n\nMessage:\n${message}` : '')
      );
      if (contactMailto) {
        contactMailto.setAttribute('href', `mailto:support@edupulz.com?subject=${subject}&body=${body}`);
      }
      contactError.hidden = true;

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const submitSpan = submitBtn?.querySelector('span');
      const originalText = submitSpan ? submitSpan.textContent : '';
      if (submitBtn) submitBtn.disabled = true;
      if (submitSpan) submitSpan.textContent = 'Sending...';

      try {
        const res = await fetch(getPhpEnquiryUrl(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            form_type: 'contact',
            name,
            phone,
            email,
            role,
            school,
            location,
            message
          })
        });
        const result = await res.json().catch(() => null);
        if (res.ok && result && result.success) {
          const msgEl = document.getElementById('contact-success-message');
          if (msgEl && result.message) msgEl.textContent = result.message;
        }
      } catch (_) {
        // Fallback to mailto success view when running without PHP server
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitSpan && originalText) submitSpan.textContent = originalText;
      }

      contactForm.hidden = true;
      contactSuccess.hidden = false;
    });
  }

  /* =========================================================================
     11. WATCH 2-MIN TOUR VIDEO POPUP MODAL
     ========================================================================= */
  const videoTriggers = document.querySelectorAll('[data-open-video]');
  if (videoTriggers.length) {
    const videoModal = document.createElement('div');
    videoModal.className = 'demo-modal-backdrop';
    videoModal.id = 'video-modal';
    videoModal.setAttribute('role', 'dialog');
    videoModal.setAttribute('aria-modal', 'true');
    videoModal.setAttribute('aria-label', 'eduPulz Platform Overview Video');
    videoModal.setAttribute('aria-hidden', 'true');
    videoModal.innerHTML =
      '<div class="video-modal-card">' +
        '<button type="button" class="video-modal-close" id="video-modal-close" aria-label="Close video player">' +
          '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
            '<path d="M5 5L15 15M15 5L5 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
          '</svg>' +
        '</button>' +
        '<div class="video-modal-frame-wrap">' +
          '<iframe id="video-modal-iframe" title="eduPulz Platform Overview" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>' +
        '</div>' +
        '<div class="video-modal-footer">' +
          '<span class="video-modal-caption">eduPulz Platform Overview</span>' +
          '<a id="video-modal-yt-link" href="https://www.youtube.com/watch?v=yaLthW5fsjU" target="_blank" rel="noopener noreferrer" class="video-yt-btn">' +
            '<span>Watch on YouTube</span>' +
            '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
              '<path d="M6.5 3.5H3.8C3.1 3.5 2.5 4.1 2.5 4.8V12.2C2.5 12.9 3.1 13.5 3.8 13.5H11.2C11.9 13.5 12.5 12.9 12.5 12.2V9.5M9.5 2.5H13.5V6.5M13.5 2.5L7.5 8.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
            '</svg>' +
          '</a>' +
        '</div>' +
      '</div>';

    document.body.appendChild(videoModal);

    const videoIframe = document.getElementById('video-modal-iframe');
    const videoCloseBtn = document.getElementById('video-modal-close');
    const videoYtLink = document.getElementById('video-modal-yt-link');

    const openVideoModal = (videoId) => {
      if (videoIframe) {
        videoIframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
      }
      if (videoYtLink) {
        videoYtLink.href = `https://www.youtube.com/watch?v=${videoId}`;
      }
      videoModal.classList.add('is-open');
      videoModal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
    };

    const closeVideoModal = () => {
      videoModal.classList.remove('is-open');
      videoModal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      if (videoIframe) videoIframe.src = '';
    };

    videoTriggers.forEach((btn) => {
      btn.addEventListener('click', () => {
        const vid = btn.getAttribute('data-open-video') || 'yaLthW5fsjU';
        openVideoModal(vid);
      });
    });

    if (videoCloseBtn) videoCloseBtn.addEventListener('click', closeVideoModal);
    videoModal.addEventListener('click', (e) => {
      if (e.target === videoModal) closeVideoModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && videoModal.classList.contains('is-open')) {
        closeVideoModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     17. THE EDUPULZ ADVANTAGE – INTERACTIVE CARD DECK
     ------------------------------------------------------------------------ */
  const deckCards = Array.from(document.querySelectorAll('#adv-deck .adv-deck-card'));
  if (deckCards.length) {
    let activeIdx = 0;
    const total = deckCards.length;

    const renderDeck = () => {
      deckCards.forEach((card, idx) => {
        const pos = (idx - activeIdx + total) % total;
        card.setAttribute('data-deck-pos', String(pos));
      });
    };

    deckCards.forEach((card, idx) => {
      const nextBtn = card.querySelector('[data-deck-next]');
      if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          activeIdx = (activeIdx + 1) % total;
          renderDeck();
        });
      }
      card.addEventListener('click', () => {
        if (idx !== activeIdx) {
          activeIdx = idx;
          renderDeck();
        }
      });
    });
  }
})();
