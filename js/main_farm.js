/* ==========================================================================
   Taiwan Halal Trip — Redesigned Application Script
   Trilingual (zh / en / id) • Currency Converter • Gallery Lightbox
   Interactive Price Estimator • Modals & Accessible Controls
   ========================================================================== */

(() => {
  'use strict';

  const WHATSAPP_NUMBER = '886926466715';
  const CONTACT_EMAIL = 'muhammad@taiwanhalaltrip.com';

  const CURRENCY_RATES = {
    USD: { rate: 1.0, symbol: '$' },
    TWD: { rate: 32.5, symbol: 'NT$' },
    MYR: { rate: 4.55, symbol: 'RM ' },
    SGD: { rate: 1.35, symbol: 'S$' },
    IDR: { rate: 15800, symbol: 'Rp ' }
  };

  const GALLERY_SOURCES = {
    banner1:       { src: 'images/banner1.jpg', layout: 'wide' },
    yeliew:        { src: 'images/yeliew-2.jpg', layout: 'wide' },
    tpe101:        { src: 'images/Taipei101.jpg', layout: 'tall' },
    presidential:  { src: 'images/TaipeiPresidentialHall_201903.jpg', layout: '' },
    lightrail:     { src: 'images/TaipeiLightRail_201910-2.jpg', layout: '' },
    newtaipei:     { src: 'images/NewTaipei-2.jpg', layout: '' },
    tpeSign:       { src: 'images/Taipei-1.jpg', layout: '' },
    anaWide:       { src: 'images/ana-2.jpg', layout: 'wide' },
    anaMain:       { src: 'images/ana.jpg', layout: '' },
    taichungBike:  { src: 'images/Taichung-3.jpg', layout: '' },
    alpineTable:   { src: 'images/g2.jpg', layout: '' },
    khHarbour:     { src: 'images/KaohsiungHarbour_201805.jpg', layout: 'wide' },
    kh85:          { src: 'images/Kaohsiung-3.jpg', layout: 'tall' },
    khModern:      { src: 'images/Kaohsiung-2.jpg', layout: 'tall' },
    tainan:        { src: 'images/Tainan-2.jpg', layout: '' },
    taroko:        { src: 'images/Taroko-1.jpg', layout: '' },
    hualienFruit:  { src: 'images/Hwalien-2.jpg', layout: '' },
    yilanScallion: { src: 'images/i-lan-1.jpg', layout: '' },
    yilanDeer:     { src: 'images/Yilan-2.jpg', layout: '' },
    offer1:        { src: 'images/offer1.jpg', layout: 'wide' },
    lantern:       { src: 'images/b3.jpg', layout: '' },
    traveler:      { src: 'images/b2.jpg', layout: '' }
  };

  const state = {
    lang: 'zh',
    currency: 'USD',
    vehicle: 'van',
    heroIndex: 0,
    heroTimer: null,
    activePkgFilter: 'all',
    activeDirTab: 'mosques',
    activeGalleryFilter: 'all',
    lightboxIndex: 0,
    lightboxItems: [],
    currentBookingTitle: '',
    currentItinId: null
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function t() {
    return window.I18N_DATA[state.lang] || window.I18N_DATA.en;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatCurrency(usd) {
    const c = CURRENCY_RATES[state.currency] || CURRENCY_RATES.USD;
    const val = Math.round(usd * c.rate);
    return `${c.symbol}${val.toLocaleString()}`;
  }

  /* ---------- Toast ---------- */
  let toastTimer = null;
  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 4200);
  }

  /* ---------- Language Engine ---------- */
  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('lang');
    if (q && window.I18N_DATA[q]) return q;
    const saved = localStorage.getItem('tht_lang');
    if (saved && window.I18N_DATA[saved]) return saved;
    const nav = (navigator.language || '').toLowerCase();
    if (nav.startsWith('zh')) return 'zh';
    if (nav.startsWith('id') || nav.startsWith('ms')) return 'id';
    return 'en';
  }

  function setLanguage(lang, persist = true) {
    if (!window.I18N_DATA[lang]) lang = 'en';
    state.lang = lang;
    if (persist) {
      try { localStorage.setItem('tht_lang', lang); } catch (_) {}
    }

    const d = t();
    document.documentElement.lang = d.htmlLang;
    document.title = d.metaTitle;
    const metaDesc = $('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', d.metaDesc);

    // Toggle active button state
    $$('.lang-btn').forEach(btn => {
      const isAct = btn.dataset.lang === lang;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-pressed', String(isAct));
    });

    // Update plain text elements
    $$('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      if (d[key] !== undefined) el.textContent = d[key];
    });

    // Update HTML-bearing elements
    $$('[data-i18n-html]').forEach(el => {
      const key = el.dataset.i18nHtml;
      if (d[key] !== undefined) el.innerHTML = d[key];
    });

    // Update placeholders
    $$('[data-i18n-ph]').forEach(el => {
      const key = el.dataset.i18nPh;
      if (d[key] !== undefined) el.setAttribute('placeholder', d[key]);
    });

    renderHeroSlides();
    renderDestinations();
    renderPackages();
    renderDirectory();
    renderGallery();
    renderReviews();
    renderFaqs();
    updatePackagePrices();
    calculateEstimate();

    if (state.currentItinId && $('#itinerary-modal')?.classList.contains('open')) {
      showItineraryDetail(state.currentItinId);
    }
  }

  /* ---------- Hero Interactive Showcase ---------- */
  function renderHeroSlides() {
    const d = t();
    d.heroSlides.forEach((slide, i) => {
      const el = $(`#hero-slide-${i}`);
      if (!el) return;
      const b1 = el.querySelector('.s-badge-gold');
      const b2 = el.querySelector('.s-badge-jade');
      const h3 = el.querySelector('h3');
      const p = el.querySelector('p');
      if (b1) b1.textContent = slide.badge1;
      if (b2) b2.textContent = slide.badge2;
      if (h3) h3.textContent = slide.title;
      if (p) p.textContent = slide.desc;
    });
  }

  function setHeroTab(idx) {
    state.heroIndex = idx;
    $$('.showcase-slide').forEach((s, i) => s.classList.toggle('active', i === idx));
    $$('.showcase-tab').forEach((b, i) => {
      b.classList.toggle('active', i === idx);
      b.setAttribute('aria-selected', String(i === idx));
    });
    $$('.s-dot').forEach((dot, i) => dot.classList.toggle('active', i === idx));
    const counter = $('#hero-slide-counter');
    if (counter) counter.textContent = `${idx + 1} / 4`;
  }

  function startHeroRotate() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    stopHeroRotate();
    state.heroTimer = setInterval(() => {
      setHeroTab((state.heroIndex + 1) % 4);
    }, 5200);
  }

  function stopHeroRotate() {
    if (state.heroTimer) {
      clearInterval(state.heroTimer);
      state.heroTimer = null;
    }
  }

  /* ---------- Destinations ---------- */
  function renderDestinations() {
    const d = t();
    $$('.dest-card').forEach((card, i) => {
      const info = d.dests[i];
      if (!info) return;
      const t1 = card.querySelector('.tag-jade');
      const t2 = card.querySelector('.tag-gold');
      const h3 = card.querySelector('h3');
      const sub = card.querySelector('.dest-overlay-text p');
      const desc = card.querySelector('.dest-body > p');
      const filterBtn = card.querySelector('.dest-filter-btn');
      const guideLink = card.querySelector('.dest-link-sub');
      if (t1) t1.textContent = info.tag1;
      if (t2) t2.textContent = info.tag2;
      if (h3) h3.textContent = info.title;
      if (sub) sub.textContent = info.sub;
      if (desc) desc.textContent = info.desc;
      if (filterBtn) filterBtn.textContent = d.viewTours;
      if (guideLink) guideLink.textContent = d.viewGuide;
    });
  }

  /* ---------- Packages ---------- */
  function renderPackages() {
    const d = t();
    $$('.pkg-card[data-pkg-idx]').forEach(card => {
      const idx = parseInt(card.dataset.pkgIdx, 10);
      const info = d.pkgs[idx];
      if (!info) return;
      const badge = card.querySelector('.pkg-badge');
      const dur = card.querySelector('.pkg-duration');
      const h3 = card.querySelector('h3');
      const sum = card.querySelector('.pkg-summary');
      const items = card.querySelectorAll('.pkg-features li span');
      const from = card.querySelector('.pkg-from');
      const pax = card.querySelector('.pkg-pax');
      const bookBtn = card.querySelector('.btn-book-pkg');
      const itinBtn = card.querySelector('.btn-itin-pkg');

      if (badge) badge.textContent = info.badge;
      if (dur) dur.textContent = info.duration;
      if (h3) h3.textContent = info.title;
      if (sum) sum.textContent = info.summary;
      if (items[0]) items[0].innerHTML = info.f1;
      if (items[1]) items[1].innerHTML = info.f2;
      if (items[2]) items[2].innerHTML = info.f3;
      if (from) from.textContent = d.pkgFrom;
      if (pax) pax.textContent = d.pkgPerPax;
      if (bookBtn) {
        bookBtn.textContent = d.btnBook;
        bookBtn.dataset.pkgTitle = `${info.duration} · ${info.title}`;
      }
      if (itinBtn) itinBtn.textContent = d.btnItin;
    });
  }

  function updatePackagePrices() {
    $$('.pkg-price').forEach(el => {
      const usd = parseFloat(el.dataset.usd);
      if (!Number.isNaN(usd)) el.textContent = formatCurrency(usd);
    });
  }

  function filterPackages(category) {
    state.activePkgFilter = category;
    $$('.pkg-filter-btn').forEach(btn => {
      const act = btn.dataset.filter === category;
      btn.classList.toggle('active', act);
      btn.setAttribute('aria-pressed', String(act));
    });
    $$('.pkg-card').forEach(card => {
      const cats = (card.dataset.category || '').split(/\s+/);
      const show = category === 'all' || cats.includes('vip') || cats.includes(category);
      card.classList.toggle('hidden', !show);
    });
  }

  /* ---------- Halal Directory ---------- */
  function renderDirectory() {
    const d = t();

    // Mosques
    const mosqueGrid = $('#grid-mosques');
    if (mosqueGrid) {
      mosqueGrid.innerHTML = d.mosques.map(m => `
        <article class="dir-card">
          <div class="dir-card-head">
            <span class="dir-chip">${escapeHtml(m.area)}</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--jade-600)" stroke-width="1.8" aria-hidden="true">
              <path d="M12 2c-1 2-3 3.5-3 6a3 3 0 0 0 6 0c0-2.5-2-4-3-6z"/>
              <path d="M4 21V11a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10"/>
              <path d="M2 21h20M10 21v-4a2 2 0 1 1 4 0v4"/>
            </svg>
          </div>
          <h4>${escapeHtml(m.name)}</h4>
          <p>${escapeHtml(m.desc)}</p>
          <div class="dir-meta">
            <span>${escapeHtml(m.addr)}</span>
            <span>${escapeHtml(m.transit)}</span>
          </div>
        </article>
      `).join('');
    }

    // Foods (featuring real Anatolia Turkish Restaurant photo on card 0)
    const foodGrid = $('#grid-food');
    if (foodGrid) {
      foodGrid.innerHTML = d.foods.map((f, idx) => `
        <article class="dir-card">
          ${idx === 0 ? `<div class="dir-card-photo"><img src="images/ana-2.jpg" alt="${escapeHtml(f.name)}" loading="lazy"></div>` : ''}
          <div>
            <span class="dir-chip ${idx === 0 || idx === 1 || idx === 3 ? 'dir-chip-gold' : ''}">${escapeHtml(f.chip)}</span>
          </div>
          <h4>${escapeHtml(f.name)}</h4>
          <p>${escapeHtml(f.desc)}</p>
          <div class="dir-meta"><span>${escapeHtml(f.loc)}</span></div>
        </article>
      `).join('');
    }

    // Prayer rooms
    const prayerGrid = $('#grid-prayer');
    if (prayerGrid) {
      prayerGrid.innerHTML = d.prayers.map(p => `
        <article class="dir-card">
          <h4>${escapeHtml(p.name)}</h4>
          <p>${escapeHtml(p.desc)}</p>
        </article>
      `).join('');
    }
  }

  function switchDirTab(tabId) {
    state.activeDirTab = tabId;
    $$('.dir-tab').forEach(btn => {
      const act = btn.dataset.tab === tabId;
      btn.classList.toggle('active', act);
      btn.setAttribute('aria-selected', String(act));
    });
    $$('.dir-panel').forEach(panel => {
      panel.classList.toggle('active', panel.id === `panel-${tabId}`);
    });
  }

  /* ---------- Gallery & Lightbox ---------- */
  function renderGallery() {
    const d = t();
    const grid = $('#gallery-grid');
    if (!grid) return;

    grid.innerHTML = d.galleryItems.map(item => {
      const meta = GALLERY_SOURCES[item.id];
      if (!meta) return '';
      const hiddenClass = state.activeGalleryFilter === 'all' || state.activeGalleryFilter === item.cat ? '' : 'hidden';
      const layoutClass = state.activeGalleryFilter === 'all' ? meta.layout : '';
      return `
        <button type="button" class="gallery-item ${layoutClass} ${hiddenClass}" data-id="${item.id}" data-cat="${item.cat}" aria-label="${escapeHtml(item.title)}">
          <img src="${meta.src}" alt="${escapeHtml(item.title)}" loading="lazy">
          <div class="gallery-caption">
            <strong>${escapeHtml(item.title)}</strong>
            <span>${escapeHtml(item.region)}</span>
          </div>
        </button>
      `;
    }).join('');

    $$('.gallery-item', grid).forEach(btn => {
      btn.addEventListener('click', () => openLightbox(btn.dataset.id));
    });
  }

  function filterGallery(cat) {
    state.activeGalleryFilter = cat;
    $$('.gallery-filter-btn').forEach(btn => {
      const act = btn.dataset.filter === cat;
      btn.classList.toggle('active', act);
      btn.setAttribute('aria-pressed', String(act));
    });
    renderGallery();
  }

  function openLightbox(id) {
    const d = t();
    state.lightboxItems = d.galleryItems.filter(item =>
      GALLERY_SOURCES[item.id] && (state.activeGalleryFilter === 'all' || item.cat === state.activeGalleryFilter)
    );
    const idx = state.lightboxItems.findIndex(x => x.id === id);
    state.lightboxIndex = idx >= 0 ? idx : 0;
    updateLightboxView();
    $('#lightbox-modal')?.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function updateLightboxView() {
    const item = state.lightboxItems[state.lightboxIndex];
    if (!item) return;
    const meta = GALLERY_SOURCES[item.id];
    const img = $('#lightbox-img');
    const title = $('#lightbox-title');
    const region = $('#lightbox-region');
    if (img) {
      img.src = meta.src;
      img.alt = item.title;
    }
    if (title) title.textContent = item.title;
    if (region) region.textContent = `${item.region}  •  ${state.lightboxIndex + 1} / ${state.lightboxItems.length}`;
  }

  function stepLightbox(delta) {
    if (!state.lightboxItems.length) return;
    state.lightboxIndex = (state.lightboxIndex + delta + state.lightboxItems.length) % state.lightboxItems.length;
    updateLightboxView();
  }

  function closeLightbox() {
    $('#lightbox-modal')?.classList.remove('open');
    document.body.style.overflow = '';
  }

  /* ---------- Reviews & FAQs ---------- */
  function renderReviews() {
    const d = t();
    const grid = $('#reviews-grid');
    if (!grid) return;
    const initials = ['FR', 'AS', 'ZN'];
    grid.innerHTML = d.reviews.map((r, i) => `
      <article class="review-card">
        <div>
          <div class="stars" aria-label="5 out of 5 stars">★★★★★</div>
          <p class="review-quote" style="margin-top:0.75rem">${escapeHtml(r.quote)}</p>
        </div>
        <div class="reviewer">
          <div class="avatar">${initials[i] || 'TW'}</div>
          <div>
            <strong>${escapeHtml(r.name)}</strong>
            <span>${escapeHtml(r.meta)}</span>
          </div>
        </div>
      </article>
    `).join('');
  }

  function renderFaqs() {
    const d = t();
    const list = $('#faq-list');
    if (!list) return;
    list.innerHTML = d.faqs.map((f, i) => `
      <div class="faq-item ${i === 0 ? 'open' : ''}">
        <button type="button" class="faq-trigger" aria-expanded="${i === 0 ? 'true' : 'false'}">
          <span>${escapeHtml(f.q)}</span>
          <span class="faq-icon" aria-hidden="true">+</span>
        </button>
        <div class="faq-content">${escapeHtml(f.a)}</div>
      </div>
    `).join('');

    $$('.faq-trigger', list).forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const willOpen = !item.classList.contains('open');
        item.classList.toggle('open', willOpen);
        btn.setAttribute('aria-expanded', String(willOpen));
      });
    });
  }

  /* ---------- Price Estimator ---------- */
  function calculateEstimate() {
    const adultsEl = $('#est-adults');
    const childrenEl = $('#est-children');
    const daysEl = $('#est-days');
    const hotelEl = $('#est-hotel');
    if (!adultsEl || !childrenEl || !daysEl || !hotelEl) return;

    const d = t();
    const adults = parseInt(adultsEl.value, 10);
    const children = parseInt(childrenEl.value, 10);
    const days = parseInt(daysEl.value, 10);
    const hotel = hotelEl.value;

    $('#est-adults-val').textContent = adults;
    $('#est-children-val').textContent = children;
    $('#est-days-val').textContent = `${days} ${d.estDaysUnit}`;

    const hotelRate = hotel === '5star' ? 160 : hotel === '4star' ? 95 : 60;
    const vehicleDaily = state.vehicle === 'vip' ? 340 : state.vehicle === 'van' ? 230 : 160;
    const weightedPax = adults + children * 0.7;
    const totalUSD = Math.round(((hotelRate + 35 + 30) * weightedPax * days) + (vehicleDaily * days));
    const perPaxUSD = Math.round(totalUSD / Math.max(1, adults + children));

    $('#est-total-price').textContent = `${formatCurrency(totalUSD)} ${state.currency}`;
    $('#est-per-pax-price').textContent = d.estPerPaxTpl
      .replace('{price}', formatCurrency(perPaxUSD))
      .replace('{days}', days);
  }

  function dispatchEstimateWhatsApp() {
    const d = t();
    const adults = $('#est-adults').value;
    const children = $('#est-children').value;
    const days = $('#est-days').value;
    const hotelSel = $('#est-hotel');
    const hotel = hotelSel.options[hotelSel.selectedIndex].text;
    const total = $('#est-total-price').textContent;
    const msg = d.estWaMsgTpl
      .replace('{adults}', encodeURIComponent(adults))
      .replace('{children}', encodeURIComponent(children))
      .replace('{days}', encodeURIComponent(days))
      .replace('{hotel}', encodeURIComponent(hotel))
      .replace('{vehicle}', encodeURIComponent(state.vehicle.toUpperCase()))
      .replace('{total}', encodeURIComponent(total));
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank', 'noopener,noreferrer');
  }

  /* ---------- Booking Modal ---------- */
  function openBookingModal(title = '') {
    const d = t();
    state.currentBookingTitle = title;
    $('#modal-pkg-title').textContent = title ? title : d.modalDefaultTitle;
    $('#booking-modal')?.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeBookingModal() {
    $('#booking-modal')?.classList.remove('open');
    document.body.style.overflow = '';
  }

  function buildInquiryMessage() {
    const name = ($('#cust-name')?.value || '').trim();
    const email = ($('#cust-email')?.value || '').trim();
    const phone = ($('#cust-phone')?.value || '').trim();
    const date = ($('#cust-date')?.value || '').trim();
    const pax = ($('#cust-pax')?.value || '').trim();
    const notes = ($('#cust-notes')?.value || '').trim();
    const subject = state.currentBookingTitle || t().modalDefaultTitle;
    return {
      name,
      subject,
      body: [
        `Taiwan Halal Trip Inquiry`,
        `Package / Topic: ${subject}`,
        `Name: ${name}`,
        `Email: ${email}`,
        `WhatsApp / Phone: ${phone}`,
        date ? `Target Date: ${date}` : '',
        pax ? `Group Size: ${pax} pax` : '',
        notes ? `Special Requests: ${notes}` : ''
      ].filter(Boolean).join('\n')
    };
  }

  function handleBookingWhatsApp(e) {
    e.preventDefault();
    const form = $('#booking-form');
    if (form && !form.reportValidity()) return;
    const { name, body } = buildInquiryMessage();
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(body)}`, '_blank', 'noopener,noreferrer');
    showToast(t().toastSent.replace('{name}', name || 'Guest'));
    closeBookingModal();
  }

  function handleBookingEmail() {
    const form = $('#booking-form');
    if (form && !form.reportValidity()) return;
    const { name, subject, body } = buildInquiryMessage();
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    showToast(t().toastSent.replace('{name}', name || 'Guest'));
    closeBookingModal();
  }

  /* ---------- Itinerary Modal ---------- */
  function showItineraryDetail(id) {
    const d = t();
    const data = d.itineraries[id];
    if (!data) return;
    state.currentItinId = id;

    const body = $('#itinerary-modal-body');
    if (!body) return;
    body.innerHTML = `
      <span class="eyebrow">${escapeHtml(d.itinBadge)}</span>
      <h3>${escapeHtml(data.title)}</h3>
      <div class="itin-days">
        ${data.days.map(day => `
          <div class="itin-day">
            <div class="itin-day-head">
              <span class="itin-day-badge">${escapeHtml(day.day)}</span>
              <h5>${escapeHtml(day.title)}</h5>
            </div>
            <p>${escapeHtml(day.desc)}</p>
          </div>
        `).join('')}
      </div>
      <div class="itin-actions">
        <button type="button" class="btn btn-primary" id="itin-book-now">${escapeHtml(d.btnBookThis)}</button>
        <button type="button" class="btn btn-outline" id="itin-close-btn">${escapeHtml(d.btnClose)}</button>
      </div>
    `;

    $('#itin-book-now', body).addEventListener('click', () => {
      closeItineraryModal();
      openBookingModal(data.title);
    });
    $('#itin-close-btn', body).addEventListener('click', closeItineraryModal);

    $('#itinerary-modal')?.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeItineraryModal() {
    state.currentItinId = null;
    $('#itinerary-modal')?.classList.remove('open');
    document.body.style.overflow = '';
  }

  /* ---------- Scroll Reveal ---------- */
  function revealAllVisible() {
    const vh = window.innerHeight || 900;
    $$('.reveal').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < vh + 120 && r.bottom > -120) el.classList.add('visible');
    });
  }

  function initScrollReveal() {
    const targets = $$('.reveal');
    if (window.location.hash || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      targets.forEach(el => el.classList.add('visible'));
      return;
    }
    const io = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });
    targets.forEach(el => io.observe(el));
    revealAllVisible();
    window.addEventListener('hashchange', () => targets.forEach(el => el.classList.add('visible')));
  }

  /* ---------- Bind Events & Boot ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    // Language buttons
    $$('.lang-btn').forEach(btn => {
      btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
    });

    // Currency selector
    const curSel = $('#currency-select');
    if (curSel) {
      curSel.addEventListener('change', e => {
        state.currency = e.target.value;
        updatePackagePrices();
        calculateEstimate();
      });
    }

    // Header scroll elevation
    const header = $('#site-header');
    window.addEventListener('scroll', () => {
      header?.classList.toggle('scrolled', window.scrollY > 12);
    }, { passive: true });

    // Mobile menu
    const menuBtn = $('#mobile-menu-btn');
    const mobileMenu = $('#mobile-menu');
    menuBtn?.addEventListener('click', () => {
      const open = mobileMenu.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    $$('#mobile-menu a').forEach(a => a.addEventListener('click', () => {
      mobileMenu?.classList.remove('open');
      menuBtn?.setAttribute('aria-expanded', 'false');
    }));

    // Hero showcase tabs & dots
    $$('.showcase-tab').forEach((btn, i) => btn.addEventListener('click', () => setHeroTab(i)));
    $$('.s-dot').forEach((dot, i) => dot.addEventListener('click', () => setHeroTab(i)));
    const showcaseCard = $('.showcase-card');
    showcaseCard?.addEventListener('mouseenter', stopHeroRotate);
    showcaseCard?.addEventListener('mouseleave', startHeroRotate);

    // Destination filter triggers
    $$('.dest-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        filterPackages(btn.dataset.dest);
        $('#packages')?.scrollIntoView({ behavior: 'smooth' });
      });
    });

    // Package filter pills
    $$('.pkg-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => filterPackages(btn.dataset.filter));
    });

    // Package buttons
    $$('.btn-book-pkg').forEach(btn => {
      btn.addEventListener('click', () => openBookingModal(btn.dataset.pkgTitle || ''));
    });
    $$('.btn-itin-pkg').forEach(btn => {
      btn.addEventListener('click', () => showItineraryDetail(btn.dataset.itin));
    });

    // Open booking modal triggers
    $$('[data-open-booking]').forEach(btn => {
      btn.addEventListener('click', () => {
        mobileMenu?.classList.remove('open');
        openBookingModal(btn.dataset.openBooking || '');
      });
    });

    // Directory tabs
    $$('.dir-tab').forEach(btn => {
      btn.addEventListener('click', () => switchDirTab(btn.dataset.tab));
    });

    // Gallery filter pills
    $$('.gallery-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => filterGallery(btn.dataset.filter));
    });

    // Estimator controls
    ['est-adults', 'est-children', 'est-days', 'est-hotel'].forEach(id => {
      $(`#${id}`)?.addEventListener('input', calculateEstimate);
      $(`#${id}`)?.addEventListener('change', calculateEstimate);
    });
    $$('.vehicle-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.vehicle = btn.dataset.vehicle;
        $$('.vehicle-btn').forEach(b => b.classList.toggle('active', b === btn));
        calculateEstimate();
      });
    });
    $('#est-wa-btn')?.addEventListener('click', dispatchEstimateWhatsApp);

    // Booking modal actions
    $('#booking-form')?.addEventListener('submit', handleBookingWhatsApp);
    $('#btn-booking-email')?.addEventListener('click', handleBookingEmail);
    $('#booking-close-btn')?.addEventListener('click', closeBookingModal);
    $('#booking-modal')?.addEventListener('click', e => {
      if (e.target.id === 'booking-modal') closeBookingModal();
    });

    // Itinerary modal close
    $('#itin-modal-close')?.addEventListener('click', closeItineraryModal);
    $('#itinerary-modal')?.addEventListener('click', e => {
      if (e.target.id === 'itinerary-modal') closeItineraryModal();
    });

    // Lightbox controls
    $('#lightbox-close')?.addEventListener('click', closeLightbox);
    $('#lightbox-prev')?.addEventListener('click', () => stepLightbox(-1));
    $('#lightbox-next')?.addEventListener('click', () => stepLightbox(1));
    $('#lightbox-modal')?.addEventListener('click', e => {
      if (e.target.id === 'lightbox-modal') closeLightbox();
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', e => {
      if ($('#lightbox-modal')?.classList.contains('open')) {
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') stepLightbox(-1);
        if (e.key === 'ArrowRight') stepLightbox(1);
      } else if (e.key === 'Escape') {
        closeBookingModal();
        closeItineraryModal();
      }
    });

    // Initialize language & widgets
    setLanguage(detectInitialLang(), false);
    setHeroTab(0);
    startHeroRotate();
    initScrollReveal();
  });
})();
