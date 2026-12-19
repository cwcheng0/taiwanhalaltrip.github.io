/* =========================================================
   Taiwan Halal Trip - Interactive Scripts (EN / ZH / ID)
   ========================================================= */
(function () {
    const RATES = {
        USD: { symbol: '$', rate: 1 },
        TWD: { symbol: 'NT$', rate: 32 },
        MYR: { symbol: 'RM', rate: 4.45 },
        SGD: { symbol: 'S$', rate: 1.34 },
        IDR: { symbol: 'Rp', rate: 15800 }
    };

    let currentCurrency = 'USD';

    // 1. Language Switcher (en, zh, id)
    function setLanguage(lang) {
        document.body.classList.remove('lang-en', 'lang-zh', 'lang-id');
        document.body.classList.add('lang-' + lang);
        document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : lang;

        document.querySelectorAll('.lang-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.lang === lang);
        });
        try { localStorage.setItem('tht_lang', lang); } catch (e) {}
    }

    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
    });

    const savedLang = (() => {
        try { return localStorage.getItem('tht_lang'); } catch (e) { return null; }
    })();
    if (savedLang && ['en', 'zh', 'id'].includes(savedLang)) {
        setLanguage(savedLang);
    }

    // 2. Mobile Menu Toggle
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
        navLinks.querySelectorAll('a').forEach(a => {
            a.addEventListener('click', () => navLinks.classList.remove('open'));
        });
    }

    // 3. Currency Formatter & Converter
    function formatMoney(usdAmount) {
        const info = RATES[currentCurrency] || RATES.USD;
        const val = Math.round(usdAmount * info.rate);
        return info.symbol + val.toLocaleString('en-US');
    }

    function updateAllPrices() {
        document.querySelectorAll('.pkg-price').forEach(el => {
            const usd = parseFloat(el.dataset.usd || '0');
            const valEl = el.querySelector('.price-val');
            if (valEl) valEl.textContent = formatMoney(usd);
        });
        calculateEstimate();
    }

    const currencySelect = document.getElementById('currencySelect');
    if (currencySelect) {
        currencySelect.addEventListener('change', (e) => {
            currentCurrency = e.target.value;
            updateAllPrices();
        });
    }

    // 4. Package Filter
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.dataset.filter;
            document.querySelectorAll('.pkg-card').forEach(card => {
                const match = filter === 'all' || card.dataset.category === filter;
                card.classList.toggle('hidden', !match);
            });
        });
    });

    // 5. Directory Tabs
    document.querySelectorAll('.dir-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.dir-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.dir-panel').forEach(p => p.classList.remove('active'));
            btn.classList.add('active');
            const panel = document.getElementById('tab-' + btn.dataset.tab);
            if (panel) panel.classList.add('active');
        });
    });

    // 6. Interactive Price Estimator
    function calculateEstimate() {
        const adultsEl = document.getElementById('calcAdults');
        if (!adultsEl) return;
        const adults = Math.max(1, parseInt(adultsEl.value || '4', 10));
        const kids = Math.max(0, parseInt(document.getElementById('calcKids').value || '0', 10));
        const days = Math.max(1, parseInt(document.getElementById('calcDays').value || '5', 10));
        const hotelPerNight = parseFloat(document.getElementById('calcHotel').value || '160');
        const vehiclePerDay = parseFloat(document.getElementById('calcVehicle').value || '240');

        const rooms = Math.ceil((adults + kids * 0.5) / 2);
        const nights = Math.max(0, days - 1);
        const mealsAndTickets = (adults * 55 + kids * 35) * days;
        const totalUsd = (rooms * hotelPerNight * nights) + (vehiclePerDay * days) + mealsAndTickets;
        const perPaxUsd = totalUsd / (adults + kids);

        document.getElementById('calcTotal').textContent = formatMoney(totalUsd);
        document.getElementById('calcPerPax').textContent = `Approx. ${formatMoney(perPaxUsd)} / person (${days} Days)`;

        const msg = encodeURIComponent(
            `Hello Taiwan Halal Trip! I'd like a quote for ${adults} adults, ${kids} children, ${days} days. Est: ${formatMoney(totalUsd)}.`
        );
        const waBtn = document.getElementById('waEstimateBtn');
        if (waBtn) waBtn.href = `https://wa.me/886912345678?text=${msg}`;
    }

    ['calcAdults', 'calcKids', 'calcDays', 'calcHotel', 'calcVehicle'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('input', calculateEstimate);
    });
    calculateEstimate();

    // 7. FAQ Accordion
    document.querySelectorAll('.faq-q').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.parentElement.classList.toggle('open');
        });
    });
})();

// 8. Contact Form (opens mailto with prefilled content)
const contactForm = document.getElementById('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const name = document.getElementById('cName').value.trim();
        const email = document.getElementById('cEmail').value.trim();
        const date = document.getElementById('cDate').value || 'Flexible';
        const pax = document.getElementById('cPax').value || '4';
        const msg = document.getElementById('cMsg').value.trim();

        const subject = encodeURIComponent(`Taiwan Halal Trip Inquiry - ${name} (${pax} Pax)`);
        const body = encodeURIComponent(
            `Name: ${name}
Email: ${email}
Preferred Date: ${date}
Group Size: ${pax}

Message:
${msg}`
        );
        window.location.href = `mailto:mike@taiwanhalaltrip.com?subject=${subject}&body=${body}`;
    });
}
