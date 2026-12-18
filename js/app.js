/**
 * DYUTI 2027 Conference Client-Side Application Logic
 * RCSS - Rajagiri College of Social Sciences
 */

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
window.escapeHtml = escapeHtml;

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMobileMenu();
  initSubThemesSearch();
  initRajagiriSlider();
  initOurTeamFilters();
  initGalleryLightbox();
  initRegistrationForm();
  initRegistrationStatusTracker();
  initContactForm();
  initSmoothPageNavigation();
  initAwardPopup();
  initSmartEmailLinks();
});

/* ── 1. NAVBAR SCROLL & FLOATING CONTROLLER ── */
function initNavbar() {
  const headerContainer = document.querySelector('header .navbar-container');
  const marqueeBar = document.getElementById('attached-marquee-bar');
  if (!headerContainer) return;

  function updateNavbarScroll() {
    const isScrolled = window.scrollY > 20;
    if (isScrolled) {
      headerContainer.classList.add('shadow-[0_16px_45px_rgba(10,37,64,0.65)]', 'border-blue-300/40');
      if (marqueeBar) {
        marqueeBar.classList.add('max-h-0', 'opacity-0', '-translate-y-3', 'pointer-events-none');
        marqueeBar.classList.remove('max-h-14', 'opacity-100', 'translate-y-0');
      }
    } else {
      headerContainer.classList.remove('shadow-[0_16px_45px_rgba(10,37,64,0.65)]', 'border-blue-300/40');
      if (marqueeBar) {
        marqueeBar.classList.remove('max-h-0', 'opacity-0', '-translate-y-3', 'pointer-events-none');
        marqueeBar.classList.add('max-h-14', 'opacity-100', 'translate-y-0');
      }
    }
  }

  function syncNavbarFit() {
    const nav = headerContainer.querySelector('nav[aria-label="Main Navigation"]');
    const navUl = nav ? nav.querySelector('ul') : null;
    const cta = headerContainer.querySelector('a[href="contact.html"]');
    if (!nav || !navUl) return;

    headerContainer.classList.remove('navbar-compact', 'navbar-collapsed');

    // Only measure inline nav fit when CSS displays the desktop nav
    if (window.getComputedStyle(nav).display === 'none') return;

    const hasOverflow = () => {
      const barRect = headerContainer.getBoundingClientRect();
      const navRect = nav.getBoundingClientRect();
      const ulRect = navUl.getBoundingClientRect();
      const ctaRect = cta ? cta.getBoundingClientRect() : null;
      return (
        headerContainer.scrollWidth > headerContainer.clientWidth + 1 ||
        ulRect.width > navRect.width + 1 ||
        ulRect.right > navRect.right + 1 ||
        (ctaRect && (ctaRect.right > barRect.right - 6 || ctaRect.right > window.innerWidth - 2))
      );
    };

    if (hasOverflow()) {
      headerContainer.classList.add('navbar-compact');
      if (hasOverflow()) {
        headerContainer.classList.remove('navbar-compact');
        headerContainer.classList.add('navbar-collapsed');
      }
    }
  }

  window.addEventListener('scroll', updateNavbarScroll, { passive: true });
  updateNavbarScroll();

  syncNavbarFit();
  if (typeof ResizeObserver !== 'undefined') {
    let fitRaf = 0;
    const ro = new ResizeObserver(() => {
      if (fitRaf) cancelAnimationFrame(fitRaf);
      fitRaf = requestAnimationFrame(syncNavbarFit);
    });
    ro.observe(headerContainer);
  } else {
    window.addEventListener('resize', syncNavbarFit, { passive: true });
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncNavbarFit).catch(() => {});
  }
}

/* ── 2. MOBILE MENU MODAL ── */
function initMobileMenu() {
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const overlay = document.getElementById('mobile-drawer-overlay');
  const closeBtn = document.getElementById('mobile-drawer-close');

  if (!toggleBtn || !drawer || !overlay) return;

  const openDrawer = () => {
    drawer.classList.add('open');
    drawer.classList.remove('opacity-0', 'pointer-events-none', 'scale-95', 'translate-x-full');
    drawer.classList.add('opacity-100', 'pointer-events-auto', 'scale-100');
    overlay.classList.add('open');
    overlay.classList.remove('opacity-0', 'pointer-events-none');
    overlay.classList.add('opacity-100', 'pointer-events-auto');
    toggleBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  const closeDrawer = () => {
    drawer.classList.remove('open', 'opacity-100', 'pointer-events-auto', 'scale-100');
    drawer.classList.add('opacity-0', 'pointer-events-none', 'scale-95');
    overlay.classList.remove('open', 'opacity-100', 'pointer-events-auto');
    overlay.classList.add('opacity-0', 'pointer-events-none');
    toggleBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  toggleBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  overlay.addEventListener('click', closeDrawer);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });
}

/* ── 3. SUB-THEMES SEARCH (HOME & CFP PAGES) ── */
function initSubThemesSearch() {
  const searchInput = document.getElementById('theme-search-input');
  const themeCards = document.querySelectorAll('.subtheme-card');

  if (!searchInput || !themeCards.length) return;

  searchInput.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase().trim();
    themeCards.forEach(card => {
      const title = card.getAttribute('data-title')?.toLowerCase() || '';
      const topics = card.getAttribute('data-topics')?.toLowerCase() || '';
      if (!term || title.includes(term) || topics.includes(term)) {
        card.style.display = '';
      } else {
        card.style.display = 'none';
      }
    });
  });
}

/* ── 4. RAJAGIRI SOCIAL WORK SLIDER (RAJAGIRI PAGE) ── */
let rajagiriSlideTimer = null;

function initRajagiriSlider() {
  const slides = document.querySelectorAll('.rajagiri-slide-card');
  const dots = document.querySelectorAll('.rajagiri-slide-dot');
  const prevBtn = document.querySelector('.rajagiri-slide-prev');
  const nextBtn = document.querySelector('.rajagiri-slide-next');
  if (!slides.length) return;

  if (rajagiriSlideTimer) {
    clearInterval(rajagiriSlideTimer);
    rajagiriSlideTimer = null;
  }

  let currentSlide = 0;

  function showSlide(index) {
    currentSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      if (i === currentSlide) {
        slide.classList.remove('hidden');
        slide.classList.add('block');
      } else {
        slide.classList.add('hidden');
        slide.classList.remove('block');
      }
    });

    dots.forEach((dot, i) => {
      if (i === currentSlide) {
        dot.classList.add('bg-amber-400', 'w-8');
        dot.classList.remove('bg-white/40', 'w-2.5');
      } else {
        dot.classList.remove('bg-amber-400', 'w-8');
        dot.classList.add('bg-white/40', 'w-2.5');
      }
    });
  }

  function prevSlide() {
    showSlide(currentSlide - 1);
  }

  function nextSlide() {
    showSlide(currentSlide + 1);
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (rajagiriSlideTimer) clearInterval(rajagiriSlideTimer);
      prevSlide();
      rajagiriSlideTimer = setInterval(nextSlide, 4500);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (rajagiriSlideTimer) clearInterval(rajagiriSlideTimer);
      nextSlide();
      rajagiriSlideTimer = setInterval(nextSlide, 4500);
    });
  }

  dots.forEach((dot, idx) => {
    dot.addEventListener('click', () => {
      if (rajagiriSlideTimer) clearInterval(rajagiriSlideTimer);
      showSlide(idx);
      rajagiriSlideTimer = setInterval(nextSlide, 4500);
    });
  });

  showSlide(0);
  rajagiriSlideTimer = setInterval(nextSlide, 4500);
}

/* ── 5. OUR TEAM SEARCH & CATEGORY TABS ── */
function initOurTeamFilters() {
  const categoryTabs = document.querySelectorAll('.team-category-tab');
  const searchInput = document.getElementById('team-search-input');
  const teamCards = document.querySelectorAll('.team-member-card');
  const sectionContainers = document.querySelectorAll('.team-section-container');

  if (!teamCards.length) return;

  function applyFilters() {
    const activeTab = document.querySelector('.team-category-tab.active')?.getAttribute('data-category') || 'all';
    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

    teamCards.forEach(card => {
      const category = card.getAttribute('data-category') || '';
      const name = card.getAttribute('data-name')?.toLowerCase() || '';
      const designation = card.getAttribute('data-designation')?.toLowerCase() || '';

      const matchCategory = activeTab === 'all' || category === activeTab;
      const matchSearch = !query || name.includes(query) || designation.includes(query);

      if (matchCategory && matchSearch) {
        card.style.display = '';
      } else {
        card.style.display = 'none';
      }
    });

    // Toggle entire section visibility if all its cards are hidden
    sectionContainers.forEach(sec => {
      const visibleChildren = sec.querySelectorAll('.team-member-card:not([style*="display: none"])');
      const secCategory = sec.getAttribute('data-category') || '';
      if ((activeTab === 'all' || secCategory === activeTab) && visibleChildren.length > 0) {
        sec.style.display = '';
      } else {
        sec.style.display = 'none';
      }
    });
  }

  categoryTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      categoryTabs.forEach(t => {
        t.classList.remove('active', 'bg-[#071A33]', 'text-white', 'font-black');
        t.classList.add('bg-white', 'text-slate-800', 'font-bold');
      });
      tab.classList.add('active', 'bg-[#071A33]', 'text-white', 'font-black');
      tab.classList.remove('bg-white', 'text-slate-800', 'font-bold');
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', applyFilters);
  }

  // Copy email functionality
  document.querySelectorAll('.copy-email-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const email = btn.getAttribute('data-email');
      if (email) {
        navigator.clipboard.writeText(email).then(() => {
          const originalText = btn.innerHTML;
          btn.innerHTML = '<span>Copied!</span>';
          setTimeout(() => { btn.innerHTML = originalText; }, 2000);
        });
      }
    });
  });
}

/* ── 6. GALLERY FILTERS & LIGHTBOX ── */
function initGalleryLightbox() {
  const filterTabs = document.querySelectorAll('.gallery-tab-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  let lightbox = document.getElementById('gallery-lightbox');
  if (lightbox && lightbox.parentElement !== document.body) {
    document.querySelectorAll('body > #gallery-lightbox').forEach(el => {
      if (el !== lightbox) el.remove();
    });
    document.body.appendChild(lightbox);
  }
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');

  let activeIndex = 0;
  let currentVisibleList = [];

  function updateVisibleList() {
    currentVisibleList = Array.from(galleryItems).filter(item => item.style.display !== 'none');
  }

  const allBadge = document.querySelector('.gallery-tab-btn[data-year="all"] .font-mono');
  if (allBadge && galleryItems.length) {
    allBadge.textContent = galleryItems.length;
  }

  filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      filterTabs.forEach(t => {
        t.classList.remove('active', 'bg-[#071A33]', 'text-white', 'font-black');
        t.classList.add('bg-white', 'text-slate-800', 'font-bold');
      });
      tab.classList.add('active', 'bg-[#071A33]', 'text-white', 'font-black');
      tab.classList.remove('bg-white', 'text-slate-800', 'font-bold');

      const filter = tab.getAttribute('data-year') || 'all';
      galleryItems.forEach(item => {
        const itemYear = item.getAttribute('data-year') || '';
        if (filter === 'all' || itemYear === filter) {
          item.style.display = '';
        } else {
          item.style.display = 'none';
        }
      });
      updateVisibleList();
    });
  });

  function openModal(index) {
    updateVisibleList();
    if (!currentVisibleList.length) return;
    activeIndex = index;
    const item = currentVisibleList[activeIndex];
    const src = item.getAttribute('data-src');
    const title = item.getAttribute('data-title');
    const year = item.getAttribute('data-year');

    if (lightboxImg) {
      lightboxImg.onerror = function () { handleGalleryImgError(this); };
      const thumbnailImg = item.querySelector('img');
      const hasLoadedThumb = thumbnailImg && thumbnailImg.complete && thumbnailImg.naturalWidth > 0 && !thumbnailImg.dataset.failed;
      const workingSrc = hasLoadedThumb ? (thumbnailImg.currentSrc || src) : src;
      lightboxImg.src = workingSrc;
      lightboxImg.alt = title || '';
    }
    if (lightboxCaption) lightboxCaption.textContent = `${year ? year + ' — ' : ''}${title}`;
    if (lightbox) {
      lightbox.classList.remove('hidden');
      lightbox.classList.add('flex');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeModal() {
    if (lightbox) {
      lightbox.classList.add('hidden');
      lightbox.classList.remove('flex');
      document.body.style.overflow = '';
    }
  }

  galleryItems.forEach((item, idx) => {
    item.addEventListener('click', () => {
      updateVisibleList();
      const pos = currentVisibleList.indexOf(item);
      if (pos !== -1) openModal(pos);
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (prevBtn) prevBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    activeIndex = (activeIndex - 1 + currentVisibleList.length) % currentVisibleList.length;
    openModal(activeIndex);
  });
  if (nextBtn) nextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    activeIndex = (activeIndex + 1) % currentVisibleList.length;
    openModal(activeIndex);
  });

  const stage = document.getElementById('lightbox-stage');
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || (stage && e.target === stage)) closeModal();
    });
  }

  if (!window.__dyutiGalleryKeyBound) {
    window.__dyutiGalleryKeyBound = true;
    document.addEventListener('keydown', (e) => {
      const activeLightbox = document.getElementById('gallery-lightbox');
      if (activeLightbox && !activeLightbox.classList.contains('hidden')) {
        if (e.key === 'Escape') {
          const cb = document.getElementById('lightbox-close');
          if (cb) cb.click();
        }
        if (e.key === 'ArrowRight') {
          const nb = document.getElementById('lightbox-next');
          if (nb) nb.click();
        }
        if (e.key === 'ArrowLeft') {
          const pb = document.getElementById('lightbox-prev');
          if (pb) pb.click();
        }
      }
    });
  }

  updateVisibleList();
}

/* ── 7. REGISTRATION PORTAL MULTI-STEP LOGIC ── */
function initRegistrationForm() {
  const form = document.getElementById('registration-multi-step-form');
  if (!form) return;

  // Step containers
  const stepFormView = document.getElementById('reg-step-form');
  const stepReviewView = document.getElementById('reg-step-review');
  const stepSuccessView = document.getElementById('reg-step-success');

  // Step indicators
  const stepInd1 = document.getElementById('step-indicator-1');
  const stepInd2 = document.getElementById('step-indicator-2');
  const stepInd3 = document.getElementById('step-indicator-3');

  // Error alerts
  const formErrorBox = document.getElementById('reg-form-error');
  const formErrorMsg = document.getElementById('reg-form-error-msg');
  const reviewErrorBox = document.getElementById('review-error-box');
  const reviewErrorMsg = document.getElementById('review-error-msg');

  // Interactive selectors
  const pillCards = form.querySelectorAll('.reg-pill-card');
  const categoryCards = form.querySelectorAll('.reg-category-card');
  const paymentCards = form.querySelectorAll('.payment-mode-card');
  const bankDetailsBox = document.getElementById('bank-transfer-details-box');
  const proceedReviewLabel = document.getElementById('btn-proceed-review-label');

  // Action buttons
  const btnBackToForm = document.getElementById('btn-back-to-form');
  const btnConfirmSubmit = document.getElementById('btn-confirm-submit');
  const btnConfirmSubmitLabel = document.getElementById('btn-confirm-submit-label');
  const agreeTermsCheckbox = document.getElementById('agree-terms-checkbox');
  const btnPrintReceipt = document.getElementById('btn-print-receipt');

  // Check if current page is the 1-Rupee Test Registration Page
  const isTestRegistrationPage = window.location.pathname.toLowerCase().includes('test_registration') ||
    window.location.href.toLowerCase().includes('test_registration') ||
    window.__DYUTI_TEST_MODE__ === true ||
    document.getElementById('test-gateway-banner') !== null ||
    document.querySelector('[data-fee="1"]') !== null ||
    document.title.toLowerCase().includes('1-rupee') ||
    document.title.toLowerCase().includes('test');
  window.isTestRegistrationPage = isTestRegistrationPage;

  if (isTestRegistrationPage) {
    window.__DYUTI_TEST_MODE__ = true;
    window.__DYUTI_TEST_AMOUNT__ = 1;
  }

  // Category Configuration
  const categories = isTestRegistrationPage ? {
    student: {
      label: 'Test Participant (Student Tier - ₹ 1)',
      fee: '₹ 1',
      amount: 1,
      desc: 'Gateway Verification & Live Sandbox Testing'
    },
    scholar: {
      label: 'Test Participant (Scholar Tier - ₹ 1)',
      fee: '₹ 1',
      amount: 1,
      desc: 'Gateway Verification & Live Sandbox Testing'
    },
    professional: {
      label: 'Test Participant (Professional Tier - ₹ 1)',
      fee: '₹ 1',
      amount: 1,
      desc: 'Gateway Verification & Live Sandbox Testing'
    },
    stall: {
      label: 'Test Participant (Stall / Exhibition - ₹ 1)',
      fee: '₹ 1',
      amount: 1,
      desc: 'Gateway Verification & Live Sandbox Testing'
    }
  } : {
    student: {
      label: 'UG / PG Student',
      fee: '₹ 750',
      amount: 750,
      desc: 'Graduate & Postgraduate Students'
    },
    scholar: {
      label: 'M.Phil / Research Scholars',
      fee: '₹ 1,000',
      amount: 1000,
      desc: 'Full-time & PhD Research Scholars'
    },
    professional: {
      label: 'Professionals / Academicians',
      fee: '₹ 1,000',
      amount: 1000,
      desc: 'Faculty Members, NGO & CSR Delegates'
    },
    stall: {
      label: 'Stall / Exhibition Participant',
      fee: '₹ 1,000',
      amount: 1000,
      desc: 'Exhibition & Sustainable Product Stalls'
    }
  };

  let currentCategoryKey = 'student';
  let currentPaymentMode = 'online';

  // Background Preloading & Instant Gateway Execution State (declared early to prevent TDZ ReferenceError)
  let preloadedPayment = {
    hash: '',
    promise: null,
    url: null,
    errorMessage: null
  };

  // ── Cool-Off Period Controller (15 Minutes on Failure) ──
  let cooloffTimerInterval = null;

  function getCooloffData() {
    try {
      const raw = localStorage.getItem('dyuti_cooloff_data');
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (data && data.cooloffUntil && Date.now() < data.cooloffUntil) {
        return data;
      }
      localStorage.removeItem('dyuti_cooloff_data');
    } catch (e) { }
    return null;
  }

  function isCooloffActive(email, phone) {
    if (isTestRegistrationPage || window.__DYUTI_TEST_MODE__ === true) return false;
    const data = getCooloffData();
    if (!data) return false;
    if (email && data.email) {
      if (email.toLowerCase().trim() === data.email.toLowerCase().trim()) return true;
    }
    if (phone && data.phone) {
      const clean1 = phone.replace(/\D/g, '').slice(-10);
      const clean2 = data.phone.replace(/\D/g, '').slice(-10);
      if (clean1 && clean2 && clean1 === clean2) return true;
    }
    return false;
  }

  function startCooloffPeriod(seconds, email, phone, txnId) {
    const cooloffSeconds = Number(seconds) > 0 ? Number(seconds) : 900;
    const cooloffUntil = Date.now() + (cooloffSeconds * 1000);
    const data = {
      cooloffUntil,
      email: email || '',
      phone: phone || '',
      txnId: txnId || '',
      startedAt: Date.now()
    };
    try {
      localStorage.setItem('dyuti_cooloff_data', JSON.stringify(data));
    } catch (e) { }
    renderCooloffUI();
  }

  function renderCooloffUI() {
    const cooloffBanner = document.getElementById('cooloff-alert-banner');
    const timerDisplay = document.getElementById('cooloff-timer-display');
    const submitBtn = document.getElementById('btn-confirm-submit');
    const reviewBtn = form ? form.querySelector('button[type="submit"]') : null;

    if (cooloffTimerInterval) {
      clearInterval(cooloffTimerInterval);
      cooloffTimerInterval = null;
    }

    const data = getCooloffData();
    if (!data) {
      if (cooloffBanner) cooloffBanner.classList.add('hidden');
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.classList.remove('opacity-60', 'cursor-not-allowed');
      }
      if (reviewBtn) {
        reviewBtn.disabled = false;
        reviewBtn.classList.remove('opacity-60', 'cursor-not-allowed');
      }
      updateButtonLabels();
      return;
    }

    if (cooloffBanner) cooloffBanner.classList.remove('hidden');

    function updateTick() {
      const remainingMs = data.cooloffUntil - Date.now();
      if (remainingMs <= 0) {
        clearInterval(cooloffTimerInterval);
        cooloffTimerInterval = null;
        try { localStorage.removeItem('dyuti_cooloff_data'); } catch (e) { }

        if (cooloffBanner) {
          cooloffBanner.className = 'mb-8 max-w-4xl mx-auto p-5 sm:p-6 rounded-2xl border-2 border-emerald-300 bg-emerald-50 text-emerald-950 shadow-md animate-fadeIn flex items-center gap-3.5';
          cooloffBanner.innerHTML = `
            <div class="w-10 h-10 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center shrink-0">
              <svg class="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>
            </div>
            <div>
              <h4 class="font-heading font-black text-base text-emerald-950 m-0">Cool-Off Period Completed</h4>
              <p class="text-xs sm:text-sm font-sans text-emerald-800 m-0 mt-0.5">The 15-minute wait period has elapsed. You may now safely proceed with your registration payment.</p>
            </div>
          `;
        }

        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.classList.remove('opacity-60', 'cursor-not-allowed');
        }
        if (reviewBtn) {
          reviewBtn.disabled = false;
          reviewBtn.classList.remove('opacity-60', 'cursor-not-allowed');
        }
        updateButtonLabels();
        return;
      }

      const totalSec = Math.floor(remainingMs / 1000);
      const mins = Math.floor(totalSec / 60);
      const secs = totalSec % 60;
      const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

      if (timerDisplay) {
        timerDisplay.textContent = formatted;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.classList.add('opacity-60', 'cursor-not-allowed');
        if (btnConfirmSubmitLabel) {
          btnConfirmSubmitLabel.textContent = `Cool-Off Active: Wait ${formatted}`;
        }
      }

      if (reviewBtn && proceedReviewLabel) {
        reviewBtn.disabled = true;
        reviewBtn.classList.add('opacity-60', 'cursor-not-allowed');
        proceedReviewLabel.textContent = `Cool-Off Active: Wait ${formatted}`;
      }
    }

    updateTick();
    cooloffTimerInterval = setInterval(updateTick, 1000);
  }

  // ── Gateway Return Redirect Handler (when delegate returns from Vortexx checkout) ──
  const urlParams = new URLSearchParams(window.location.search);
  const vortexTxId = urlParams.get('vortex_transaction_id');
  const statusCode = urlParams.get('status_code');
  const returnAmount = urlParams.get('amount');

  const returnBanner = document.getElementById('payment-return-banner');
  const returnIcon = document.getElementById('payment-return-icon');
  const returnTitle = document.getElementById('payment-return-title');
  const returnDesc = document.getElementById('payment-return-desc');

  if (vortexTxId) {
    let savedReg = null;
    try {
      savedReg = JSON.parse(sessionStorage.getItem('dyuti_pending_registration') || '{}');
      if (!savedReg || (!savedReg.regId && !savedReg.registration_id)) {
        const localReg = JSON.parse(localStorage.getItem('dyuti_pending_registration') || '{}');
        if (localReg && (localReg.regId || localReg.registration_id)) {
          savedReg = localReg;
        }
      }
      if (!savedReg || (!savedReg.regId && !savedReg.registration_id)) {
        const lastData = JSON.parse(localStorage.getItem('dyuti_last_reg_data') || '{}');
        if (lastData && (lastData.regId || lastData.registration_id)) {
          savedReg = lastData;
        }
      }
    } catch (e) {
      console.warn('Could not read pending registration:', e);
    }

    const urlRegId = urlParams.get('reg_id') || urlParams.get('registration_id');
    let activeRegId = urlRegId || savedReg?.regId || savedReg?.registration_id || localStorage.getItem('dyuti_retry_reg_id') || localStorage.getItem('dyuti_last_reg_id') || '';

    if (String(statusCode) === '200') {
      // Clear cooloff on verified success
      try {
        localStorage.removeItem('dyuti_cooloff_data');
      } catch (e) { }

      // Dispatch official registration and payment notification to dyuti@rajagiri.edu
      const notificationKey = 'dyuti_notified_' + vortexTxId;
      if (!sessionStorage.getItem(notificationKey)) {
        sessionStorage.setItem(notificationKey, 'true');

        const notificationData = {
          action: 'confirm_payment',
          regId: activeRegId,
          registration_id: activeRegId,
          vortex_transaction_id: vortexTxId,
          transaction_ref: vortexTxId,
          amount: returnAmount || savedReg?.amount || '750',
          currency: 'INR',
          payment_status: 'SUCCESS',
          payment_mode: savedReg?.paymentMode || savedReg?.payment_mode || 'online',
          date_time: new Date().toISOString().replace('T', ' ').substring(0, 19),
          title: savedReg?.title || '',
          name: savedReg?.name || savedReg?.full_name || '',
          full_name: savedReg?.name || savedReg?.full_name || '',
          designation: savedReg?.designation || '',
          gender: savedReg?.gender || '',
          organization: savedReg?.organization || '',
          discipline: savedReg?.discipline || '',
          address: savedReg?.address || '',
          pincode: savedReg?.pincode || '',
          phone: savedReg?.phone || '',
          email: savedReg?.email || '',
          foodPreference: savedReg?.foodPreference || savedReg?.food_preference || 'veg',
          foodDetails: savedReg?.foodDetails || savedReg?.food_details || '',
          requireAccommodation: savedReg?.requireAccommodation || savedReg?.require_accommodation || 'no',
          accommodationNotes: savedReg?.accommodationNotes || savedReg?.accommodation_notes || '',
          isPresentingPaper: savedReg?.isPresentingPaper || savedReg?.is_presenting_paper || 'no',
          paperTitle: savedReg?.paperTitle || savedReg?.paper_title || '',
          cmtPaperId: savedReg?.cmtPaperId || savedReg?.cmt_paper_id || '',
          paperTheme: savedReg?.paperTheme || savedReg?.paper_theme || '',
          participationType: savedReg?.participationType || savedReg?.participation_type || 'regular',
          categoryLabel: savedReg?.categoryLabel || savedReg?.registration_category || 'UG / PG Student'
        };

        // If email or name is missing, attempt to fetch delegate details from database using transaction ref or regId
        if (!notificationData.email || !notificationData.name) {
          const lookupParams = {
            registration_id: activeRegId,
            query: vortexTxId,
            transaction_ref: vortexTxId
          };
          dispatchApi('check_registration_status.php', lookupParams).then(chk => {
            if (chk && chk.records && chk.records[0]) {
              const r = chk.records[0];
              activeRegId = r.registration_id || activeRegId;
              notificationData.regId = activeRegId;
              notificationData.registration_id = activeRegId;
              notificationData.title = notificationData.title || r.title || 'Dr.';
              notificationData.name = notificationData.name || r.full_name || 'Participant';
              notificationData.full_name = notificationData.full_name || r.full_name || 'Participant';
              notificationData.email = notificationData.email || r.email || '';
              notificationData.phone = notificationData.phone || r.phone || '';
              notificationData.organization = notificationData.organization || r.organization || '';
              notificationData.designation = notificationData.designation || r.designation || '';
              notificationData.gender = notificationData.gender || r.gender || '';
              notificationData.discipline = notificationData.discipline || r.discipline || '';
              notificationData.address = notificationData.address || r.address || '';
              notificationData.pincode = notificationData.pincode || r.pincode || '';
              notificationData.participationType = notificationData.participationType || r.participation_type || 'regular';
              notificationData.categoryLabel = notificationData.categoryLabel || r.registration_category || 'UG / PG Student';
              notificationData.payment_mode = notificationData.payment_mode || r.payment_mode || 'online';
              notificationData.foodPreference = notificationData.foodPreference || r.food_preference || 'veg';
              notificationData.foodDetails = notificationData.foodDetails || r.food_details || '';
              notificationData.requireAccommodation = notificationData.requireAccommodation || r.require_accommodation || 'no';
              notificationData.accommodationNotes = notificationData.accommodationNotes || r.accommodation_notes || '';
              notificationData.isPresentingPaper = notificationData.isPresentingPaper || r.is_presenting_paper || 'no';
              notificationData.paperTitle = notificationData.paperTitle || r.paper_title || '';
              notificationData.cmtPaperId = notificationData.cmtPaperId || r.cmt_paper_id || '';
              notificationData.paperTheme = notificationData.paperTheme || r.paper_theme || '';

              const sGreeting = document.getElementById('success-greeting');
              if (sGreeting) sGreeting.textContent = `Thank You, ${r.title || 'Dr.'} ${r.full_name || 'Participant'}!`;
              const sRegId = document.getElementById('success-reg-id');
              if (sRegId) sRegId.textContent = activeRegId;
              const sCategory = document.getElementById('success-category');
              if (sCategory) sCategory.textContent = r.registration_category || notificationData.categoryLabel;
            }
            if (notificationData.email && notificationData.name) {
              dispatchApi('send_registration_notification.php', notificationData).catch(() => { });
            }
            dispatchApi('save_registration.php', notificationData).catch(() => { });
          }).catch(() => {
            if (notificationData.email && notificationData.name) {
              dispatchApi('send_registration_notification.php', notificationData).catch(() => { });
            }
            dispatchApi('save_registration.php', notificationData).catch(() => { });
          });
        } else {
          // Send confirmation email with PDF receipt to dyuti@rajagiri.edu and delegate
          dispatchApi('send_registration_notification.php', notificationData).catch(e => console.warn('Notification endpoint error:', e));

          // Also save to database as success
          dispatchApi('save_registration.php', notificationData).catch(() => { });
        }

        // Save for quick 1-click status checking
        try {
          if (activeRegId) localStorage.setItem('dyuti_last_reg_id', activeRegId);
          if (notificationData.email) localStorage.setItem('dyuti_last_reg_email', notificationData.email);
        } catch (e) { }
      }

      // 1. SUCCESS: Show confirmation banner and activate Step 3 Confirmed Screen
      if (returnBanner && returnIcon && returnTitle && returnDesc) {
        returnBanner.className = 'mb-8 max-w-4xl mx-auto p-5 rounded-2xl border-2 flex items-start gap-4 animate-fadeIn bg-emerald-50 border-emerald-300 text-emerald-950 shadow-sm';
        returnIcon.innerHTML = '<svg class="w-7 h-7 text-emerald-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>';
        returnTitle.textContent = 'Payment Completed Successfully!';
        returnDesc.innerHTML = `Your registration payment of <strong>₹ ${returnAmount ? parseFloat(returnAmount).toLocaleString() : (savedReg?.amount ? savedReg.amount.toLocaleString() : '750')}</strong> was verified by Online Gateway. Transaction ID: <strong class="font-mono">${vortexTxId}</strong>.`;
        returnBanner.classList.remove('hidden');
      }

      // Populate Step 3 Success View & Printable Receipt
      populateSuccessReceipt({
        ...(savedReg || {}),
        title: savedReg?.title || 'Dr.',
        full_name: savedReg?.name || savedReg?.full_name || 'Participant',
        registration_id: activeRegId || savedReg?.regId || (vortexTxId ? `DYUTI27-ONLINE-${vortexTxId.slice(-6).toUpperCase()}` : 'CONFIRMED'),
        transaction_ref: vortexTxId,
        payment_order_id: vortexTxId,
        fee_amount: returnAmount || savedReg?.amount || '750',
        amount: returnAmount || savedReg?.amount || '750',
        payment_status: 'success',
        payment_mode: 'online',
        created_at: new Date().toISOString()
      });

      setStep('success');

      try {
        window.history.replaceState({}, document.title, window.location.pathname);
      } catch (e) { }

    } else {
      // 2. FAILED / CANCELLED: Show alert banner, save failed state, and trigger 15-minute cool-off
      if (returnBanner && returnIcon && returnTitle && returnDesc) {
        returnBanner.className = 'mb-8 max-w-4xl mx-auto p-5 rounded-2xl border-2 flex items-start gap-4 animate-fadeIn bg-red-50 border-red-300 text-red-950 shadow-sm';
        returnIcon.innerHTML = '<svg class="w-7 h-7 text-red-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>';
        returnTitle.textContent = 'Payment Incomplete or Cancelled';
        returnDesc.innerHTML = `Your payment attempt (Transaction ID: <span class="font-mono">${vortexTxId}</span>) was not completed. A <strong>15-minute cool-off period</strong> has been activated for payment security. Your participant details have been restored below.`;
        returnBanner.classList.remove('hidden');
      }

      const emailForCooloff = savedReg?.email || '';
      const phoneForCooloff = savedReg?.phone || '';

      // Record failed status in database
      dispatchApi('save_registration.php', {
        ...(savedReg || {}),
        payment_status: 'failed',
        transaction_ref: vortexTxId || null
      }).catch(() => { });

      // Activate 15-minute cool-off
      startCooloffPeriod(15 * 60, emailForCooloff, phoneForCooloff, vortexTxId);

      if (savedReg && typeof savedReg === 'object') {
        const fields = ['title', 'name', 'designation', 'gender', 'organization', 'discipline', 'address', 'pincode', 'phone', 'email'];
        fields.forEach(f => {
          const el = document.getElementById(`reg-${f}`);
          if (el && savedReg[f]) el.value = savedReg[f];
        });
      }

      try {
        window.history.replaceState({}, document.title, window.location.pathname);
      } catch (e) { }
    }
  }

  // Check active cool-off on portal load
  renderCooloffUI();

  // 1. Pill Cards click handler (Food, Accommodation, Paper Presenter)
  pillCards.forEach(card => {
    card.addEventListener('click', (e) => {
      const radio = card.querySelector('input[type="radio"]');
      if (!radio) return;
      const groupName = card.getAttribute('data-group') || radio.name;

      // Update selection for this group
      pillCards.forEach(c => {
        if (c.getAttribute('data-group') === groupName) {
          c.classList.remove('active', 'bg-[#071A33]', 'text-white', 'border-[#071A33]', 'shadow-md');
          c.classList.add('bg-slate-50/90', 'border-slate-200', 'text-slate-900');
          const r = c.querySelector('input[type="radio"]');
          if (r) r.checked = false;
        }
      });

      card.classList.add('active', 'bg-[#071A33]', 'text-white', 'border-[#071A33]', 'shadow-md');
      card.classList.remove('bg-slate-50/90', 'border-slate-200', 'text-slate-900');
      radio.checked = true;

      // Auto-sync Question 11 (Purpose) with Question 12 (Category)
      if (groupName === 'participationType') {
        if (radio.value === 'stall') {
          selectCategory('stall');
        } else if (currentCategoryKey === 'stall') {
          selectCategory('student');
        }
      }
    });
  });

  // 2. Category Cards click & change handler
  function selectCategory(catKey) {
    if (!catKey) return;
    currentCategoryKey = catKey;

    categoryCards.forEach(c => {
      const isSelected = c.getAttribute('data-category') === catKey;
      const r = c.querySelector('input[type="radio"]');
      const title = c.querySelector('.category-title');
      const badge = c.querySelector('.category-badge');
      const desc = c.querySelector('.category-desc');
      const feeLabel = c.querySelector('.category-fee-label');
      const fee = c.querySelector('.category-fee');
      const divider = c.querySelector('.category-divider');

      if (isSelected) {
        c.classList.add('active', 'bg-[#071A33]', 'text-white', 'border-[#071A33]', 'shadow-xl', 'ring-4', 'ring-slate-900/10');
        c.classList.remove('bg-slate-50/90', 'border-slate-200', 'text-slate-900', 'hover:bg-slate-100', 'hover:border-slate-400');
        c.style.setProperty('background-color', '#071A33', 'important');
        c.style.setProperty('color', '#ffffff', 'important');
        c.style.setProperty('border-color', '#071A33', 'important');
        if (r) r.checked = true;

        if (title) {
          title.classList.remove('text-slate-950');
          title.classList.add('text-white');
          title.style.setProperty('color', '#ffffff', 'important');
        }
        if (badge) {
          badge.classList.remove('text-slate-600');
          badge.classList.add('text-slate-300');
          badge.style.setProperty('color', '#cbd5e1', 'important');
        }
        if (desc) {
          desc.classList.remove('text-slate-650', 'text-slate-600');
          desc.classList.add('text-slate-200');
          desc.style.setProperty('color', '#e2e8f0', 'important');
        }
        if (feeLabel) {
          feeLabel.classList.remove('text-slate-550', 'text-slate-600');
          feeLabel.classList.add('text-slate-300');
          feeLabel.style.setProperty('color', '#cbd5e1', 'important');
        }
        if (fee) {
          fee.classList.remove('text-slate-950');
          fee.classList.add('text-white');
          fee.style.setProperty('color', '#ffffff', 'important');
        }
        if (divider) {
          divider.classList.remove('border-slate-200');
          divider.classList.add('border-white/20');
          divider.style.setProperty('border-color', 'rgba(255, 255, 255, 0.2)', 'important');
        }
      } else {
        c.classList.remove('active', 'bg-[#071A33]', 'text-white', 'border-[#071A33]', 'shadow-xl', 'ring-4', 'ring-slate-900/10');
        c.classList.add('bg-slate-50/90', 'border-slate-200', 'text-slate-900', 'hover:bg-slate-100', 'hover:border-slate-400');
        c.style.removeProperty('background-color');
        c.style.removeProperty('color');
        c.style.removeProperty('border-color');
        if (r) r.checked = false;

        if (title) {
          title.classList.remove('text-white');
          title.classList.add('text-slate-950');
          title.style.removeProperty('color');
        }
        if (badge) {
          badge.classList.remove('text-slate-300');
          badge.classList.add('text-slate-600');
          badge.style.removeProperty('color');
        }
        if (desc) {
          desc.classList.remove('text-slate-200');
          desc.classList.add('text-slate-650');
          desc.style.removeProperty('color');
        }
        if (feeLabel) {
          feeLabel.classList.remove('text-slate-300');
          feeLabel.classList.add('text-slate-550');
          feeLabel.style.removeProperty('color');
        }
        if (fee) {
          fee.classList.remove('text-white');
          fee.classList.add('text-slate-950');
          fee.style.removeProperty('color');
        }
        if (divider) {
          divider.classList.remove('border-white/20');
          divider.classList.add('border-slate-200');
          divider.style.removeProperty('border-color');
        }
      }
    });

    // Auto-sync Question 11 if Stall category is chosen
    if (catKey === 'stall') {
      const stallPillRadio = form.querySelector('input[name="participationType"][value="stall"]');
      if (stallPillRadio && !stallPillRadio.checked) {
        pillCards.forEach(c => {
          if (c.getAttribute('data-group') === 'participationType') {
            c.classList.remove('active', 'bg-[#071A33]', 'text-white', 'border-[#071A33]', 'shadow-md');
            c.classList.add('bg-slate-50/90', 'border-slate-200', 'text-slate-900');
          }
        });
        const stallCard = stallPillRadio.closest('.reg-pill-card');
        if (stallCard) {
          stallCard.classList.add('active', 'bg-[#071A33]', 'text-white', 'border-[#071A33]', 'shadow-md');
          stallCard.classList.remove('bg-slate-50/90', 'border-slate-200', 'text-slate-900');
        }
        stallPillRadio.checked = true;
      }
    }

    updateButtonLabels();
    preloadedPayment = { hash: '', promise: null, url: null, errorMessage: null };
  }

  categoryCards.forEach(card => {
    card.addEventListener('click', () => {
      const catKey = card.getAttribute('data-category');
      if (catKey) selectCategory(catKey);
    });
  });

  const categoryRadios = form.querySelectorAll('input[name="registrationCategory"]');
  categoryRadios.forEach(radio => {
    radio.addEventListener('change', () => {
      if (radio.checked) selectCategory(radio.value);
    });
  });

  // ── Init: sync UI to whichever category radio is currently checked on load ──
  // This ensures button labels (e.g. "Review & Pay ₹ 1,000") and card styles
  // reflect the actual selected category on first load AND after browser
  // form-state restoration (which caused the ₹750 / ₹1000 mismatch on refresh).
  (function initCategoryOnLoad() {
    const checkedRadio = form.querySelector('input[name="registrationCategory"]:checked');
    const initKey = checkedRadio ? checkedRadio.value : 'student';
    selectCategory(initKey);
  })();

  // 3. Payment Mode Cards click handler
  paymentCards.forEach(card => {
    card.addEventListener('click', () => {
      const mode = card.getAttribute('data-mode') || 'online';
      currentPaymentMode = mode;

      paymentCards.forEach(c => {
        c.classList.remove('active', 'bg-[#071A33]', 'text-white', 'border-[#071A33]', 'shadow-xl', 'ring-4', 'ring-slate-900/10');
        c.classList.add('bg-slate-50/90', 'border-slate-200', 'text-slate-900');
        const r = c.querySelector('input[type="radio"]');
        if (r) r.checked = false;
      });

      card.classList.add('active', 'bg-[#071A33]', 'text-white', 'border-[#071A33]', 'shadow-xl', 'ring-4', 'ring-slate-900/10');
      card.classList.remove('bg-slate-50/90', 'border-slate-200', 'text-slate-900');
      const radio = card.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;

      if (mode === 'bank_transfer') {
        if (bankDetailsBox) bankDetailsBox.classList.remove('hidden');
      } else {
        if (bankDetailsBox) bankDetailsBox.classList.add('hidden');
      }

      updateButtonLabels();
    });
  });

  function updateButtonLabels() {
    const cat = categories[currentCategoryKey] || categories.student;
    const isTest = isTestRegistrationPage || window.__DYUTI_TEST_MODE__ === true;
    const displayAmount = isTest ? 1 : ((typeof window.__DYUTI_TEST_AMOUNT__ === 'number' && window.__DYUTI_TEST_AMOUNT__ > 0)
      ? window.__DYUTI_TEST_AMOUNT__
      : cat.amount);
    if (proceedReviewLabel) {
      if (currentPaymentMode === 'online') {
        proceedReviewLabel.textContent = `Review & Pay ₹ ${displayAmount.toLocaleString()}`;
      } else {
        proceedReviewLabel.textContent = 'Review & Confirm Details';
      }
    }
    if (btnConfirmSubmitLabel) {
      if (currentPaymentMode === 'online') {
        btnConfirmSubmitLabel.textContent = `Register & Pay ₹ ${displayAmount.toLocaleString()} Now`;
      } else {
        btnConfirmSubmitLabel.textContent = 'Confirm & Submit Registration';
      }
    }
  }

  function populateSuccessReceipt(data) {
    if (!data) return;

    const title = data.title || 'Dr.';
    const name = data.full_name || data.name || 'Participant';
    const regId = data.registration_id || data.regId || data.reg_id || 'CONFIRMED';
    const status = (data.payment_status || 'confirmed').toLowerCase();
    const isPaid = ['success', 'paid', 'captured', 'confirmed'].includes(status);
    const txnRef = data.transaction_ref || data.razorpay_payment_id || data.payment_order_id || data.vortex_transaction_id || data.order_id || (isPaid ? 'ONLINE-VERIFIED' : 'PENDING');
    const mode = (data.payment_mode || data.paymentMode || 'online').toLowerCase();
    const modeLabel = mode === 'bank_transfer' ? 'Direct Bank Wire (NEFT/RTGS)' : 'Online Payment Gateway';

    const catStr = String(data.registration_category || '').toLowerCase();
    const defaultFallbackFee = (catStr.includes('scholar') || catStr.includes('stall') || catStr.includes('faculty') || catStr.includes('corporate')) ? '1000' : '750';
    const rawFee = data.fee_amount || data.amount || defaultFallbackFee;
    const formattedAmount = isNaN(rawFee) ? rawFee : `₹ ${parseFloat(rawFee).toLocaleString()}`;

    // 1. Header & Greeting
    const succGreeting = document.getElementById('success-greeting');
    if (succGreeting) succGreeting.textContent = `Thank You, ${title} ${name}!`;

    const succBadge = document.getElementById('success-status-badge');
    if (succBadge) {
      if (isPaid) {
        succBadge.className = 'inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-50 border-2 border-emerald-400 text-emerald-900 font-mono text-xs font-black uppercase tracking-wider';
        succBadge.innerHTML = '&#x2714; Payment Verified &amp; Registration Confirmed';
      } else {
        succBadge.className = 'inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-amber-50 border-2 border-amber-400 text-amber-900 font-mono text-xs font-black uppercase tracking-wider';
        succBadge.innerHTML = '&#x26A0; Registration Recorded (Payment Pending)';
      }
    }

    const succDate = document.getElementById('success-datetime');
    if (succDate) {
      succDate.textContent = 'Date: ' + (data.created_at ? new Date(data.created_at).toLocaleString() : new Date().toLocaleString());
    }

    // 2. Reference IDs
    const succRegId = document.getElementById('success-reg-id');
    if (succRegId) succRegId.textContent = regId;

    const succOrderId = document.getElementById('success-gateway-order-id');
    if (succOrderId) succOrderId.textContent = txnRef;

    // 3. Section 1: Payment Details
    const succAmount = document.getElementById('success-amount');
    if (succAmount) succAmount.textContent = formattedAmount;

    const succPayStatus = document.getElementById('success-payment-status');
    if (succPayStatus) {
      succPayStatus.textContent = isPaid ? 'CONFIRMED / PAID' : (status === 'failed' ? 'PAYMENT FAILED' : 'PENDING VERIFICATION');
      succPayStatus.className = isPaid ? 'text-emerald-700 font-bold' : (status === 'failed' ? 'text-rose-600 font-bold' : 'text-amber-700 font-bold');
    }

    const succPayMode = document.getElementById('success-payment-mode');
    if (succPayMode) succPayMode.textContent = modeLabel;

    // 4. Section 2: Delegate Information
    const succName = document.getElementById('success-name');
    if (succName) succName.textContent = `${title} ${name}`;

    const succDesig = document.getElementById('success-designation');
    if (succDesig) succDesig.textContent = data.designation || 'Delegate';

    const succGender = document.getElementById('success-gender');
    if (succGender) succGender.textContent = data.gender || 'Not Specified';

    const succOrg = document.getElementById('success-org');
    if (succOrg) succOrg.textContent = data.organization || 'Independent Participant';

    const succDiscip = document.getElementById('success-discipline');
    if (succDiscip) succDiscip.textContent = data.discipline || 'Social Work / General';

    // 5. Section 3: Contact Coordinates
    const succEmail = document.getElementById('success-email');
    if (succEmail) succEmail.textContent = data.email || 'N/A';

    const succPhone = document.getElementById('success-phone');
    if (succPhone) succPhone.textContent = data.phone || data.mobile || 'N/A';

    const succAddr = document.getElementById('success-address');
    if (succAddr) succAddr.textContent = data.address || 'Provided at Venue';

    const succPin = document.getElementById('success-pincode');
    if (succPin) succPin.textContent = data.pincode || '000000';

    // 6. Section 4: Participation & Logistics
    const succCategory = document.getElementById('success-category');
    if (succCategory) {
      succCategory.textContent = data.registration_category || data.categoryLabel || data.category || 'UG / PG Student';
    }

    const succPart = document.getElementById('success-participation');
    if (succPart) {
      const pType = (data.participation_type || data.participationType || 'regular').toLowerCase();
      succPart.textContent = pType === 'idea_pitch' ? 'Idea Pitch Participant' : (pType === 'stall' ? 'Stall / Exhibition Participant' : 'Regular Participant');
    }

    const succFood = document.getElementById('success-food');
    if (succFood) {
      const fPref = (data.food_preference || data.foodPreference || 'veg').toLowerCase();
      const fDet = data.food_details || data.foodDetails || '';
      succFood.textContent = (fPref === 'non-veg' ? 'Non-Vegetarian' : 'Vegetarian') + (fDet ? ` (${fDet})` : '');
    }

    const succAccom = document.getElementById('success-accom');
    if (succAccom) {
      const reqAcc = (data.require_accommodation || data.requireAccommodation || 'no').toLowerCase();
      const accNotes = data.accommodation_notes || data.accommodationNotes || '';
      succAccom.textContent = (reqAcc === 'yes' ? 'Requested (Moderate Accommodation)' : 'Self-arranged') + (accNotes ? ` (${accNotes})` : '');
    }

    const succPaper = document.getElementById('success-paper');
    const succPaperBox = document.getElementById('success-paper-details-box');
    const isPresenting = (data.is_presenting_paper || data.isPresentingPaper || 'no').toLowerCase() === 'yes';

    if (succPaper) {
      succPaper.textContent = isPresenting ? 'Author / Paper Presenter' : 'Delegate Attendee (No Paper)';
    }

    if (succPaperBox) {
      if (isPresenting && (data.paper_title || data.cmt_paper_id || data.paper_theme)) {
        succPaperBox.classList.remove('hidden');
        const cmtIdEl = document.getElementById('success-cmt-id');
        if (cmtIdEl) cmtIdEl.textContent = data.cmt_paper_id || data.cmtPaperId || 'N/A';

        const themeEl = document.getElementById('success-paper-theme');
        if (themeEl) themeEl.textContent = data.paper_theme || data.paperTheme || 'General Theme';

        const titleEl = document.getElementById('success-paper-title');
        if (titleEl) titleEl.textContent = data.paper_title || data.paperTitle || 'Untitled Submission';
      } else {
        succPaperBox.classList.add('hidden');
      }
    }
  }

  window.dyutiPopulateReceipt = populateSuccessReceipt;
  window.dyutiSetStep = setStep;

  function setStep(step) {
    window.dyutiSetStep = setStep;
    // step: 'form' | 'review' | 'success'
    if (step === 'form') {
      if (stepFormView) stepFormView.classList.remove('hidden');
      if (stepReviewView) stepReviewView.classList.add('hidden');
      if (stepSuccessView) stepSuccessView.classList.add('hidden');

      if (stepInd1) {
        stepInd1.className = 'step-tab flex-1 py-2 px-1.5 sm:py-2.5 sm:px-5 rounded-full text-center text-xs sm:text-base font-sans font-extrabold transition-all flex items-center justify-center gap-1.5 sm:gap-2.5 bg-[#071A33] text-white shadow-md';
        const b = stepInd1.querySelector('span:first-child');
        if (b) b.className = 'w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white/20 text-white text-[10px] sm:text-xs font-mono flex items-center justify-center font-black shrink-0';
      }
      if (stepInd2) {
        stepInd2.className = 'step-tab flex-1 py-2 px-1.5 sm:py-2.5 sm:px-5 rounded-full text-center text-xs sm:text-base font-sans font-extrabold transition-all flex items-center justify-center gap-1.5 sm:gap-2.5 text-slate-600';
        const b = stepInd2.querySelector('span:first-child');
        if (b) b.className = 'w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-slate-200 text-slate-800 text-[10px] sm:text-xs font-mono flex items-center justify-center font-black shrink-0';
      }
      if (stepInd3) {
        stepInd3.className = 'step-tab flex-1 py-2 px-1.5 sm:py-2.5 sm:px-5 rounded-full text-center text-xs sm:text-base font-sans font-extrabold transition-all flex items-center justify-center gap-1.5 sm:gap-2.5 text-slate-500';
        const b = stepInd3.querySelector('span:first-child');
        if (b) b.className = 'w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-slate-200 text-slate-800 text-[10px] sm:text-xs font-mono flex items-center justify-center font-black shrink-0';
      }
    } else if (step === 'review') {
      if (stepFormView) stepFormView.classList.add('hidden');
      if (stepReviewView) stepReviewView.classList.remove('hidden');
      if (stepSuccessView) stepSuccessView.classList.add('hidden');

      if (stepInd1) {
        stepInd1.className = 'step-tab flex-1 py-2 px-1.5 sm:py-2.5 sm:px-5 rounded-full text-center text-xs sm:text-base font-sans font-extrabold transition-all flex items-center justify-center gap-1.5 sm:gap-2.5 text-slate-700 hover:text-slate-950';
        const b = stepInd1.querySelector('span:first-child');
        if (b) b.className = 'w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-slate-200 text-slate-800 text-[10px] sm:text-xs font-mono flex items-center justify-center font-black shrink-0';
      }
      if (stepInd2) {
        stepInd2.className = 'step-tab flex-1 py-2 px-1.5 sm:py-2.5 sm:px-5 rounded-full text-center text-xs sm:text-base font-sans font-extrabold transition-all flex items-center justify-center gap-1.5 sm:gap-2.5 bg-[#071A33] text-white shadow-md';
        const b = stepInd2.querySelector('span:first-child');
        if (b) b.className = 'w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white/20 text-white text-[10px] sm:text-xs font-mono flex items-center justify-center font-black shrink-0';
      }
      if (stepInd3) {
        stepInd3.className = 'step-tab flex-1 py-2 px-1.5 sm:py-2.5 sm:px-5 rounded-full text-center text-xs sm:text-base font-sans font-extrabold transition-all flex items-center justify-center gap-1.5 sm:gap-2.5 text-slate-500';
        const b = stepInd3.querySelector('span:first-child');
        if (b) b.className = 'w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-slate-200 text-slate-800 text-[10px] sm:text-xs font-mono flex items-center justify-center font-black shrink-0';
      }
    } else if (step === 'success') {
      if (stepFormView) stepFormView.classList.add('hidden');
      if (stepReviewView) stepReviewView.classList.add('hidden');
      if (stepSuccessView) stepSuccessView.classList.remove('hidden');

      if (stepInd1) {
        stepInd1.className = 'step-tab flex-1 py-2 px-1.5 sm:py-2.5 sm:px-5 rounded-full text-center text-xs sm:text-base font-sans font-extrabold transition-all flex items-center justify-center gap-1.5 sm:gap-2.5 text-slate-500';
        const b = stepInd1.querySelector('span:first-child');
        if (b) b.className = 'w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-slate-200 text-slate-800 text-[10px] sm:text-xs font-mono flex items-center justify-center font-black shrink-0';
      }
      if (stepInd2) {
        stepInd2.className = 'step-tab flex-1 py-2 px-1.5 sm:py-2.5 sm:px-5 rounded-full text-center text-xs sm:text-base font-sans font-extrabold transition-all flex items-center justify-center gap-1.5 sm:gap-2.5 text-slate-500';
        const b = stepInd2.querySelector('span:first-child');
        if (b) b.className = 'w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-slate-200 text-slate-800 text-[10px] sm:text-xs font-mono flex items-center justify-center font-black shrink-0';
      }
      if (stepInd3) {
        stepInd3.className = 'step-tab flex-1 py-2 px-1.5 sm:py-2.5 sm:px-5 rounded-full text-center text-xs sm:text-base font-sans font-extrabold transition-all flex items-center justify-center gap-1.5 sm:gap-2.5 bg-[#071A33] text-white shadow-md';
        const b = stepInd3.querySelector('span:first-child');
        if (b) b.className = 'w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white/20 text-white text-[10px] sm:text-xs font-mono flex items-center justify-center font-black shrink-0';
      }
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ── Real-Time Duplicate Email Prevention ──
  const emailInput = document.getElementById('reg-email');
  const emailDuplicateAlert = document.getElementById('email-duplicate-alert');
  const duplicateEmailDisplay = document.getElementById('duplicate-email-display');
  const duplicateStatusBadgeText = document.getElementById('duplicate-status-badge-text');
  const btnGotoStatusFromDuplicate = document.getElementById('btn-goto-status-from-duplicate');
  const btnDuplicateChangeEmail = document.getElementById('btn-duplicate-change-email');
  const emailCheckingSpinner = document.getElementById('email-checking-spinner');

  let isEmailDuplicate = false;
  let duplicateRecordInfo = null;
  let emailCheckTimer = null;

  async function verifyEmailNotRegistered(emailVal) {
    const safeEscape = (s) => {
      if (!s) return '';
      return String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    };

    const email = (emailVal || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      isEmailDuplicate = false;
      duplicateRecordInfo = null;
      if (emailDuplicateAlert) {
        emailDuplicateAlert.classList.add('hidden');
        emailDuplicateAlert.style.display = 'none';
      }
      if (emailInput) {
        emailInput.classList.remove('border-amber-500', 'bg-amber-50/20', 'focus:border-amber-600', 'focus:ring-amber-500/20');
      }
      return false;
    }

    if (emailCheckingSpinner) emailCheckingSpinner.classList.remove('hidden');

    try {
      const candidates = [
        'api/check_registration_status.php?email=' + encodeURIComponent(email),
        '/rcss/api/check_registration_status.php?email=' + encodeURIComponent(email),
        '../api/check_registration_status.php?email=' + encodeURIComponent(email),
        '/api/check_registration_status.php?email=' + encodeURIComponent(email),
        'https://dyuti.in/rcss/api/check_registration_status.php?email=' + encodeURIComponent(email)
      ];

      let result = null;
      for (const endpoint of candidates) {
        try {
          const res = await fetch(endpoint, {
            headers: { 'Accept': 'application/json' }
          });
          if (res.status === 404) continue;
          result = await res.json();
          if (result && result.status === 'success') break;
        } catch (e) { }
      }

      if (result && result.found && Array.isArray(result.records) && result.records.length > 0) {
        // STRICT: Only inspect records whose email explicitly matches the entered email
        const matchingRecords = result.records.filter(r => (r.email || '').trim().toLowerCase() === email);

        if (matchingRecords.length > 0) {
          const confirmed = matchingRecords.find(r => ['success', 'captured', 'paid', 'confirmed'].includes((r.payment_status || '').toLowerCase()));
          const pending = matchingRecords.find(r => (r.payment_status || '').toLowerCase() === 'pending');
          const matchedRec = confirmed || pending || matchingRecords[0];

          isEmailDuplicate = true;
          duplicateRecordInfo = matchedRec;

          const isConfirmed = !!confirmed;
          const isFailed = !isConfirmed && ['failed', 'failure', 'cancelled', 'error'].includes((matchedRec.payment_status || '').toLowerCase());

          if (duplicateEmailDisplay) duplicateEmailDisplay.textContent = email;
          if (duplicateStatusBadgeText) {
            duplicateStatusBadgeText.textContent = isConfirmed
              ? '✔ Payment Confirmed'
              : (isFailed ? '⚠ Payment Failed — Retry Available' : '⏳ Payment Pending — Action Required');
          }

          // Update the alert description paragraph dynamically
          const dupDesc = document.getElementById('dup-alert-desc') || emailDuplicateAlert?.querySelector('p');
          if (dupDesc) {
            const appIdSpan = `<strong class="font-mono text-amber-950 font-bold">${safeEscape(matchedRec.registration_id)}</strong>`;
            const emailSpan = `<strong class="font-mono text-amber-950 font-bold">${safeEscape(email)}</strong>`;
            if (isConfirmed) {
              dupDesc.innerHTML = `A registration is already on file for ${emailSpan} (App ID: ${appIdSpan}) with <strong>confirmed payment</strong>. Duplicate entries are not permitted. Click below to view your slip and download your receipt.`;
            } else if (isFailed) {
              dupDesc.innerHTML = `A registration exists for ${emailSpan} (App ID: ${appIdSpan}), but the payment <strong>failed or was cancelled</strong>. Click below to view your registration and <strong>retry the payment</strong> to secure your slot.`;
            } else {
              dupDesc.innerHTML = `You are already registered with ${emailSpan} (App ID: ${appIdSpan}). Your payment is currently <strong>Pending</strong>. Click below to go to your status and <strong>complete the payment</strong> to confirm your registration.`;
            }
          }

          // Update the button label
          const btnGotoStatusLabel = document.getElementById('btn-goto-status-label') || btnGotoStatusFromDuplicate?.querySelector('span');
          if (btnGotoStatusLabel) {
            btnGotoStatusLabel.textContent = isConfirmed
              ? 'View Registration & Download Slip'
              : (isFailed ? 'Go to Status & Retry Payment' : 'Go to Status & Complete Payment');
          }

          if (emailDuplicateAlert) {
            emailDuplicateAlert.classList.remove('hidden');
            emailDuplicateAlert.style.display = 'block';
            try {
              emailDuplicateAlert.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            } catch (err) {}
          }
          if (emailInput) {
            emailInput.classList.add('border-amber-500', 'bg-amber-50/20', 'focus:border-amber-600', 'focus:ring-amber-500/20');
          }
          return true;
        }
      }

      isEmailDuplicate = false;
      duplicateRecordInfo = null;
      if (emailDuplicateAlert) {
        emailDuplicateAlert.classList.add('hidden');
        emailDuplicateAlert.style.display = 'none';
      }
      if (emailInput) {
        emailInput.classList.remove('border-amber-500', 'bg-amber-50/20', 'focus:border-amber-600', 'focus:ring-amber-500/20');
      }
      return false;

    } catch (e) {
      console.warn('Email duplicate check error:', e);
      return false;
    } finally {
      if (emailCheckingSpinner) emailCheckingSpinner.classList.add('hidden');
    }
  }

  let redirectCountdownTimer = null;

  function stopDuplicateRedirectTimer() {
    if (redirectCountdownTimer) {
      clearInterval(redirectCountdownTimer);
      redirectCountdownTimer = null;
    }
    const toast = document.getElementById('dyuti-dup-email-toast');
    if (toast) toast.classList.add('hidden');
  }

  function createDupEmailToast() {
    let existing = document.getElementById('dyuti-dup-email-toast');
    if (existing) return existing;

    const toast = document.createElement('div');
    toast.id = 'dyuti-dup-email-toast';
    toast.className = 'fixed bottom-5 right-5 left-5 sm:left-auto sm:max-w-md z-50 p-5 rounded-2xl bg-[#071A33] border-2 border-amber-400 text-white shadow-2xl animate-fadeIn';
    toast.innerHTML = `
      <div class="flex items-start gap-3">
        <div class="w-9 h-9 rounded-full bg-amber-400/20 border border-amber-400 flex items-center justify-center shrink-0 text-amber-300 mt-0.5">
          <svg class="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="text-[10px] uppercase font-mono font-bold tracking-wider px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/30">Already Registered</span>
            <span id="dup-toast-status" class="text-xs font-semibold text-amber-200">Payment Pending</span>
          </div>
          <div class="text-sm font-bold text-white leading-tight">
            <span id="dup-toast-email" class="break-all font-mono text-amber-300"></span><span id="dup-toast-regid" class="text-slate-300 font-mono text-xs"></span>
          </div>
          <p class="text-xs text-slate-300 mt-1 leading-normal">
            You are already registered with this email. Redirecting to your Status page in <strong id="dup-toast-timer" class="text-amber-400 font-mono font-bold">3s</strong>...
          </p>
          <div class="mt-3 flex items-center gap-2">
            <button type="button" id="dup-toast-btn-go" class="flex-1 py-2 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5">
              <span>View Status Now</span>
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
            </button>
            <button type="button" id="dup-toast-btn-cancel" class="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors border border-slate-700 cursor-pointer">
              Use Other Email
            </button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(toast);
    return toast;
  }

  function promptDuplicateRedirect(record, email) {
    if (!record) return;
    stopDuplicateRedirectTimer();

    if (emailDuplicateAlert) {
      emailDuplicateAlert.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    const isPaid = ['success', 'captured', 'paid', 'confirmed'].includes((record.payment_status || '').toLowerCase());
    const regId = record.registration_id || '';
    const statusLabel = isPaid ? '✔ Payment Confirmed' : '⏳ Payment Pending';

    let secondsLeft = 3;
    const toast = createDupEmailToast();
    toast.querySelector('#dup-toast-email').textContent = email;
    toast.querySelector('#dup-toast-regid').textContent = regId ? ` (${regId})` : '';
    toast.querySelector('#dup-toast-status').textContent = statusLabel;
    toast.querySelector('#dup-toast-timer').textContent = `${secondsLeft}s`;
    toast.classList.remove('hidden');

    const btnGo = toast.querySelector('#dup-toast-btn-go');
    const btnCancel = toast.querySelector('#dup-toast-btn-cancel');

    if (btnGo) {
      btnGo.onclick = () => {
        stopDuplicateRedirectTimer();
        if (typeof window.dyutiSwitchToStatus === 'function') {
          window.dyutiSwitchToStatus(record);
        }
      };
    }

    if (btnCancel) {
      btnCancel.onclick = () => {
        stopDuplicateRedirectTimer();
        if (emailInput) {
          emailInput.value = '';
          emailInput.focus();
        }
        isEmailDuplicate = false;
        duplicateRecordInfo = null;
        if (emailDuplicateAlert) {
          emailDuplicateAlert.classList.add('hidden');
          emailDuplicateAlert.style.display = 'none';
        }
        if (emailInput) {
          emailInput.classList.remove('border-amber-500', 'bg-amber-50/20');
        }
      };
    }

    redirectCountdownTimer = setInterval(() => {
      secondsLeft--;
      const timerEl = toast.querySelector('#dup-toast-timer');
      if (timerEl) timerEl.textContent = `${secondsLeft}s`;
      if (secondsLeft <= 0) {
        stopDuplicateRedirectTimer();
        if (typeof window.dyutiSwitchToStatus === 'function') {
          window.dyutiSwitchToStatus(record);
        }
      }
    }, 1000);
  }

  if (emailInput) {
    emailInput.addEventListener('input', () => {
      clearTimeout(emailCheckTimer);
      stopDuplicateRedirectTimer();
      emailCheckTimer = setTimeout(async () => {
        const isDup = await verifyEmailNotRegistered(emailInput.value);
        if (isDup && duplicateRecordInfo) {
          promptDuplicateRedirect(duplicateRecordInfo, emailInput.value.trim());
        }
      }, 600);
    });

    emailInput.addEventListener('blur', async () => {
      clearTimeout(emailCheckTimer);
      const isDup = await verifyEmailNotRegistered(emailInput.value);
      if (isDup && duplicateRecordInfo) {
        promptDuplicateRedirect(duplicateRecordInfo, emailInput.value.trim());
      }
    });
  }

  if (btnGotoStatusFromDuplicate) {
    btnGotoStatusFromDuplicate.addEventListener('click', () => {
      stopDuplicateRedirectTimer();
      const email = emailInput?.value.trim() || '';
      const targetQuery = duplicateRecordInfo || email;

      if (typeof window.dyutiSwitchToStatus === 'function') {
        window.dyutiSwitchToStatus(targetQuery);
      } else {
        const q = duplicateRecordInfo?.registration_id || email;
        window.location.href = window.location.pathname + '?tab=status&check_status=' + encodeURIComponent(q) + '#status';
      }
    });
  }

  if (btnDuplicateChangeEmail) {
    btnDuplicateChangeEmail.addEventListener('click', () => {
      stopDuplicateRedirectTimer();
      if (emailInput) {
        emailInput.value = '';
        emailInput.focus();
      }
      isEmailDuplicate = false;
      duplicateRecordInfo = null;
      if (emailDuplicateAlert) {
        emailDuplicateAlert.classList.add('hidden');
        emailDuplicateAlert.style.display = 'none';
      }
      if (emailInput) {
        emailInput.classList.remove('border-amber-500', 'bg-amber-50/20');
      }
    });
  }

  // 4. Form Submit (Proceed to Review Step)
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = document.getElementById('reg-title')?.value || 'Dr.';
    const name = document.getElementById('reg-name')?.value.trim() || '';
    const designation = document.getElementById('reg-designation')?.value.trim() || '';
    const gender = document.getElementById('reg-gender')?.value || '';
    const organization = document.getElementById('reg-organization')?.value.trim() || '';
    const discipline = document.getElementById('reg-discipline')?.value.trim() || '';
    const address = document.getElementById('reg-address')?.value.trim() || '';
    const pincode = document.getElementById('reg-pincode')?.value.trim() || '';
    const phone = document.getElementById('reg-phone')?.value.trim() || '';
    const email = document.getElementById('reg-email')?.value.trim() || '';

    const foodRadio = form.querySelector('input[name="foodPreference"]:checked');
    const foodPreference = foodRadio ? foodRadio.value : '';

    const accomRadio = form.querySelector('input[name="requireAccommodation"]:checked');
    const requireAccommodation = accomRadio ? accomRadio.value : '';

    const paperRadio = form.querySelector('input[name="isPresentingPaper"]:checked');
    const isPresentingPaper = paperRadio ? paperRadio.value : '';

    const participationRadio = form.querySelector('input[name="participationType"]:checked');
    const participationType = participationRadio ? participationRadio.value : '';

    const transactionRef = document.getElementById('reg-transaction-ref')?.value.trim() || '';

    // Validation checks matching Registration.tsx
    let error = null;
    if (!title) error = 'Please select your Title.';
    else if (!name) error = 'Please enter your full Name as it should appear on the certificate.';
    else if (!designation) error = 'Please enter your academic or professional Designation.';
    else if (!gender) error = 'Please select your Gender.';
    else if (!organization) error = 'Please provide the name of your representing Organization / College / Institution.';
    else if (!discipline) error = 'Please specify your Discipline (e.g., Social Work, Economics, Public Health).';
    else if (!address) error = 'Please provide your complete Address for Communication.';
    else if (!pincode) error = 'Please provide your PIN / Postal Code.';
    else if (!phone) error = 'Please enter a valid Contact / Mobile Number.';
    else if (!email || !email.includes('@')) error = 'Please enter a valid Email Address for registration correspondence.';
    else if (!foodPreference) error = 'Food Preference is a required question. Please choose your preference.';
    else if (!isPresentingPaper) error = 'Please specify whether you are presenting a paper in the conference.';
    else if (!participationType) error = 'Please select your Purpose of Participation (Regular Participant, Idea Pitch, or Stall / Exhibition).';

    if (error) {
      if (formErrorMsg) formErrorMsg.textContent = error;
      if (formErrorBox) {
        formErrorBox.classList.remove('hidden');
        formErrorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    // Prevent proceeding if email is already registered
    if (isEmailDuplicate || (await verifyEmailNotRegistered(email))) {
      stopDuplicateRedirectTimer();
      const regId = duplicateRecordInfo?.registration_id ? ` (${duplicateRecordInfo.registration_id})` : '';
      if (formErrorMsg) {
        formErrorMsg.textContent = `The email "${email}" is already registered${regId}. Redirecting to your registration status...`;
      }
      if (formErrorBox) {
        formErrorBox.classList.remove('hidden');
        formErrorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      if (emailDuplicateAlert) {
        emailDuplicateAlert.classList.remove('hidden');
      }
      setTimeout(() => {
        if (typeof window.dyutiSwitchToStatus === 'function') {
          window.dyutiSwitchToStatus(duplicateRecordInfo || email);
        }
      }, 700);
      return;
    }

    if (isCooloffActive(email, phone)) {
      renderCooloffUI();
      const coolData = getCooloffData();
      const remainingSec = Math.max(0, Math.floor((coolData.cooloffUntil - Date.now()) / 1000));
      const m = Math.floor(remainingSec / 60);
      const s = remainingSec % 60;
      if (formErrorMsg) formErrorMsg.textContent = `A mandatory 15-minute cool-off period is active for this registration attempt. Please wait ${m}m ${s}s before retrying.`;
      if (formErrorBox) {
        formErrorBox.classList.remove('hidden');
        formErrorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    if (formErrorBox) formErrorBox.classList.add('hidden');

    // Populate Step 2 Review View
    const selectedCat = categories[currentCategoryKey] || categories.student;

    const revFullName = document.getElementById('rev-fullname');
    if (revFullName) revFullName.textContent = `${title} ${name}`;

    const revDesig = document.getElementById('rev-designation');
    if (revDesig) revDesig.textContent = designation;

    const revGender = document.getElementById('rev-gender');
    if (revGender) revGender.textContent = gender;

    const revOrg = document.getElementById('rev-organization');
    if (revOrg) revOrg.textContent = organization;

    const revDisc = document.getElementById('rev-discipline');
    if (revDisc) revDisc.textContent = discipline;

    const revAddr = document.getElementById('rev-address');
    if (revAddr) revAddr.textContent = address;

    const revPin = document.getElementById('rev-pincode');
    if (revPin) revPin.textContent = `PIN: ${pincode}`;

    const revPhone = document.getElementById('rev-phone');
    if (revPhone) revPhone.textContent = phone;

    const revEmail = document.getElementById('rev-email');
    if (revEmail) revEmail.textContent = email;

    const revFood = document.getElementById('rev-food');
    if (revFood) revFood.textContent = foodPreference === 'veg' ? 'Vegetarian' : 'Non-Vegetarian';

    const revPaper = document.getElementById('rev-paper');
    if (revPaper) {
      revPaper.textContent = isPresentingPaper === 'yes' ? 'Yes (Author / Presenter)' : 'No (Delegate)';
    }

    const revParticipation = document.getElementById('rev-participation');
    if (revParticipation) {
      if (participationType === 'idea_pitch') {
        revParticipation.textContent = 'Idea Pitch Participant';
      } else if (participationType === 'stall') {
        revParticipation.textContent = 'Stall / Exhibition Participant';
      } else {
        revParticipation.textContent = 'Regular Participant';
      }
    }

    const revCategory = document.getElementById('rev-category');
    if (revCategory) revCategory.textContent = selectedCat.label;

    const revFee = document.getElementById('rev-fee');
    if (revFee) revFee.textContent = selectedCat.fee;

    const revPaymentBadge = document.getElementById('rev-payment-badge');
    if (revPaymentBadge) {
      if (currentPaymentMode === 'online') {
        revPaymentBadge.innerHTML = `
          <span class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border-2 border-emerald-300 text-emerald-900 font-mono text-xs sm:text-sm font-bold">
            <svg class="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/></svg>
            Online Payment Gateway (Instant Confirmation)
          </span>
        `;
      } else {
        revPaymentBadge.innerHTML = `
          <span class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-100 border-2 border-slate-300 text-slate-900 font-mono text-xs sm:text-sm font-bold">
            <svg class="w-4 h-4 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
            Direct Bank Wire Transfer (NEFT / RTGS)
          </span>
        `;
      }
    }

    const revUtrWrapper = document.getElementById('rev-utr-wrapper');
    const revUtr = document.getElementById('rev-utr');
    if (revUtrWrapper && revUtr) {
      if (currentPaymentMode === 'bank_transfer' && transactionRef) {
        revUtr.textContent = transactionRef;
        revUtrWrapper.classList.remove('hidden');
      } else {
        revUtrWrapper.classList.add('hidden');
      }
    }

    if (agreeTermsCheckbox) agreeTermsCheckbox.checked = true;
    if (reviewErrorBox) reviewErrorBox.classList.add('hidden');

    updateButtonLabels();
    setStep('review');

    // Start background creation of Vortexx payment order immediately so there is zero delay on Step 2
    if (currentPaymentMode === 'online') {
      startPaymentPreload();
    }
  });

  // Background Preloading & Instant Gateway Execution State (reset)
  preloadedPayment = {
    hash: '',
    promise: null,
    url: null,
    errorMessage: null
  };

  function getOrderPayload() {
    const title = document.getElementById('reg-title')?.value || 'Dr.';
    const name = document.getElementById('reg-name')?.value.trim() || 'Participant';
    const phone = document.getElementById('reg-phone')?.value.trim() || '';
    const email = document.getElementById('reg-email')?.value.trim() || '';
    const selectedCat = categories[currentCategoryKey] || categories.student;
    const returnUrl = window.location.origin + window.location.pathname;

    const isTest = isTestRegistrationPage ||
      window.__DYUTI_TEST_MODE__ === true ||
      window.location.href.toLowerCase().includes('test_registration') ||
      document.getElementById('test-gateway-banner') !== null ||
      document.querySelector('[data-fee="1"]') !== null;

    const amountToSend = isTest ? 1 : ((typeof window.__DYUTI_TEST_AMOUNT__ === 'number' && window.__DYUTI_TEST_AMOUNT__ > 0)
      ? window.__DYUTI_TEST_AMOUNT__
      : selectedCat.amount);

    return {
      customer_name: `${title} ${name}`.trim(),
      name: `${title} ${name}`.trim(),
      customer_email: email.trim(),
      email: email.trim(),
      customer_mobile: phone.trim(),
      mobile: phone.trim(),
      amount: amountToSend,
      currency: 'INR',
      redirect_url: returnUrl
    };
  }

  // Helper to call backend APIs across subdirectories (such as /rcss/) and domain root
  async function dispatchApi(filename, payload) {
    const cleanName = filename.replace(/^\/?api\//, '');
    const currentPath = window.location.pathname;
    const baseDir = currentPath.substring(0, currentPath.lastIndexOf('/')).replace(/\/$/, '');

    const candidates = [
      `api/${cleanName}`,
      baseDir ? `${baseDir}/api/${cleanName}` : null,
      `/rcss/api/${cleanName}`,
      `/api/${cleanName}`
    ].filter(Boolean);

    const uniqueCandidates = [...new Set(candidates)];
    for (const endpoint of uniqueCandidates) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.status === 404) continue;
        return await res.json();
      } catch (err) {
        // Try next candidate
      }
    }
    return null;
  }
  window.dyutiDispatchApi = dispatchApi;

  async function fetchPaymentUrl(orderData) {
    // Determine the correct API path based on where the page is hosted
    const currentPath = window.location.pathname;
    // Build base dir: e.g. '/rcss' from '/rcss/registration.html'
    const baseDir = currentPath.substring(0, currentPath.lastIndexOf('/')).replace(/\/+$/, '') || '';

    // Single canonical endpoint first (relative to current page), then absolute fallbacks
    const endpoints = [
      baseDir ? (baseDir + '/api/create_payment_order.php') : null,
      'api/create_payment_order.php',
      '/rcss/api/create_payment_order.php',
      '/api/create_payment_order.php',
      baseDir ? (baseDir + '/api/create_payment_order') : null,
      'api/create_payment_order',
      '/api/create_payment_order'
    ].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i); // deduplicate

    let lastError = 'Payment gateway is unavailable. Please try again in a moment.';

    for (const endpoint of endpoints) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(orderData)
        });

        if (res.status === 404) continue;

        const text = await res.text();
        let json = null;
        try {
          json = JSON.parse(text);
        } catch (parseErr) {
          console.warn('Non-JSON from ' + endpoint + ':', text.substring(0, 200));
          continue;
        }

        if (json && (json.cooloff || res.status === 429)) {
          if (typeof startCooloffPeriod === 'function') {
            startCooloffPeriod(json.cooloff_remaining_seconds || 900, orderData.email, orderData.mobile);
          }
          const err = new Error(json.message || 'A 15-minute cool-off period is currently active.');
          err.cooloff = true;
          err.cooloff_remaining_seconds = json.cooloff_remaining_seconds || 900;
          throw err;
        }

        if (json && (json.status === 'success' || json.success === true)) {
          const url = (json.data && json.data.payment_url) || json.payment_url || json.paymentUrl || json.url;
          if (url) return url;
        }

        // Gateway returned an error message — record it and try next endpoint
        if (json && json.message) {
          lastError = json.message;
        }
      } catch (err) {
        console.warn('Endpoint failed (' + endpoint + '):', err.message || err);
      }
    }

    throw new Error(lastError);
  }
  window.dyutiFetchPaymentUrl = fetchPaymentUrl;

  function submitPaymentFormDirect(orderData) {
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = 'api/create_payment_order.php';
    form.style.display = 'none';

    const cleanPayload = {
      ...orderData,
      redirect: 'true'
    };

    for (const [k, v] of Object.entries(cleanPayload)) {
      if (v !== undefined && v !== null && typeof v !== 'function') {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = k;
        input.value = typeof v === 'object' ? JSON.stringify(v) : String(v);
        form.appendChild(input);
      }
    }

    document.body.appendChild(form);
    form.submit();
  }
  window.dyutiSubmitPaymentFormDirect = submitPaymentFormDirect;

  function startPaymentPreload() {
    if (currentPaymentMode !== 'online') return;
    const orderData = getOrderPayload();
    // Only preload if we have valid email and mobile
    if (!orderData.email || !orderData.mobile) return;

    if (!window.__DYUTI_PENDING_REG_ID__) {
      const randomCode = Math.floor(100000 + Math.random() * 900000);
      window.__DYUTI_PENDING_REG_ID__ = `DYUTI27-ONLINE-${randomCode}`;
    }
    orderData.registration_id = window.__DYUTI_PENDING_REG_ID__;
    orderData.order_id = window.__DYUTI_PENDING_REG_ID__;

    const hash = orderData.email + '|' + orderData.mobile + '|' + orderData.amount;
    // Only skip if we already have a successful URL cached for the same data
    if (preloadedPayment.hash === hash && preloadedPayment.url) {
      return;
    }

    // Reset — always start fresh (don't cache failed promises)
    preloadedPayment = {
      hash: hash,
      url: null,
      errorMessage: null,
      promise: null
    };

    preloadedPayment.promise = fetchPaymentUrl(orderData)
      .then(function (url) {
        preloadedPayment.url = url;
        preloadedPayment.promise = null; // clear promise once resolved
        return url;
      })
      .catch(function (err) {
        // On failure, clear the promise so confirm-submit retries from scratch
        preloadedPayment.promise = null;
        preloadedPayment.errorMessage = err.message;
        console.warn('Preload failed — will retry on submit:', err.message);
      });
  }

  // Double-submission protection and UI state recovery
  let isSubmitting = false;

  function resetSubmitButtonState() {
    isSubmitting = false;
    if (btnConfirmSubmit) {
      btnConfirmSubmit.disabled = false;
      btnConfirmSubmit.classList.remove('opacity-80', 'opacity-75', 'cursor-wait', 'cursor-not-allowed');
    }
    updateButtonLabels();
  }

  // Restore button if navigated back via browser Back/Forward Cache (bfcache)
  window.addEventListener('pageshow', (event) => {
    resetSubmitButtonState();
    preloadedPayment = { hash: '', promise: null, url: null, errorMessage: null };
  });

  // 5. Back to Form button in Step 2
  if (btnBackToForm) {
    btnBackToForm.addEventListener('click', () => {
      resetSubmitButtonState();
      preloadedPayment = { hash: '', promise: null, url: null, errorMessage: null };
      setStep('form');
    });
  }

  // 6. Confirm & Submit in Step 2
  if (btnConfirmSubmit) {
    btnConfirmSubmit.addEventListener('click', async () => {
      if (isSubmitting) return; // Prevent double clicking

      const email = document.getElementById('reg-email')?.value.trim() || '';
      const phone = document.getElementById('reg-phone')?.value.trim() || '';

      if (isEmailDuplicate) {
        const dupId = duplicateRecordInfo?.registration_id ? ` (Application ID: ${duplicateRecordInfo.registration_id})` : '';
        if (reviewErrorMsg) {
          reviewErrorMsg.textContent = `The email "${email}" is already registered${dupId}. Duplicate entries are not permitted. Please check your registration details in the Status section.`;
        }
        if (reviewErrorBox) {
          reviewErrorBox.classList.remove('hidden');
          reviewErrorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      if (isCooloffActive(email, phone)) {
        renderCooloffUI();
        const coolData = getCooloffData();
        const remainingSec = Math.max(0, Math.floor((coolData.cooloffUntil - Date.now()) / 1000));
        const m = Math.floor(remainingSec / 60);
        const s = remainingSec % 60;
        if (reviewErrorMsg) reviewErrorMsg.textContent = `A mandatory 15-minute cool-off period is active. Please wait ${m}m ${s}s before attempting payment again.`;
        if (reviewErrorBox) {
          reviewErrorBox.classList.remove('hidden');
          reviewErrorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      if (!agreeTermsCheckbox || !agreeTermsCheckbox.checked) {
        if (reviewErrorMsg) reviewErrorMsg.textContent = 'Please check the verification declaration box to confirm your details.';
        if (reviewErrorBox) reviewErrorBox.classList.remove('hidden');
        return;
      }

      isSubmitting = true;

      if (reviewErrorBox) reviewErrorBox.classList.add('hidden');

      const title = document.getElementById('reg-title')?.value || 'Dr.';
      const name = document.getElementById('reg-name')?.value.trim() || 'Participant';
      const designation = document.getElementById('reg-designation')?.value.trim() || '';
      const gender = document.getElementById('reg-gender')?.value || '';
      const organization = document.getElementById('reg-organization')?.value.trim() || 'Rajagiri College';
      const discipline = document.getElementById('reg-discipline')?.value.trim() || '';
      const address = document.getElementById('reg-address')?.value.trim() || '';
      const pincode = document.getElementById('reg-pincode')?.value.trim() || '';
      const accomRadio = form.querySelector('input[name="requireAccommodation"]:checked');
      const requireAccommodation = accomRadio ? accomRadio.value : 'no';
      const foodRadio = form.querySelector('input[name="foodPreference"]:checked');
      const foodPreference = foodRadio ? foodRadio.value : 'veg';
      const paperRadio = form.querySelector('input[name="isPresentingPaper"]:checked');
      const isPresentingPaper = paperRadio ? paperRadio.value : 'no';
      const participationRadio = form.querySelector('input[name="participationType"]:checked');
      const participationType = participationRadio ? participationRadio.value : (currentCategoryKey === 'stall' ? 'stall' : 'regular');

      const selectedCat = categories[currentCategoryKey] || categories.student;

      // Clear any stale retry state so every new form submission is 100% isolated
      try {
        sessionStorage.removeItem('dyuti_retry_reg_id');
        delete window.__DYUTI_RETRY_REG_ID__;
      } catch (e) { }

      // ALWAYS generate a fresh, guaranteed unique Registration ID for every new form submission
      // NEVER overwrite, replace, or reuse another person's registration row
      const randomCode = Math.floor(100000 + Math.random() * 900000);
      const generatedId = (currentPaymentMode === 'online')
        ? (window.__DYUTI_PENDING_REG_ID__ || `DYUTI27-ONLINE-${randomCode}`)
        : `DYUTI27-REG-${randomCode}`;
      window.__DYUTI_PENDING_REG_ID__ = generatedId;

      // Save registration state in sessionStorage before redirect
      const registrationState = {
        regId: generatedId,
        registration_id: generatedId,
        title,
        name,
        full_name: name,
        designation,
        gender,
        organization,
        discipline,
        address,
        pincode,
        phone,
        email,
        requireAccommodation,
        accommodationNotes: document.getElementById('reg-accom-notes')?.value?.trim() || '',
        foodPreference,
        foodDetails: document.getElementById('reg-food-details')?.value?.trim() || '',
        isPresentingPaper,
        paperTitle: document.getElementById('reg-paper-title')?.value?.trim() || '',
        cmtPaperId: document.getElementById('reg-cmt-paper-id')?.value?.trim() || '',
        paperTheme: document.getElementById('reg-paper-theme')?.value?.trim() || '',
        participationType,
        participation_type: participationType,
        categoryKey: currentCategoryKey,
        categoryLabel: selectedCat.label,
        amount: (isTestRegistrationPage || window.__DYUTI_TEST_MODE__ === true) ? 1 : selectedCat.amount,
        feeString: (isTestRegistrationPage || window.__DYUTI_TEST_MODE__ === true) ? '₹ 1' : selectedCat.fee,
        paymentMode: currentPaymentMode,
        payment_mode: currentPaymentMode,
        paymentStatus: 'pending'
      };

      try {
        sessionStorage.setItem('dyuti_pending_registration', JSON.stringify(registrationState));
        localStorage.setItem('dyuti_pending_registration', JSON.stringify(registrationState));
        localStorage.setItem('dyuti_last_reg_id', generatedId);
        localStorage.setItem('dyuti_last_reg_email', email);
        localStorage.setItem('dyuti_last_reg_phone', phone);
        localStorage.setItem('dyuti_last_reg_data', JSON.stringify(registrationState));
        if (email) localStorage.setItem('dyuti_reg_' + email.toLowerCase(), JSON.stringify(registrationState));

        const history = JSON.parse(localStorage.getItem('dyuti_registrations_history') || '[]');
        const filtered = history.filter(h => (h.regId !== generatedId && h.registration_id !== generatedId));
        filtered.unshift(registrationState);
        localStorage.setItem('dyuti_registrations_history', JSON.stringify(filtered.slice(0, 10)));
      } catch (e) {
        console.warn('localStorage not accessible:', e);
      }

      // Pre-save registration to SQL database as a brand new row (never replaces existing entries)
      try {
        const preSaveRes = await dispatchApi('save_registration.php', {
          ...registrationState,
          action: 'new_registration',
          payment_status: 'pending',
          payment_mode: currentPaymentMode
        });
        if (preSaveRes && (preSaveRes.already_registered || preSaveRes.status === 'error')) {
          resetSubmitButtonState();
          if (reviewErrorMsg) {
            reviewErrorMsg.textContent = preSaveRes.message || `The email "${email}" is already registered. Duplicate entries are not permitted. Please check your status.`;
          }
          if (reviewErrorBox) {
            reviewErrorBox.classList.remove('hidden');
            reviewErrorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
          return;
        }
      } catch (e) {
        console.warn('Pre-save registration error:', e);
      }

      // Online payment via Vortexx Payment Gateway
      if (currentPaymentMode === 'online') {
        const orderData = {
          ...getOrderPayload(),
          registration_id: generatedId,
          order_id: generatedId
        };
        const currentHash = orderData.email + '|' + orderData.mobile + '|' + orderData.amount;

        // INSTANT REDIRECTION: If preloaded URL matches current amount, redirect immediately
        if (preloadedPayment.url && preloadedPayment.hash === currentHash) {
          window.location.href = preloadedPayment.url;
          setTimeout(resetSubmitButtonState, 1000);
          return;
        }

        const originalBtnHtml = btnConfirmSubmitLabel ? btnConfirmSubmitLabel.innerHTML : '';
        btnConfirmSubmit.disabled = true;
        btnConfirmSubmit.classList.add('opacity-80', 'cursor-wait');
        if (btnConfirmSubmitLabel) {
          btnConfirmSubmitLabel.innerHTML = `
            <span class="inline-flex items-center gap-2">
              <svg class="animate-spin -ml-1 mr-2 h-5 w-5 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Connecting to Online Gateway...
            </span>
          `;
        }

        let paymentUrl = null;
        let errorMessage = null;

        try {
          if (preloadedPayment.url && preloadedPayment.hash === currentHash) {
            paymentUrl = preloadedPayment.url;
          } else if (preloadedPayment.promise && preloadedPayment.hash === currentHash) {
            // Preload with same amount still in flight — wait for it
            await preloadedPayment.promise;
            if (preloadedPayment.url) {
              paymentUrl = preloadedPayment.url;
            } else {
              paymentUrl = await fetchPaymentUrl(orderData);
            }
          } else {
            // No matching preload or amount changed — call fresh
            paymentUrl = await fetchPaymentUrl(orderData);
          }
        } catch (err) {
          errorMessage = err.message || 'Unable to create payment order. Please verify your details and try again.';
          console.warn('Payment fetch failed:', errorMessage);
        }

        if (paymentUrl) {
          window.location.href = paymentUrl;
          setTimeout(resetSubmitButtonState, 1000);
          return;
        }

        // Direct fallback: submit invisible POST form directly to payment gateway endpoint
        try {
          console.log('Invoking direct form POST payment fallback...');
          submitPaymentFormDirect({
            ...orderData,
            registration_id: generatedId,
            order_id: generatedId
          });
          return;
        } catch (formErr) {
          console.error('Direct form POST failed:', formErr);
        }

        // If order creation failed and fallback failed, display error
        if (!isTestRegistrationPage && window.__DYUTI_TEST_MODE__ !== true) {
          startCooloffPeriod(900, orderData.email, orderData.mobile);
        }
        dispatchApi('save_registration.php', {
          ...registrationState,
          payment_status: 'failed',
          error_message: errorMessage || 'Gateway error'
        }).catch(() => { });

        resetSubmitButtonState();
        if (btnConfirmSubmitLabel) {
          btnConfirmSubmitLabel.innerHTML = originalBtnHtml || `Register &amp; Pay ₹ ${selectedCat.amount.toLocaleString()} Now`;
        }

        if (reviewErrorMsg) {
          reviewErrorMsg.textContent = errorMessage || 'Unable to create payment order. Please verify your details and try again.';
        }
        if (reviewErrorBox) {
          reviewErrorBox.classList.remove('hidden');
          reviewErrorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      // Direct bank wire / offline mode: Save directly to database and send notification
      const bankTxRef = document.getElementById('reg-transaction-ref')?.value?.trim() || registrationState?.transaction_ref || null;
      const bankData = {
        ...registrationState,
        payment_mode: 'bank_transfer',
        payment_status: 'pending',
        transaction_ref: bankTxRef,
        date_time: new Date().toISOString().replace('T', ' ').substring(0, 19)
      };

      dispatchApi('save_registration.php', bankData).catch(e => console.warn('Bank wire DB save error:', e));
      dispatchApi('send_registration_notification.php', bankData).catch(e => console.warn('Bank wire notification error:', e));

      // Populate Step 3 Success View & Printable Receipt
      populateSuccessReceipt({
        title: title,
        full_name: name,
        designation: designation,
        gender: gender,
        organization: organization,
        discipline: discipline,
        address: address,
        pincode: pincode,
        phone: phone,
        email: email,
        food_preference: foodPreference,
        food_details: registrationState?.foodDetails || registrationState?.food_details || '',
        require_accommodation: requireAccommodation,
        accommodation_notes: registrationState?.accommodationNotes || registrationState?.accommodation_notes || '',
        is_presenting_paper: isPresentingPaper,
        paper_title: registrationState?.paperTitle || registrationState?.paper_title || '',
        cmt_paper_id: registrationState?.cmtPaperId || registrationState?.cmt_paper_id || '',
        paper_theme: registrationState?.paperTheme || registrationState?.paper_theme || '',
        participation_type: participationType,
        registration_category: selectedCat.label,
        fee_amount: selectedCat.amount,
        amount: selectedCat.amount,
        payment_mode: 'bank_transfer',
        payment_status: 'pending',
        registration_id: generatedId,
        transaction_ref: 'NEFT / Wire Transfer',
        created_at: new Date().toISOString()
      });

      setStep('success');

      try {
        localStorage.setItem('dyuti_last_reg_id', generatedId);
        localStorage.setItem('dyuti_last_reg_email', email);
      } catch (e) { }
    });
  }

  // 7. Print Receipt button
  if (btnPrintReceipt) {
    btnPrintReceipt.addEventListener('click', () => {
      window.print();
    });
  }

  updateButtonLabels();
}


/* ── 7B. REGISTRATION STATUS TRACKER & VERIFICATION PORTAL ── */
function initRegistrationStatusTracker() {
  const btnPortalCheckStatus = document.getElementById('btn-portal-check-status');
  const btnStatusReturnToForm = document.getElementById('btn-status-return-to-form');
  const modeTabRegister = document.getElementById('mode-tab-register');
  const modeTabStatus = document.getElementById('mode-tab-status');
  const stepIndicator = document.getElementById('portal-step-indicator');
  const stepFormView = document.getElementById('reg-step-form');
  const stepReviewView = document.getElementById('reg-step-review');
  const stepSuccessView = document.getElementById('reg-step-success');
  const statusView = document.getElementById('reg-status-view');

  const statusForm = document.getElementById('status-lookup-form');
  const statusAppIdInput = document.getElementById('status-app-id-input');
  const statusPhoneInput = document.getElementById('status-phone-input');
  const statusInput = document.getElementById('status-search-input');
  const statusSubmitBtn = document.getElementById('btn-submit-status-search');
  const statusRecentWrapper = document.getElementById('status-recent-chip-wrapper');
  const statusRecentChip = document.getElementById('btn-status-recent-chip');
  const recentChipText = document.getElementById('recent-chip-text');
  const statusError = document.getElementById('status-search-error');
  const statusLoading = document.getElementById('status-loading-spinner');
  const statusNotFound = document.getElementById('status-not-found');
  const statusNotFoundMsg = document.getElementById('status-not-found-msg');
  const statusResultsContainer = document.getElementById('status-results-container');
  const btnSwitchToRegister = document.getElementById('btn-status-switch-to-register');
  const btnSuccessCheckStatus = document.getElementById('btn-success-check-status');

  if (!statusView) return;

  function switchMode(mode) {
    if (mode === 'register') {
      if (modeTabRegister && modeTabStatus) {
        modeTabRegister.className = 'flex-1 py-2.5 sm:py-3 px-4 rounded-full font-sans text-xs sm:text-sm font-extrabold transition-all duration-200 flex items-center justify-center gap-2 bg-[#071A33] text-white shadow-md cursor-pointer';
        modeTabStatus.className = 'flex-1 py-2.5 sm:py-3 px-4 rounded-full font-sans text-xs sm:text-sm font-bold text-slate-700 hover:text-slate-950 hover:bg-white/70 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer';
      }

      if (btnPortalCheckStatus) {
        btnPortalCheckStatus.innerHTML = `
          <svg class="w-4 h-4 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span id="btn-portal-check-status-label">Already Registered? Check Your Status</span>
          <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-black bg-amber-200 text-amber-950 ml-1">
            Track Live
          </span>
        `;
      }

      if (stepIndicator) stepIndicator.classList.remove('hidden');
      statusView.classList.add('hidden');

      if (stepSuccessView && !stepSuccessView.classList.contains('hidden')) {
        // preserve success view
      } else if (stepReviewView && !stepReviewView.classList.contains('hidden')) {
        // preserve review view
      } else {
        if (stepFormView) stepFormView.classList.remove('hidden');
      }
    } else {
      if (modeTabRegister && modeTabStatus) {
        modeTabStatus.className = 'flex-1 py-2.5 sm:py-3 px-4 rounded-full font-sans text-xs sm:text-sm font-extrabold transition-all duration-200 flex items-center justify-center gap-2 bg-[#071A33] text-white shadow-md cursor-pointer';
        modeTabRegister.className = 'flex-1 py-2.5 sm:py-3 px-4 rounded-full font-sans text-xs sm:text-sm font-bold text-slate-700 hover:text-slate-950 hover:bg-white/70 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer';
      }

      if (btnPortalCheckStatus) {
        btnPortalCheckStatus.innerHTML = `
          <svg class="w-4 h-4 text-slate-700 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span>Return to Registration Form</span>
        `;
      }

      if (stepIndicator) stepIndicator.classList.add('hidden');
      if (stepFormView) stepFormView.classList.add('hidden');
      if (stepReviewView) stepReviewView.classList.add('hidden');
      if (stepSuccessView) stepSuccessView.classList.add('hidden');
      statusView.classList.remove('hidden');
      statusView.scrollIntoView({ behavior: 'smooth', block: 'start' });

      updateRecentChip();
      if (statusAppIdInput) statusAppIdInput.focus();
      else if (statusInput) statusInput.focus();
    }
  }

  window.dyutiToggleStatusView = function (targetMode) {
    if (typeof targetMode === 'string') {
      switchMode(targetMode);
    } else {
      const isCurrentlyStatus = statusView && !statusView.classList.contains('hidden');
      switchMode(isCurrentlyStatus ? 'register' : 'status');
    }
  };

  if (btnPortalCheckStatus) {
    btnPortalCheckStatus.onclick = function (e) {
      if (e) e.preventDefault();
      window.dyutiToggleStatusView();
    };
  }

  if (btnStatusReturnToForm) {
    btnStatusReturnToForm.onclick = function (e) {
      if (e) e.preventDefault();
      window.dyutiToggleStatusView('register');
    };
  }

  if (modeTabRegister) modeTabRegister.addEventListener('click', () => switchMode('register'));
  if (modeTabStatus) modeTabStatus.addEventListener('click', () => switchMode('status'));

  if (btnSwitchToRegister) {
    btnSwitchToRegister.addEventListener('click', () => switchMode('register'));
  }

  if (btnSuccessCheckStatus) {
    btnSuccessCheckStatus.addEventListener('click', () => {
      const regIdEl = document.getElementById('success-reg-id');
      const regId = regIdEl ? regIdEl.textContent.trim() : '';
      switchMode('status');
      if (regId) {
        if (statusAppIdInput) statusAppIdInput.value = regId;
        if (statusInput) statusInput.value = regId;
        performStatusLookup({ appId: regId, query: regId });
      }
    });
  }

  // Globally exposed status switcher for 1-click status checking from anywhere
  window.dyutiSwitchToStatus = function (query, extraPhoneOrEmail) {
    switchMode('status');
    let targetAppId = '';
    let targetPhone = '';
    let targetEmail = '';
    let targetQuery = '';

    if (query && typeof query === 'object') {
      targetAppId = query.registration_id || query.appId || query.regId || '';
      targetPhone = query.phone || query.mobile || '';
      targetEmail = query.email || '';
      targetQuery = targetAppId || targetPhone || targetEmail;
    } else if (typeof query === 'string') {
      const q = query.trim();
      if (q.includes('@')) {
        targetEmail = q;
        targetPhone = q;
        targetQuery = q;
      } else if (/^DYUTI/i.test(q)) {
        targetAppId = q;
        targetQuery = q;
      } else {
        targetPhone = q;
        targetQuery = q;
      }
      if (extraPhoneOrEmail) {
        if (extraPhoneOrEmail.includes('@')) targetEmail = extraPhoneOrEmail;
        else targetPhone = extraPhoneOrEmail;
      }
    }

    if (statusAppIdInput) statusAppIdInput.value = targetAppId;
    if (statusPhoneInput) statusPhoneInput.value = targetPhone || targetEmail;
    if (statusInput) statusInput.value = targetQuery;

    if (targetQuery || targetAppId || targetPhone || targetEmail) {
      performStatusLookup({
        appId: targetAppId,
        phone: targetPhone,
        email: targetEmail,
        query: targetQuery
      });
    }

    const statusSection = document.getElementById('reg-status-view');
    if (statusSection) {
      statusSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  function updateRecentChip() {
    if (!statusRecentWrapper || !statusRecentChip || !recentChipText) return;
    let recentId = '';
    try {
      recentId = localStorage.getItem('dyuti_last_reg_id') || '';
      if (!recentId) {
        const pending = JSON.parse(sessionStorage.getItem('dyuti_pending_registration') || '{}');
        recentId = pending?.regId || '';
      }
    } catch (e) { }

    if (recentId) {
      recentChipText.textContent = recentId;
      statusRecentWrapper.classList.remove('hidden');
      statusRecentChip.onclick = () => {
        if (statusAppIdInput) statusAppIdInput.value = recentId;
        if (statusInput) statusInput.value = recentId;
        performStatusLookup({ appId: recentId, query: recentId });
      };
    } else {
      statusRecentWrapper.classList.add('hidden');
    }
  }

  // Handle URL hash / query param (e.g. #status or ?tab=status or ?check_status=ID)
  const params = new URLSearchParams(window.location.search);
  const checkStatusParam = params.get('check_status') || params.get('status_query');
  const isStatusTab = window.location.hash === '#status' || params.get('tab') === 'status' || !!checkStatusParam;

  if (isStatusTab) {
    switchMode('status');
    if (checkStatusParam) {
      if (statusAppIdInput) statusAppIdInput.value = checkStatusParam;
      if (statusInput) statusInput.value = checkStatusParam;
      performStatusLookup({ query: checkStatusParam });
    }
  }

  // ── Handle payment gateway return from Retry Payment flow ──
  // When user returns from Vortexx with vortex_transaction_id in URL,
  // update DB (via initRegistrationForm), then auto-load status result.
  const retryReturnTxId = params.get('vortex_transaction_id');
  const retryReturnStatus = params.get('status_code');
  if (retryReturnTxId && String(retryReturnStatus) === '200') {
    // Check if the official receipt screen was activated by the gateway return handler
    setTimeout(() => {
      const succView = document.getElementById('reg-step-success');
      // If the receipt screen is already open, leave it so user can download receipt immediately
      if (succView && !succView.classList.contains('hidden')) {
        return;
      }

      let returnRegId = '';
      try {
        const savedReg = JSON.parse(sessionStorage.getItem('dyuti_pending_registration') || localStorage.getItem('dyuti_pending_registration') || '{}');
        returnRegId = savedReg.regId || savedReg.registration_id || localStorage.getItem('dyuti_last_reg_id') || '';
      } catch (e) { }

      if (returnRegId) {
        switchMode('status');
        if (statusAppIdInput) statusAppIdInput.value = returnRegId;
        if (statusInput) statusInput.value = returnRegId;
        // Brief delay so DB update has time to commit
        setTimeout(() => performStatusLookup({ appId: returnRegId, query: returnRegId }), 1000);
      }
    }, 600);
  }

  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#status') {
      switchMode('status');
    } else if (window.location.hash === '#register' || window.location.hash === '') {
      switchMode('register');
    }
  });

  let isStatusSearching = false;

  if (statusAppIdInput) {
    statusAppIdInput.addEventListener('input', () => {
      if (statusError) statusError.classList.add('hidden');
      if (statusNotFound) statusNotFound.classList.add('hidden');
    });
  }

  if (statusPhoneInput) {
    statusPhoneInput.addEventListener('input', () => {
      if (statusError) statusError.classList.add('hidden');
      if (statusNotFound) statusNotFound.classList.add('hidden');
    });
  }

  if (statusForm) {
    statusForm.addEventListener('submit', (e) => {
      e.preventDefault();
      triggerStatusSearch();
    });
  }

  if (statusSubmitBtn) {
    statusSubmitBtn.addEventListener('click', (e) => {
      // Form submit event handles submission; only trigger if not inside a submitting form
      if (!isStatusSearching) {
        e.preventDefault();
        triggerStatusSearch();
      }
    });
  }

  window.dyutiSubmitStatusSearch = triggerStatusSearch;

  function triggerStatusSearch() {
    if (isStatusSearching) return;

    const appId = statusAppIdInput ? statusAppIdInput.value.trim() : '';
    const phone = statusPhoneInput ? statusPhoneInput.value.trim() : '';
    const legacyQ = statusInput ? statusInput.value.trim() : '';
    const query = appId || phone || legacyQ;

    if (!query) {
      if (statusError) {
        statusError.innerHTML = `
          <div class="flex items-center justify-center gap-2">
            <svg class="w-4 h-4 text-red-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
            <span>Please enter your Application ID or registered Mobile Number / Email.</span>
          </div>
        `;
        statusError.classList.remove('hidden');
        statusError.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      return;
    }
    performStatusLookup({ query, appId, phone });
  }

  async function performStatusLookup(param) {
    if (isStatusSearching) return;
    isStatusSearching = true;

    const appId = (typeof param === 'object' && param.appId) ? param.appId.trim() : (statusAppIdInput ? statusAppIdInput.value.trim() : '');
    const phone = (typeof param === 'object' && param.phone) ? param.phone.trim() : (statusPhoneInput ? statusPhoneInput.value.trim() : '');
    const rawQuery = typeof param === 'string'
      ? param.trim()
      : ((param && param.query) || appId || phone || (statusInput ? statusInput.value.trim() : '')).trim();

    let phoneVal = phone;
    let emailVal = '';
    if (phone.includes('@')) {
      emailVal = phone;
      phoneVal = '';
    } else if (rawQuery.includes('@')) {
      emailVal = rawQuery;
    }

    const payload = {
      query: rawQuery,
      registration_id: appId,
      phone: phoneVal,
      email: emailVal
    };

    const displayTerm = [appId, phone].filter(Boolean).join(' / ') || rawQuery || 'Provided details';

    if (statusError) statusError.classList.add('hidden');
    if (statusNotFound) statusNotFound.classList.add('hidden');
    if (statusResultsContainer) statusResultsContainer.innerHTML = '';
    if (statusLoading) statusLoading.classList.remove('hidden');

    if (statusSubmitBtn) {
      statusSubmitBtn.disabled = true;
      statusSubmitBtn.classList.add('opacity-75', 'cursor-wait');
    }

    let records = [];
    let cooloffInfo = null;
    let serverErrorMessage = '';

    try {
      const candidates = [
        'api/check_registration_status.php',
        '/rcss/api/check_registration_status.php',
        '../api/check_registration_status.php',
        '/api/check_registration_status.php',
        'https://dyuti.in/rcss/api/check_registration_status.php',
        'api/check_registration_status',
        '/api/check_registration_status'
      ];

      let apiResponse = null;
      for (const endpoint of candidates) {
        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(payload)
          });
          if (res.status === 404) continue;

          let parsedData = null;
          try {
            parsedData = await res.json();
          } catch (jsonErr) {
            // Not valid JSON (e.g. 500 error page or HTML 404)
          }

          if (parsedData && parsedData.status === 'success') {
            apiResponse = parsedData;
            break;
          } else if (parsedData && parsedData.message) {
            serverErrorMessage = parsedData.message;
          } else if (!res.ok) {
            serverErrorMessage = `Database API returned HTTP ${res.status}.`;
          }
        } catch (err) {
          // Network error or endpoint unreachable
        }
      }

      if (apiResponse && apiResponse.found && Array.isArray(apiResponse.records)) {
        records = apiResponse.records;
        cooloffInfo = apiResponse.cooloff;
      }

      // If database search returns no records, clean up stale local storage so phantom test IDs do not linger
      if (records.length === 0) {
        try {
          if (appId && (localStorage.getItem('dyuti_last_reg_id') === appId || sessionStorage.getItem('dyuti_retry_reg_id') === appId)) {
            localStorage.removeItem('dyuti_last_reg_id');
            localStorage.removeItem('dyuti_last_reg_data');
            sessionStorage.removeItem('dyuti_pending_registration');
            sessionStorage.removeItem('dyuti_retry_reg_id');
            if (statusRecentWrapper) statusRecentWrapper.classList.add('hidden');
          }
        } catch (e) { }
      }

    } catch (err) {
      console.warn('Status lookup error:', err);
    } finally {
      isStatusSearching = false;
      if (statusLoading) statusLoading.classList.add('hidden');
      if (statusSubmitBtn) {
        statusSubmitBtn.disabled = false;
        statusSubmitBtn.classList.remove('opacity-75', 'cursor-wait');
      }
    }

    if (records.length === 0) {
      if (serverErrorMessage) {
        if (statusError) {
          statusError.innerHTML = `
            <div class="flex items-start gap-2.5 text-left">
              <svg class="w-5 h-5 text-red-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
              <div>
                <strong class="block font-bold">Database Server Notice:</strong>
                <span>${escapeHtml(serverErrorMessage)}</span>
              </div>
            </div>
          `;
          statusError.classList.remove('hidden');
          statusError.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        return;
      }

      if (statusNotFound) {
        if (statusNotFoundMsg) {
          statusNotFoundMsg.textContent = `We could not find any active delegate registration matching "${displayTerm}". Please double-check your Application ID or registered Mobile Number.`;
        }
        statusNotFound.classList.remove('hidden');
        statusNotFound.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } else if (statusError) {
        statusError.textContent = `No record found matching "${displayTerm}".`;
        statusError.classList.remove('hidden');
      }
      return;
    }

    renderStatusResults(records, cooloffInfo);
    if (statusResultsContainer) {
      statusResultsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function renderStatusResults(records, cooloffInfo) {
    if (!statusResultsContainer) return;
    statusResultsContainer.innerHTML = '';

    // Priority Rule:
    // 1. If payment is success/confirmed: DO NOT show pending status! Show ONLY the confirmed record.
    // 2. If payment is pending: show that pending status only (latest active attempt).
    const confirmed = records.filter(r => ['success', 'confirmed', 'paid', 'captured'].includes(String(r.payment_status || '').toLowerCase()));
    const pending = records.filter(r => String(r.payment_status || '').toLowerCase() === 'pending');

    let displayRecords = records;
    if (confirmed.length > 0) {
      displayRecords = confirmed;
    } else if (pending.length > 0) {
      displayRecords = [pending[0]];
    } else if (records.length > 0) {
      displayRecords = [records[0]];
    }

    displayRecords.forEach((rec) => {
      const card = document.createElement('div');
      card.className = 'p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-slate-50 border-2 border-slate-200/90 shadow-md space-y-6 animate-fadeIn';

      const stLower = String(rec.payment_status || '').toLowerCase();
      const isSuccess = ['success', 'confirmed', 'paid', 'captured'].includes(stLower);
      const isFailed = stLower === 'failed';
      const isBankPending = rec.payment_mode === 'bank_transfer' && !isSuccess;

      let badgeHtml = '';
      let statusAlertHtml = '';

      if (isSuccess) {
        badgeHtml = `
          <span class="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-50 border-2 border-emerald-400 text-emerald-900 font-mono text-xs sm:text-sm font-black uppercase tracking-wider">
            <svg class="w-4 h-4 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>
            Registration Confirmed &bull; Payment Verified
          </span>
        `;
        statusAlertHtml = `
          <div class="p-4 rounded-xl bg-emerald-50/80 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-sans flex items-start gap-2.5">
            <svg class="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            <div>
              <strong>Your registration is active and officially verified.</strong> An official confirmation and payment voucher have been issued. Present your Registration ID at the conference check-in desk at Rajagiri.
            </div>
          </div>
        `;
      } else if (isBankPending) {
        badgeHtml = `
          <span class="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-amber-50 border-2 border-amber-400 text-amber-900 font-mono text-xs sm:text-sm font-black uppercase tracking-wider">
            <svg class="w-4 h-4 text-amber-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            Bank Wire Received &bull; Secretariat Verification Pending
          </span>
        `;
        statusAlertHtml = `
          <div class="p-4 rounded-xl bg-amber-50/80 border border-amber-200 text-amber-900 text-xs sm:text-sm font-sans flex items-start gap-2.5">
            <svg class="w-5 h-5 text-amber-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            <div>
              <strong>Bank wire transfer record is under administrative audit.</strong> Once the secretariat verifies your UTR / transaction credit, your status will update to Confirmed.
            </div>
          </div>
        `;
      } else if (isFailed) {
        badgeHtml = `
          <span class="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-red-50 border-2 border-red-400 text-red-900 font-mono text-xs sm:text-sm font-black uppercase tracking-wider">
            <svg class="w-4 h-4 text-red-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
            Payment Incomplete / Failed
          </span>
        `;
        statusAlertHtml = `
          <div class="p-4 rounded-xl bg-red-50/80 border border-red-200 text-red-900 text-xs sm:text-sm font-sans flex items-start gap-2.5">
            <svg class="w-5 h-5 text-red-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
            <div>
              <strong>Your previous payment attempt was not completed.</strong> Click <strong>"Retry Payment Now"</strong> below to try again. Your registration details are saved — only the payment step needs to be completed. A 15-minute cool-off period applies between retries.
            </div>
          </div>
        `;
      } else {
        badgeHtml = `
          <span class="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-orange-50 border-2 border-orange-400 text-orange-900 font-mono text-xs sm:text-sm font-black uppercase tracking-wider">
            <svg class="w-4 h-4 text-orange-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            Payment Pending — Action Required
          </span>
        `;
        statusAlertHtml = `
          <div class="p-4 rounded-xl bg-orange-50/80 border border-orange-200 text-orange-900 text-xs sm:text-sm font-sans flex items-start gap-2.5">
            <svg class="w-5 h-5 text-orange-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            <div>
              <strong>Registration recorded — payment is still pending.</strong> Your slot is not confirmed until payment is completed. Click <strong>"Complete Payment Now"</strong> below to proceed to the payment gateway and secure your registration.
            </div>
          </div>
        `;
      }

      const catLower = String(rec.registration_category || '').toLowerCase();
      const defaultFee = (catLower.includes('scholar') || catLower.includes('stall') || catLower.includes('faculty') || catLower.includes('corporate')) ? '₹ 1,000' : '₹ 750';
      const formattedFee = rec.fee_amount ? `₹ ${parseFloat(rec.fee_amount).toLocaleString()}` : defaultFee;
      const createdDate = rec.created_at ? new Date(rec.created_at).toLocaleString() : 'Recent';

      card.innerHTML = `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-3">
          <div>
            <span class="text-xs uppercase font-mono font-bold text-slate-500 block mb-0.5">Registration Reference</span>
            <div class="flex items-center gap-2">
              <span class="font-mono text-lg sm:text-2xl font-black text-[#071A33]">${escapeHtml(rec.registration_id)}</span>
              <button type="button" class="btn-copy-regid p-1 text-slate-400 hover:text-slate-700 transition-colors" title="Copy ID">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
              </button>
            </div>
          </div>
          <div class="self-start sm:self-center">
            ${badgeHtml}
          </div>
        </div>

        ${statusAlertHtml}

        <!-- Participant Details Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs sm:text-sm font-sans">
          <div class="p-3 bg-white rounded-xl border border-slate-200/80">
            <span class="text-slate-500 uppercase font-bold text-[11px] block">Delegate Name</span>
            <strong class="text-slate-900 font-bold text-base block mt-0.5">${escapeHtml(rec.title || '')} ${escapeHtml(rec.full_name || '')}</strong>
            <span class="text-slate-600 text-xs block">${escapeHtml(rec.designation || 'Participant')}</span>
          </div>

          <div class="p-3 bg-white rounded-xl border border-slate-200/80">
            <span class="text-slate-500 uppercase font-bold text-[11px] block">Institution / Organization</span>
            <strong class="text-slate-900 font-bold block mt-0.5 break-words">${escapeHtml(rec.organization || 'Rajagiri College')}</strong>
            <span class="text-slate-600 text-xs block">${escapeHtml(rec.discipline || 'Social Work')}</span>
          </div>

          <div class="p-3 bg-white rounded-xl border border-slate-200/80">
            <span class="text-slate-500 uppercase font-bold text-[11px] block">Registration Category & Fee</span>
            <strong class="text-slate-900 font-bold block mt-0.5">${escapeHtml(rec.registration_category || 'UG / PG Student')}</strong>
            <span class="text-[#071A33] font-mono font-black text-sm block">${formattedFee}</span>
          </div>

          <div class="p-3 bg-white rounded-xl border border-slate-200/80">
            <span class="text-slate-500 uppercase font-bold text-[11px] block">Contact Number</span>
            <strong class="text-slate-900 font-mono font-bold block mt-0.5">${escapeHtml(rec.phone || 'N/A')}</strong>
          </div>

          <div class="p-3 bg-white rounded-xl border border-slate-200/80">
            <span class="text-slate-500 uppercase font-bold text-[11px] block">Email Address</span>
            <strong class="text-slate-900 font-mono font-bold block mt-0.5 break-all">${escapeHtml(rec.email || 'N/A')}</strong>
          </div>

          <div class="p-3 bg-white rounded-xl border border-slate-200/80">
            <span class="text-slate-500 uppercase font-bold text-[11px] block">Payment Mode & Ref</span>
            <strong class="text-slate-900 font-bold block mt-0.5">${rec.payment_mode === 'bank_transfer' ? 'Direct Bank Wire (NEFT)' : 'Online Payment Gateway'}</strong>
            <span class="text-slate-600 font-mono text-xs block break-all">Ref: ${escapeHtml(rec.transaction_ref || rec.payment_order_id || 'Pending')}</span>
          </div>

          <div class="p-3 bg-white rounded-xl border border-slate-200/80">
            <span class="text-slate-500 uppercase font-bold text-[11px] block">Food & Accommodation</span>
            <strong class="text-slate-900 font-bold block mt-0.5">Food: ${rec.food_preference === 'veg' ? 'Vegetarian' : 'Non-Vegetarian'}</strong>
            <span class="text-slate-600 text-xs block">Accom: ${rec.require_accommodation === 'yes' ? 'Requested' : 'Self-arranged'}</span>
          </div>

          <div class="p-3 bg-white rounded-xl border border-slate-200/80">
            <span class="text-slate-500 uppercase font-bold text-[11px] block">Paper Presentation</span>
            <strong class="text-slate-900 font-bold block mt-0.5">${rec.is_presenting_paper === 'yes' ? 'Author / Presenter' : 'Delegate Participant'}</strong>
          </div>

          <div class="p-3 bg-white rounded-xl border border-slate-200/80">
            <span class="text-slate-500 uppercase font-bold text-[11px] block">Participation Purpose</span>
            <strong class="text-slate-900 font-bold block mt-0.5">${rec.participation_type === 'idea_pitch' ? 'Idea Pitch Participant' : (rec.participation_type === 'stall' ? 'Stall / Exhibition Participant' : 'Regular Participant')}</strong>
          </div>

          <div class="p-3 bg-white rounded-xl border border-slate-200/80">
            <span class="text-slate-500 uppercase font-bold text-[11px] block">Registered On</span>
            <strong class="text-slate-700 font-mono text-xs block mt-0.5">${createdDate}</strong>
          </div>
        </div>

        <!-- Card Action Buttons -->
        <div class="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 no-print">
          <div class="flex flex-wrap items-center gap-2.5">
            ${(!isSuccess && rec.payment_mode !== 'bank_transfer') ? `
              <button type="button" class="btn-card-retry inline-flex items-center gap-2 px-6 py-2.5 rounded-full font-sans font-extrabold text-xs sm:text-sm transition-all cursor-pointer shadow-lg hover:scale-[1.03] active:scale-98 ${isFailed ? 'bg-red-600 hover:bg-red-700 text-white ring-2 ring-red-400/50' : 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-slate-950 font-black ring-2 ring-orange-400/50'}">
                <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/></svg>
                <span>${isFailed ? 'Pay Again / Retry Payment (' + formattedFee + ')' : 'Pay Now / Complete Registration (' + formattedFee + ')'}</span>
                <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
              </button>
            ` : ''}

            <button type="button" class="btn-card-print inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#071A33] text-white font-sans font-bold text-xs sm:text-sm hover:bg-[#0c274c] transition-all cursor-pointer shadow-md hover:scale-[1.02] active:scale-98">
              <svg class="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
              <span>Download / Print Slip</span>
            </button>

            <button type="button" class="btn-card-view-slip inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-sans font-extrabold text-xs sm:text-sm transition-all cursor-pointer shadow-sm hover:scale-[1.02] active:scale-98">
              <svg class="w-4 h-4 text-slate-950" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
              <span>View Official Slip</span>
            </button>
          </div>

          <button type="button" class="btn-card-clear text-slate-500 hover:text-slate-800 text-xs font-bold underline transition-colors cursor-pointer">
            Search another record
          </button>
        </div>
      `;

      // Copy ID handler
      const copyBtn = card.querySelector('.btn-copy-regid');
      if (copyBtn) {
        copyBtn.addEventListener('click', () => {
          navigator.clipboard.writeText(rec.registration_id).then(() => {
            copyBtn.innerHTML = '<span class="text-xs text-emerald-600 font-bold">Copied!</span>';
            setTimeout(() => {
              copyBtn.innerHTML = '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>';
            }, 2000);
          });
        });
      }

      // Print/Download slip handler: populates the official conference receipt and opens browser print/PDF
      const printBtn = card.querySelector('.btn-card-print');
      if (printBtn) {
        printBtn.addEventListener('click', () => {
          if (typeof window.dyutiPopulateReceipt === 'function') {
            window.dyutiPopulateReceipt(rec);
          }
          if (typeof window.dyutiSetStep === 'function') {
            window.dyutiSetStep('success');
          }
          const statusView = document.getElementById('reg-status-view');
          if (statusView) statusView.classList.add('hidden');
          const succView = document.getElementById('reg-step-success');
          if (succView) succView.classList.remove('hidden');
          const formView = document.getElementById('reg-step-form');
          if (formView) formView.classList.add('hidden');
          const revView = document.getElementById('reg-step-review');
          if (revView) revView.classList.add('hidden');

          window.scrollTo({ top: 0, behavior: 'smooth' });
          setTimeout(() => {
            window.print();
          }, 350);
        });
      }

      // View slip handler: populates the official conference receipt in on-screen view mode
      const viewSlipBtn = card.querySelector('.btn-card-view-slip');
      if (viewSlipBtn) {
        viewSlipBtn.addEventListener('click', () => {
          if (typeof window.dyutiPopulateReceipt === 'function') {
            window.dyutiPopulateReceipt(rec);
          }
          if (typeof window.dyutiSetStep === 'function') {
            window.dyutiSetStep('success');
          }
          const statusView = document.getElementById('reg-status-view');
          if (statusView) statusView.classList.add('hidden');
          const succView = document.getElementById('reg-step-success');
          if (succView) succView.classList.remove('hidden');
          const formView = document.getElementById('reg-step-form');
          if (formView) formView.classList.add('hidden');
          const revView = document.getElementById('reg-step-review');
          if (revView) revView.classList.add('hidden');

          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }

      // Retry payment handler
      const retryBtn = card.querySelector('.btn-card-retry');
      if (retryBtn) {
        retryBtn.addEventListener('click', async () => {
          const isTest = (typeof window.__DYUTI_TEST_MODE__ !== 'undefined' && window.__DYUTI_TEST_MODE__ === true) ||
            window.location.pathname.toLowerCase().includes('test_registration') ||
            window.location.href.toLowerCase().includes('test_registration') ||
            document.getElementById('test-gateway-banner') !== null ||
            document.querySelector('[data-fee="1"]') !== null;

          const fee = isTest ? 1 : (parseFloat(rec.fee_amount) || 750);

          // Save registration details so the return handler can update the EXACT existing DB row
          const pendingRegData = {
            regId: rec.registration_id,
            registration_id: rec.registration_id,
            title: rec.title || 'Dr.',
            name: rec.full_name || 'Participant',
            full_name: rec.full_name || 'Participant',
            designation: rec.designation || 'Participant',
            gender: rec.gender || '',
            organization: rec.organization || '',
            discipline: rec.discipline || '',
            address: rec.address || '',
            pincode: rec.pincode || '',
            phone: rec.phone || '',
            email: rec.email || '',
            foodPreference: rec.food_preference || 'veg',
            requireAccommodation: rec.require_accommodation || 'no',
            isPresentingPaper: rec.is_presenting_paper || 'no',
            participationType: rec.participation_type || 'regular',
            categoryLabel: rec.registration_category || 'UG / PG Student',
            amount: fee
          };

          try {
            sessionStorage.setItem('dyuti_pending_registration', JSON.stringify(pendingRegData));
            localStorage.setItem('dyuti_pending_registration', JSON.stringify(pendingRegData));
            localStorage.setItem('dyuti_last_reg_id', rec.registration_id);
          } catch (e) { /* storage unavailable */ }

          const origBtnHtml = retryBtn.innerHTML;
          retryBtn.disabled = true;
          retryBtn.classList.add('opacity-80', 'cursor-wait');
          retryBtn.innerHTML = `
            <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-slate-950 inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Connecting to Payment Gateway...</span>
          `;

          const retryCleanPhone = (rec.phone || '').replace(/\D/g, '');
          const retryLast10Phone = retryCleanPhone.length >= 10 ? retryCleanPhone.slice(-10) : (retryCleanPhone || '9876543210');
          const retryParticipantEmail = rec.email || `${retryLast10Phone}@dyuti.in`;

          // Build clean page URL as return destination (strip existing query/hash)
          const retryRedirectUrl = window.location.origin + window.location.pathname;

          const retryOrderPayload = {
            registration_id: rec.registration_id,
            reg_id: rec.registration_id,
            order_id: rec.registration_id,
            is_retry: true,
            name: rec.full_name || 'Participant',
            customer_name: rec.full_name || 'Participant',
            email: retryParticipantEmail,
            customer_email: retryParticipantEmail,
            mobile: retryLast10Phone,
            customer_mobile: retryLast10Phone,
            phone: rec.phone || retryLast10Phone,
            amount: fee,
            currency: 'INR',
            redirect_url: retryRedirectUrl
          };

          // Build ordered list of endpoint candidates to try
          const retryBasePath = window.location.pathname.substring(0, window.location.pathname.lastIndexOf('/')).replace(/\/+$/, '') || '';
          const retryEndpoints = [
            retryBasePath ? (retryBasePath + '/api/create_payment_order.php') : null,
            'api/create_payment_order.php',
            '/rcss/api/create_payment_order.php',
            '/api/create_payment_order.php'
          ].filter(Boolean).filter(function (v, i, a) { return a.indexOf(v) === i; });

          let retryPaymentUrl = null;
          let retryPaymentError = null;

          // Try each endpoint with a 12-second timeout; parse JSON safely
          for (let epIdx = 0; epIdx < retryEndpoints.length; epIdx++) {
            const retryEndpoint = retryEndpoints[epIdx];
            try {
              const retryCtrl = new AbortController();
              const retryTId = setTimeout(function () { retryCtrl.abort(); }, 12000);

              const retryFetchRes = await fetch(retryEndpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify(retryOrderPayload),
                signal: retryCtrl.signal
              });
              clearTimeout(retryTId);

              if (retryFetchRes.status === 404) continue; // Wrong endpoint, try next

              // Parse response text, then JSON — guard against PHP warnings in output
              const retryRawText = await retryFetchRes.text().catch(function () { return ''; });
              let retryData = null;
              try {
                // Strip any PHP warning/notice text before the first '{' character
                const retryJsonStart = retryRawText.indexOf('{');
                const retryJsonText = retryJsonStart >= 0 ? retryRawText.substring(retryJsonStart) : retryRawText;
                retryData = JSON.parse(retryJsonText);
              } catch (retryParseErr) {
                console.warn('JSON parse error from', retryEndpoint, ':', retryRawText.substring(0, 200));
                retryPaymentError = 'Invalid response from server. Please try again.';
                continue; // Try next endpoint
              }

              if (retryData && retryData.status === 'success') {
                const retryUrl = (retryData.data && retryData.data.payment_url) || retryData.payment_url || retryData.paymentUrl;
                if (retryUrl) {
                  retryPaymentUrl = retryUrl;
                  break; // Got a valid URL — stop
                }
              }

              if (retryData && retryData.message) {
                retryPaymentError = retryData.message;
              }

              if (!retryFetchRes.ok) {
                retryPaymentError = (retryData && retryData.message) || ('Server error (HTTP ' + retryFetchRes.status + ')');
                continue;
              }

            } catch (retryFetchErr) {
              if (retryFetchErr.name === 'AbortError') {
                retryPaymentError = 'Connection timed out. Trying fallback...';
              } else {
                retryPaymentError = retryFetchErr.message;
              }
              console.warn('Fetch failed for endpoint', retryEndpoint, ':', retryFetchErr.message);
            }
          }

          // If we got a URL from JSON — navigate directly
          if (retryPaymentUrl) {
            window.location.href = retryPaymentUrl;
            return;
          }

          // Fallback: native form POST with redirect:true — server will do the redirect server-side
          // This bypasses any CORS/fetch issue entirely
          const fallbackEndpoint = retryEndpoints[0] || 'api/create_payment_order.php';
          try {
            console.log('[Dyuti] Using native form POST fallback to:', fallbackEndpoint);
            const form = document.createElement('form');
            form.method = 'POST';
            form.action = fallbackEndpoint;
            form.style.display = 'none';

            // Include redirect flag so PHP does header("Location:...") instead of returning JSON
            const formPayload = Object.assign({}, retryOrderPayload, { redirect: 'true' });

            for (const [k, v] of Object.entries(formPayload)) {
              if (v !== undefined && v !== null && typeof v !== 'function') {
                const inp = document.createElement('input');
                inp.type = 'hidden';
                inp.name = k;
                inp.value = typeof v === 'object' ? JSON.stringify(v) : String(v);
                form.appendChild(inp);
              }
            }

            document.body.appendChild(form);
            form.submit();
            return; // Browser will navigate away
          } catch (formErr) {
            console.error('[Dyuti] Form POST fallback failed:', formErr);
          }

          // All attempts failed — reset button and show error
          retryBtn.disabled = false;
          retryBtn.classList.remove('opacity-80', 'cursor-wait');
          retryBtn.innerHTML = origBtnHtml;
          alert(
            'Could not connect to the payment gateway.\n\n' +
            (retryPaymentError ? 'Reason: ' + retryPaymentError + '\n\n' : '') +
            'Please refresh the page and try again, or contact the secretariat.'
          );
        });
      }

      // Look up another record
      const clearBtn = card.querySelector('.btn-card-clear');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          if (statusInput) statusInput.value = '';
          if (statusAppIdInput) statusAppIdInput.value = '';
          if (statusPhoneInput) statusPhoneInput.value = '';
          if (statusAppIdInput) statusAppIdInput.focus();
          else if (statusInput) statusInput.focus();
          if (statusResultsContainer) statusResultsContainer.innerHTML = '';
        });
      }

      statusResultsContainer.appendChild(card);
    });
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}


/* ── 8. CONTACT FORM SUBMISSION ── */
function initContactForm() {
  const contactForm = document.getElementById('contact-form');
  if (!contactForm) return;

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = contactForm.querySelector('input[name="name"]')?.value.trim();
    const email = contactForm.querySelector('input[name="email"]')?.value.trim();
    const msg = contactForm.querySelector('textarea[name="message"]')?.value.trim();

    if (!name || !email || !msg) {
      alert('Please enter your Name, Email, and Message.');
      return;
    }

    alert(`Thank you, ${name}! Your inquiry has been submitted to the DYUTI Secretariat at dyuti@rajagiri.edu.`);
    contactForm.reset();
  });
}

/* ── 9. BUTTERY SMOOTH SPA-LIKE PAGE NAVIGATION & VIEW TRANSITIONS ── */
const pageCache = new Map();
let isNavigating = false;

// Preload cache with initial document HTML
try {
  const initialKey = window.location.pathname.split('/').pop() || 'index.html';
  pageCache.set(initialKey, document.documentElement.outerHTML);
} catch (e) { }

function initSmoothPageNavigation() {
  createProgressBar();
  prefetchKnownPages();
  setupLinkInterception();
  setupPopstateListener();
}

function createProgressBar() {
  if (document.getElementById('page-transition-progress-bar')) return;
  const bar = document.createElement('div');
  bar.id = 'page-transition-progress-bar';
  document.body.appendChild(bar);
}

function showProgressBar() {
  const bar = document.getElementById('page-transition-progress-bar');
  if (!bar) return;
  bar.classList.add('active');
  bar.style.width = '35%';
  setTimeout(() => {
    if (bar.classList.contains('active')) {
      bar.style.width = '75%';
    }
  }, 80);
}

function hideProgressBar() {
  const bar = document.getElementById('page-transition-progress-bar');
  if (!bar) return;
  bar.style.width = '100%';
  setTimeout(() => {
    bar.classList.remove('active');
    setTimeout(() => {
      bar.style.width = '0%';
    }, 200);
  }, 150);
}

function prefetchPage(url) {
  try {
    const parsed = new URL(url, window.location.origin);
    const key = parsed.pathname.split('/').pop() || 'index.html';
    if (normalizePageName(parsed.pathname) === 'registration') return;
    if (pageCache.has(key) || parsed.origin !== window.location.origin) return;

    fetch(parsed.pathname, { cache: 'no-cache' })
      .then(res => {
        if (res.ok) return res.text();
        throw new Error('Network error');
      })
      .then(html => {
        pageCache.set(key, html);
      })
      .catch(() => { });
  } catch (e) { }
}

function prefetchKnownPages() {
  const pages = [
    'index.html',
    'rajagiri.html',
    'call-for-papers.html',
    'our-team.html',
    'accommodation.html',
    'attractions.html',
    'travel.html',
    'gallery.html',
    'contact.html'
  ];

  const idleCallback = window.requestIdleCallback || ((cb) => setTimeout(cb, 1000));
  idleCallback(() => {
    pages.forEach((page, index) => {
      setTimeout(() => {
        prefetchPage(page);
      }, index * 60);
    });
  });
}

function setupLinkInterception() {
  document.addEventListener('mouseover', handleLinkHover, { passive: true });
  document.addEventListener('touchstart', handleLinkHover, { passive: true });
  document.addEventListener('click', handleLinkClick);
}

function getValidInternalLink(target) {
  const link = target.closest('a');
  if (!link) return null;
  const href = link.getAttribute('href');
  if (!href) return null;

  // Skip external links, new tabs, special protocols, or direct-navigation links
  if (link.target === '_blank' || link.hasAttribute('data-direct-nav') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) {
    return null;
  }

  // Handle local anchor on same page
  if (href.startsWith('#')) {
    return { type: 'hash', link, hash: href };
  }

  try {
    const url = new URL(link.href, window.location.origin);
    if (url.origin !== window.location.origin) return null;

    // Always perform a direct fresh browser navigation for the registration page
    // so deployed updates and head/form scripts always take effect immediately without refresh.
    if (normalizePageName(url.pathname) === 'registration') {
      return null;
    }

    // Check if it is a downloadable file
    if (/\.(pdf|zip|jpg|jpeg|png|svg|webp|gif|mp4)$/i.test(url.pathname)) {
      return null;
    }

    return { type: 'page', link, url };
  } catch (e) {
    return null;
  }
}

function handleLinkHover(e) {
  const result = getValidInternalLink(e.target);
  if (result && result.type === 'page') {
    prefetchPage(result.url.href);
  }
}

function handleLinkClick(e) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
    return;
  }

  const result = getValidInternalLink(e.target);
  if (!result) return;

  if (result.type === 'hash') {
    e.preventDefault();
    const targetEl = document.querySelector(result.hash);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth' });
      history.pushState(null, '', result.hash);
    }
    return;
  }

  if (result.type === 'page') {
    const { url } = result;
    const currentKey = window.location.pathname.split('/').pop() || 'index.html';
    const targetKey = url.pathname.split('/').pop() || 'index.html';

    // If clicking current page link without hash
    if (currentKey === targetKey && !url.hash) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // If clicking current page link WITH hash
    if (currentKey === targetKey && url.hash) {
      e.preventDefault();
      const targetEl = document.querySelector(url.hash);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth' });
        history.pushState(null, '', url.hash);
      }
      return;
    }

    e.preventDefault();
    navigateToPage(url.href, true);
  }
}

function setupPopstateListener() {
  window.addEventListener('popstate', () => {
    navigateToPage(window.location.href, false);
  });
}

async function fetchPageHTML(url) {
  const parsed = new URL(url, window.location.origin);
  const key = parsed.pathname.split('/').pop() || 'index.html';

  if (pageCache.has(key)) {
    return pageCache.get(key);
  }

  const response = await fetch(parsed.pathname, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const html = await response.text();
  pageCache.set(key, html);
  return html;
}

async function navigateToPage(targetUrl, pushState = true) {
  if (isNavigating) return;
  if (typeof window.dyutiCloseAwardModal === 'function') {
    window.dyutiCloseAwardModal();
  }
  isNavigating = true;
  showProgressBar();

  try {
    const htmlText = await fetchPageHTML(targetUrl);
    const parser = new DOMParser();
    const newDoc = parser.parseFromString(htmlText, 'text/html');

    const newMain = newDoc.querySelector('main');
    const currentMain = document.querySelector('main');

    if (!newMain || !currentMain) {
      window.location.href = targetUrl;
      return;
    }

    // 1. Update Title
    if (newDoc.title) {
      document.title = newDoc.title;
    }

    // 2. Soft fade out of current main content
    currentMain.style.transition = 'opacity 130ms ease-out, transform 130ms ease-out';
    currentMain.style.opacity = '0';
    currentMain.style.transform = 'translateY(4px)';

    await new Promise(r => setTimeout(r, 130));

    // 3. Clean up previous interval sliders and any moved gallery lightbox
    if (rajagiriSlideTimer) {
      clearInterval(rajagiriSlideTimer);
      rajagiriSlideTimer = null;
    }
    document.querySelectorAll('body > #gallery-lightbox').forEach(el => el.remove());

    // 4. Replace main innerHTML and classes
    currentMain.className = newMain.className;
    currentMain.innerHTML = newMain.innerHTML;

    // 5. Update Navigation Active Links
    updateActiveNavLinks(targetUrl);

    // 6. Scroll Handling
    const urlObj = new URL(targetUrl, window.location.origin);
    if (urlObj.hash) {
      const hashEl = document.querySelector(urlObj.hash);
      if (hashEl) hashEl.scrollIntoView({ behavior: 'smooth' });
      else window.scrollTo(0, 0);
    } else {
      window.scrollTo(0, 0);
    }

    // 7. Reset navbar state on scroll to top
    const headerContainer = document.querySelector('header .navbar-container');
    const marqueeBar = document.getElementById('attached-marquee-bar');
    if (headerContainer) {
      headerContainer.classList.remove('shadow-[0_16px_45px_rgba(10,37,64,0.65)]', 'border-blue-300/40');
    }
    if (marqueeBar && !urlObj.hash) {
      marqueeBar.classList.remove('max-h-0', 'opacity-0', '-translate-y-3', 'pointer-events-none');
      marqueeBar.classList.add('max-h-14', 'opacity-100', 'translate-y-0');
    }

    // 8. Close mobile drawer if opened
    closeMobileDrawerIfOpen();

    // Update history location before reinitializing components so window.location is accurate
    if (pushState) {
      window.history.pushState({ path: targetUrl }, '', targetUrl);
    }

    // 9. Re-initialize dynamic page interactive widgets
    reinitializePageComponents();

    // 10. Soft fade in of new main content
    currentMain.style.opacity = '0';
    currentMain.style.transform = 'translateY(6px)';

    // Force browser reflow
    void currentMain.offsetHeight;

    currentMain.style.transition = 'opacity 180ms ease-out, transform 180ms ease-out';
    currentMain.style.opacity = '1';
    currentMain.style.transform = 'translateY(0)';
    setTimeout(() => {
      currentMain.style.transform = '';
      currentMain.style.transition = '';
    }, 200);
  } catch (err) {
    console.warn('Smooth page transition fallback:', err);
    window.location.href = targetUrl;
  } finally {
    hideProgressBar();
    isNavigating = false;
  }
}

function normalizePageName(urlOrPath) {
  try {
    const parsed = new URL(urlOrPath, window.location.origin);
    let name = parsed.pathname.toLowerCase().split('/').pop() || 'index.html';
    name = name.replace(/\.html$/, '');
    if (name === '' || name === 'index') return 'home';
    if (name === 'register' || name === 'registration') return 'registration';
    if (name === 'accomodation' || name === 'accommodation') return 'accommodation';
    if (name === 'call_for_papers' || name === 'call-for-papers') return 'call-for-papers';
    if (name === 'our-team' || name === 'team') return 'our-team';
    if (name === 'contactus' || name === 'contact') return 'contact';
    return name;
  } catch (e) {
    return 'home';
  }
}

function updateActiveNavLinks(targetUrl) {
  const targetPage = normalizePageName(targetUrl);

  // Desktop Nav Links
  const desktopLinks = document.querySelectorAll('nav[aria-label="Main Navigation"] a');
  desktopLinks.forEach(link => {
    const linkPage = normalizePageName(link.getAttribute('href') || '');
    const isActive = linkPage === targetPage;

    if (isActive) {
      link.classList.add('text-[#d4af37]', 'font-bold', 'border-b-2', 'border-[#d4af37]', 'pb-0.5');
      link.classList.remove('text-white/90', 'font-semibold');
    } else {
      link.classList.remove('text-[#d4af37]', 'font-bold', 'border-b-2', 'border-[#d4af37]', 'pb-0.5');
      link.classList.add('text-white/90', 'font-semibold');
    }
  });

  // Mobile Drawer Links
  const mobileLinks = document.querySelectorAll('#mobile-drawer nav a');
  mobileLinks.forEach(link => {
    const linkPage = normalizePageName(link.getAttribute('href') || '');
    const isActive = linkPage === targetPage;

    if (isActive) {
      link.classList.add('bg-white/15', 'text-[#d4af37]');
      link.classList.remove('text-white/90', 'hover:bg-white/10');
    } else {
      link.classList.remove('bg-white/15', 'text-[#d4af37]');
      link.classList.add('text-white/90', 'hover:bg-white/10');
    }
  });
}

function closeMobileDrawerIfOpen() {
  const drawer = document.getElementById('mobile-drawer');
  const overlay = document.getElementById('mobile-drawer-overlay');
  if (drawer && drawer.classList.contains('open')) {
    drawer.classList.remove('open', 'translate-x-0');
    drawer.classList.add('translate-x-full');
  }
  if (overlay && overlay.classList.contains('open')) {
    overlay.classList.remove('open', 'opacity-100', 'pointer-events-auto');
    overlay.classList.add('opacity-0', 'pointer-events-none');
  }
  document.body.style.overflow = '';
}

function reinitializePageComponents() {
  initSubThemesSearch();
  initRajagiriSlider();
  initOurTeamFilters();
  initGalleryLightbox();
  initRegistrationForm();
  initRegistrationStatusTracker();
  initContactForm();
  initSmartEmailLinks();
}

function initSmartEmailLinks() {
  const links = document.querySelectorAll('a[data-mobile-mailto]');
  if (!links.length) return;
  const isMobileDevice =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '') ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!isMobileDevice) return;

  links.forEach(link => {
    const mailtoHref = link.getAttribute('data-mobile-mailto');
    if (mailtoHref) {
      link.setAttribute('href', mailtoHref);
      link.removeAttribute('target');
      link.removeAttribute('rel');
    }
  });
}

/* ── 10. GLOBAL RESILIENT IMAGE FALLBACK HANDLERS ── */
window.handleGalleryImgError = function (img) {
  if (!img || img.dataset.failed) return;
  const filename = img.src.split('/').pop().split('?')[0];

  // Step 1: try cPanel hosting mirror where all conference gallery images are hosted
  if (!img.dataset.triedCpanel) {
    img.dataset.triedCpanel = '1';
    img.src = 'https://positive-cyan-dolphin.198-187-29-67.cpanel.site/images/gallery/' + filename;
    return;
  }

  // Step 2: try legacy dyuti uploads folder for archive editions
  if (!img.dataset.triedUploads) {
    img.dataset.triedUploads = '1';
    img.src = 'https://dyuti.in/uploads/gallery/' + filename;
    return;
  }

  // Step 3: if still failing, load graceful placeholder
  img.dataset.failed = '1';
  img.src = 'images/dyuti_let_me_change.jpg';
};

window.handleTeamImgError = function (img) {
  if (!img || img.dataset.failed) return;
  const filename = img.src.split('/').pop().split('?')[0];

  // Step 1: try cPanel hosting mirror where all 20 team photos are hosted
  if (!img.dataset.triedCpanel) {
    img.dataset.triedCpanel = '1';
    img.src = 'https://positive-cyan-dolphin.198-187-29-67.cpanel.site/images/team/' + filename;
    return;
  }

  // Step 2: graceful initials SVG fallback
  img.dataset.failed = '1';
  const alt = img.getAttribute('alt') || 'DYUTI Team';
  const initials = alt.replace(/^Dr\.\s*|Fr\.\s*|Sr\.\s*|Ms\.\s*|Mr\.\s*/gi, '')
    .split(' ')
    .filter(Boolean)
    .map(s => s[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'DT';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="100%" height="100%"><rect width="100%" height="100%" fill="#0a2540"/><circle cx="60" cy="60" r="45" fill="none" stroke="#d4af37" stroke-width="2" opacity="0.4"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#d4af37" font-family="system-ui, -apple-system, sans-serif" font-size="34" font-weight="800" letter-spacing="1">${initials}</text></svg>`;
  img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
};

// Blanket capture-phase error listener for dynamically or lazy-loaded images
window.addEventListener('error', function (e) {
  if (e.target && e.target.tagName === 'IMG') {
    const img = e.target;
    const src = img.getAttribute('src') || '';
    if (src.includes('images/team/') || src.includes('/team/')) {
      window.handleTeamImgError(img);
    } else if (src.includes('images/gallery/') || src.includes('/gallery/')) {
      window.handleGalleryImgError(img);
    }
  }
}, true);

/* ── 12. BEST RESEARCH PAPER AWARD POPUP CONTROLLER ── */
function initAwardPopup() {
  const modal = document.getElementById('dyuti-award-modal');
  if (!modal) return;
  const modalBox = document.getElementById('dyuti-award-modal-box');

  window.dyutiOpenAwardModal = function () {
    modal.classList.remove('opacity-0', 'pointer-events-none');
    modal.classList.add('opacity-100', 'pointer-events-auto');
    if (modalBox) {
      modalBox.classList.remove('scale-95');
      modalBox.classList.add('scale-100');
    }
    document.body.style.overflow = 'hidden';
  };

  window.dyutiCloseAwardModal = function () {
    modal.classList.remove('opacity-100', 'pointer-events-auto');
    modal.classList.add('opacity-0', 'pointer-events-none');
    if (modalBox) {
      modalBox.classList.remove('scale-100');
      modalBox.classList.add('scale-95');
    }
    document.body.style.overflow = '';
    try {
      sessionStorage.setItem('dyuti_award_modal_dismissed', '1');
    } catch (e) {}
  };

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('opacity-100')) {
      window.dyutiCloseAwardModal();
    }
  });

  // Check if force open requested via hash or param, e.g. #award or ?award=1
  const forceOpen = window.location.hash.toLowerCase().includes('award') ||
    window.location.search.toLowerCase().includes('award');

  if (forceOpen) {
    setTimeout(() => {
      window.dyutiOpenAwardModal();
    }, 600);
  }
}


