// TouchDesk Website Interactive & i18n Engine
(() => {
  const dict = window.TOUCHDESK_I18N || {};
  let currentLang = 'it';
  let currentMode = 'extend';
  let currentBilling = 'yearly';

  // 1. Dynamic Year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // 2. Sticky Nav Scroll State
  const nav = document.getElementById('mainNav');
  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 3. Mobile Drawer
  const menuBtn = document.getElementById('menuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (menuBtn && mobileDrawer) {
    menuBtn.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 4. Stage Elements
  const stageEls = {
    route: document.getElementById('stageRoute'),
    specs: document.getElementById('stageSpecs'),
    macStatus: document.getElementById('macStatusLabel'),
    macWinTitle: document.getElementById('macWinTitle'),
    macSideTitle: document.getElementById('macSideTitle'),
    macSideDesc: document.getElementById('macSideDesc'),
    deviceBadge: document.getElementById('deviceBadge'),
    deviceTitle: document.getElementById('deviceTitle'),
    deviceDesc: document.getElementById('deviceDesc'),
    deviceHighlightTitle: document.getElementById('deviceHighlightTitle'),
    deviceHighlightDesc: document.getElementById('deviceHighlightDesc'),
    captionTitle: document.getElementById('stageCaptionTitle'),
    captionDesc: document.getElementById('stageCaptionDesc')
  };

  function renderStageMode(modeKey) {
    currentMode = modeKey;
    const t = dict[currentLang];
    const data = t && t.modes && t.modes[modeKey];
    if (!data) return;

    Object.keys(stageEls).forEach((key) => {
      if (stageEls[key] && data[key]) {
        stageEls[key].textContent = data[key];
      }
    });
  }

  // 5. Billing Render
  const proPrice = document.getElementById('proPrice');
  const proPeriod = document.getElementById('proPeriod');
  const proNote = document.getElementById('proNote');

  function renderBilling(billingKey) {
    currentBilling = billingKey;
    const t = dict[currentLang];
    const b = t && t.billing && t.billing[billingKey];
    if (!b) return;
    if (proPrice) proPrice.textContent = b.price;
    if (proPeriod) proPeriod.textContent = b.period;
    if (proNote) proNote.textContent = b.note;
  }

  // 6. Apply Language Across DOM
  function applyLanguage(lang) {
    if (!dict[lang]) lang = 'it';
    currentLang = lang;
    document.documentElement.lang = lang;
    try { localStorage.setItem('touchdesk_lang', lang); } catch (_) {}

    const t = dict[lang];

    // Update page <title> and meta description based on body data-page
    const pageType = document.body.getAttribute('data-page') || 'home';
    if (pageType === 'home') {
      document.title = t.pageTitleHome;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', t.pageDescHome);
    } else if (pageType === 'privacy') {
      document.title = t.pageTitlePrivacy;
    } else if (pageType === 'support') {
      document.title = t.pageTitleSupport;
    }

    // Update all [data-i18n] nodes
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key && typeof t[key] === 'string') {
        el.textContent = t[key];
      }
    });

    // Update switcher buttons
    document.querySelectorAll('.lang-switch__btn').forEach((btn) => {
      const isMatch = btn.getAttribute('data-lang') === lang;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });

    // Refresh dynamic stage & billing text
    renderStageMode(currentMode);
    renderBilling(currentBilling);
  }

  // Bind Language Switchers
  document.querySelectorAll('.lang-switch__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyLanguage(btn.getAttribute('data-lang'));
    });
  });

  // Bind Stage Tabs
  document.querySelectorAll('.stage-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const modeKey = tab.getAttribute('data-mode');
      document.querySelectorAll('.stage-tab').forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      renderStageMode(modeKey);
    });
  });

  // Bind Billing Toggle
  document.querySelectorAll('.billing-toggle__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const billing = btn.getAttribute('data-billing');
      document.querySelectorAll('.billing-toggle__btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderBilling(billing);
    });
  });

  // 7. Interactive Text Scale Demo inside Bento Card
  const scalePreview = document.getElementById('scalePreviewText');
  document.querySelectorAll('.scale-demo__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const scale = btn.getAttribute('data-scale');
      document.querySelectorAll('.scale-demo__btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      if (scalePreview && scale) {
        scalePreview.setAttribute('data-scale', scale);
      }
    });
  });

  // 8. Subtle Cursor Glow on Bento Cards
  document.querySelectorAll('.bento-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  // 9. Gentle 3D Perspective Tilt on Hero Stage (desktop only, respects reduced-motion)
  const stageEl = document.getElementById('heroStage');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (stageEl && !prefersReduced) {
    stageEl.addEventListener('mousemove', (e) => {
      const rect = stageEl.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      stageEl.style.transform = `rotateX(${(-y * 2.4).toFixed(2)}deg) rotateY(${(x * 2.8).toFixed(2)}deg)`;
    });
    stageEl.addEventListener('mouseleave', () => {
      stageEl.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
  }

  // 10. Scroll Reveal Observer
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // 11. Initialize Language (saved preference -> default IT)
  let savedLang = null;
  try { savedLang = localStorage.getItem('touchdesk_lang'); } catch (_) {}
  applyLanguage(savedLang === 'en' ? 'en' : 'it');
})();
