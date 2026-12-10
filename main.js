document.addEventListener('DOMContentLoaded', () => {
    const root = document.documentElement;
    const topBar = document.getElementById('top-bar');
    const langButtons = document.querySelectorAll('.seg-btn[data-lang]');
    const themeToggle = document.getElementById('theme-toggle');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const snackbar = document.getElementById('snackbar');

    // Scroll elevation for Material Top App Bar
    window.addEventListener('scroll', () => {
        if (topBar) topBar.classList.toggle('scrolled', window.scrollY > 12);
    }, { passive: true });

    // Theme (default: crisp Material 3 Light, toggleable to Material 3 Dark)
    const savedTheme = localStorage.getItem('md_portfolio_theme') || 'light';
    root.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    function updateThemeIcon(theme) {
        if (!themeToggle) return;
        const icon = themeToggle.querySelector('i');
        if (icon) icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            root.setAttribute('data-theme', next);
            localStorage.setItem('md_portfolio_theme', next);
            updateThemeIcon(next);
        });
    }

    // Language switcher (EN / UA)
    let currentLang = localStorage.getItem('md_portfolio_lang') || 'en';
    if (currentLang !== 'en' && currentLang !== 'ua') currentLang = 'en';

    function setLang(lang) {
        currentLang = lang;
        localStorage.setItem('md_portfolio_lang', lang);
        root.setAttribute('lang', lang === 'ua' ? 'uk' : 'en');
        document.title = lang === 'ua'
            ? 'Михайло Денисенко — Fullstack-розробник'
            : 'Mykhailo Denysenko — Fullstack Developer';

        document.querySelectorAll('[data-en]').forEach((el) => {
            const val = el.dataset[lang] || el.dataset.en || '';
            if (val) el.innerHTML = val;
        });

        langButtons.forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.lang === lang);
        });
    }

    langButtons.forEach((btn) => {
        btn.addEventListener('click', () => setLang(btn.dataset.lang));
    });
    setLang(currentLang);

    // Mobile drawer
    if (mobileMenuBtn && mobileDrawer) {
        mobileMenuBtn.addEventListener('click', () => {
            const open = mobileDrawer.classList.toggle('open');
            mobileMenuBtn.setAttribute('aria-expanded', String(open));
            mobileDrawer.setAttribute('aria-hidden', String(!open));
        });

        mobileDrawer.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => {
                mobileDrawer.classList.remove('open');
                mobileMenuBtn.setAttribute('aria-expanded', 'false');
                mobileDrawer.setAttribute('aria-hidden', 'true');
            });
        });
    }

    // M3 Project Filter Chips
    const filterChips = document.querySelectorAll('.filter-chip');
    const projectItems = document.querySelectorAll('[data-category]');

    filterChips.forEach((chip) => {
        chip.addEventListener('click', () => {
            const filter = chip.dataset.filter;
            filterChips.forEach((c) => c.classList.toggle('active', c === chip));
            projectItems.forEach((item) => {
                const match = filter === 'all' || item.dataset.category === filter;
                item.classList.toggle('hidden', !match);
            });
        });
    });

    // Copy to clipboard + M3 Snackbar
    let snackTimer;
    function showSnackbar(text) {
        if (!snackbar) return;
        snackbar.textContent = text;
        snackbar.classList.add('show');
        clearTimeout(snackTimer);
        snackTimer = setTimeout(() => snackbar.classList.remove('show'), 2200);
    }

    document.querySelectorAll('.copy-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const val = btn.dataset.copy;
            if (!val) return;
            try {
                await navigator.clipboard.writeText(val);
                showSnackbar(currentLang === 'ua' ? `Скопійовано: ${val}` : `Copied: ${val}`);
            } catch {
                showSnackbar(val);
            }
        });
    });

    // M3 Dialog Lightbox
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');

    const galleryCards = Array.from(document.querySelectorAll('.gallery-card[data-lightbox]'));
    const allTriggers = Array.from(document.querySelectorAll('[data-lightbox]'));
    let activeIndex = 0;

    function openLightbox(src, captionEn, captionUa) {
        const idx = galleryCards.findIndex((el) => el.dataset.lightbox === src);
        activeIndex = idx >= 0 ? idx : 0;
        lightboxImg.src = src;
        const caption = currentLang === 'ua' ? (captionUa || captionEn) : (captionEn || captionUa);
        lightboxImg.alt = caption || '';
        lightboxCaption.textContent = caption || '';
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function showSlide(nextIdx) {
        if (!galleryCards.length) return;
        activeIndex = (nextIdx + galleryCards.length) % galleryCards.length;
        const item = galleryCards[activeIndex];
        openLightbox(item.dataset.lightbox, item.dataset.captionEn, item.dataset.captionUa);
    }

    function closeLightbox() {
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    allTriggers.forEach((trigger) => {
        trigger.addEventListener('click', () => {
            openLightbox(trigger.dataset.lightbox, trigger.dataset.captionEn, trigger.dataset.captionUa);
        });
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener('click', () => showSlide(activeIndex - 1));
    if (lightboxNext) lightboxNext.addEventListener('click', () => showSlide(activeIndex + 1));

    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (!lightbox || !lightbox.classList.contains('open')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') showSlide(activeIndex - 1);
        if (e.key === 'ArrowRight') showSlide(activeIndex + 1);
    });
});
