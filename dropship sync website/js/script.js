/* js/site.js
   Unified scripts:
   - Simple mobile hamburger toggle (stacked mobile menu)
   - Single open/close handler (ARIA, body-scroll lock, outside click, Escape)
   - Navbar contrast detection (toggle .navbar--inverted)
   - MutationObserver to re-evaluate when DOM changes
   - Footer map loader + advanced marker (added)
*/

(function () {
    // Run after DOM ready
    function ready(fn) {
        if (document.readyState !== 'loading') fn();
        else document.addEventListener('DOMContentLoaded', fn);
    }

    ready(function () {
        /****************************************************************
         * Element refs
         ****************************************************************/
        const navbar = document.querySelector('.navbar');
        const navInner = document.querySelector('.nav-inner');
        const hamburger = document.querySelector('.hamburger');
        const mobileMenu = document.getElementById('mobileMenu');

        /****************************************************************
         * SIMPLE MOBILE TOGGLE
         ****************************************************************/
        (function setupSimpleMobileToggle() {
            if (!hamburger || !mobileMenu) return;

            function setOpenState(isOpen) {
                mobileMenu.classList.toggle('open', Boolean(isOpen));
                hamburger.classList.toggle('open', Boolean(isOpen));
                hamburger.setAttribute('aria-expanded', String(Boolean(isOpen)));
                mobileMenu.setAttribute('aria-hidden', String(!isOpen));
                if (isOpen) document.body.style.overflow = 'hidden';
                else document.body.style.overflow = '';
                if (navbar) navbar.classList.toggle('navbar--inverted', Boolean(isOpen));
            }

            function onHamburgerClick(e) {
                e.stopPropagation();
                const willOpen = !mobileMenu.classList.contains('open');
                setOpenState(willOpen);
            }

            function closeOnEscape(ev) {
                if (ev.key === 'Escape' && mobileMenu.classList.contains('open')) {
                    setOpenState(false);
                }
            }
            function closeOnOutsideClick(ev) {
                if (!mobileMenu.classList.contains('open')) return;
                const t = ev.target;
                if (!navbar.contains(t) && !mobileMenu.contains(t)) {
                    setOpenState(false);
                }
            }

            function onViewportResizeClose() {
                const desktopBreakpoint = 768;
                if (window.innerWidth >= desktopBreakpoint && mobileMenu.classList.contains('open')) {
                    setOpenState(false);
                }
            }

            hamburger.addEventListener('click', onHamburgerClick);
            // close mobile menu when login or signup in the mobile menu are pressed
            const mobileLoginBtn = document.getElementById('mobileLogin');
            const mobileSignupBtn = document.getElementById('mobileSignup');
            if (mobileLoginBtn) mobileLoginBtn.addEventListener('click', (ev) => { ev.preventDefault(); setOpenState(false); });
            if (mobileSignupBtn) mobileSignupBtn.addEventListener('click', (ev) => { ev.preventDefault(); setOpenState(false); });
            document.addEventListener('keydown', closeOnEscape);
            document.addEventListener('click', closeOnOutsideClick);
            window.addEventListener('resize', onViewportResizeClose, { passive: true });

            hamburger.setAttribute('aria-expanded', 'false');
            mobileMenu.setAttribute('aria-hidden', 'true');
        })();

        // Safety: on desktop widths ensure mobile UI is fully removed and scrolling restored
        (function ensureMobileUIRemovedOnDesktop() {
            function cleanupIfDesktop() {
                try {
                    const mm = document.getElementById('mobileMenu');
                    const hb = document.querySelector('.hamburger');
                    if (window.innerWidth >= 769) {
                        if (mm && mm.classList.contains('open')) mm.classList.remove('open');
                        if (hb && hb.classList.contains('open')) hb.classList.remove('open');
                        if (hb) hb.setAttribute('aria-expanded', 'false');
                        if (mm) mm.setAttribute('aria-hidden', 'true');
                        document.body.style.overflow = '';
                    }
                } catch (e) { /* ignore */ }
            }
            window.addEventListener('resize', cleanupIfDesktop, { passive: true });
            // run once on load to ensure we're in a clean state
            cleanupIfDesktop();
        })();

        /****************************************************************
         * NAVBAR CONTRAST DETECTION
         ****************************************************************/
        (function setupNavbarContrast() {
            if (!navbar) return;

            function hasLightContrastAncestor(el) {
                if (!el) return false;
                return Boolean(el.closest && el.closest('[data-nav-contrast="light"]'));
            }

            function sampleElementsUnderNavbar() {
                const rect = navbar.getBoundingClientRect();
                if (!rect) return [];
                const y = Math.round(rect.bottom + 4);
                const points = [
                    Math.round(rect.left + rect.width * 0.5),
                    Math.round(rect.left + rect.width * 0.2),
                    Math.round(rect.left + rect.width * 0.8)
                ];
                const elements = [];
                for (const x of points) {
                    try {
                        const el = document.elementFromPoint(x, y);
                        if (el) elements.push(el);
                    } catch (err) { }
                }
                return elements;
            }

            function shouldInvertNavbar() {
                const sampled = sampleElementsUnderNavbar();
                if (!sampled.length) return false;
                return sampled.some(el => hasLightContrastAncestor(el));
            }

            let ticking = false;
            function updateContrast() {
                const invert = shouldInvertNavbar();
                navbar.classList.toggle('navbar--inverted', invert);
            }
            function scheduleUpdate() {
                if (!ticking) {
                    window.requestAnimationFrame(() => {
                        updateContrast();
                        ticking = false;
                    });
                    ticking = true;
                }
            }

            window.addEventListener('load', scheduleUpdate, { passive: true });
            window.addEventListener('scroll', scheduleUpdate, { passive: true });
            window.addEventListener('resize', scheduleUpdate, { passive: true });

            const mo = new MutationObserver(scheduleUpdate);
            mo.observe(document.body, { childList: true, subtree: true, attributes: true });

            scheduleUpdate();
        })();

        /****************************************************************
         * FOOTER MAP LOADER + ADVANCED MARKER
         *
         * Usage:
         * 1) Add this HTML to your footer:
         *    <div class="footer-map-container"><div id="footer-map"></div></div>
         * 2) Replace API_KEY_HERE with your Google Maps JS API key.
         * 3) Replace MARKER_DATA_URI_OR_URL with either:
         *      - a base64 data URI string (long) OR
         *      - a hosted path '/images/dropship-marker.png'
         ****************************************************************/

        (function setupFooterMap() {
            const footerMapEl = document.getElementById('footer-map');
            if (!footerMapEl) return; // nothing to do if map container missing

            // === CONFIGURE THESE VALUES ===
            const GOOGLE_MAPS_API_KEY = 'API_KEY_HERE'; // <-- Replace with your API key
            const MARKER_DATA_URI_OR_URL = 'MARKER_DATA_URI_OR_URL'; // <-- Replace with data URI or hosted url
            const MAP_CENTER = { lat: 28.6139, lng: 77.2090 }; // adjust as needed
            const MAP_ZOOM = 14;
            const MARKER_SIZE_PX = 64; // change to 48/40 to make marker smaller
            // ================================

            // ensure container has sensible styles if not present in CSS
            footerMapEl.style.width = footerMapEl.style.width || '100%';
            footerMapEl.style.minHeight = footerMapEl.style.minHeight || '220px';

            // dynamic loader for Google Maps JS
            function loadGoogleMaps(apiKey, cbName) {
                // if already present and loaded, resolve immediately
                if (window.google && window.google.maps) return Promise.resolve();
                return new Promise((resolve, reject) => {
                    // If script tag already exists, wait for callback via global
                    const existing = document.querySelector('script[data-gmaps-loader]');
                    if (existing) {
                        // Wait a bit for the script to initialize
                        let retries = 0;
                        const wait = () => {
                            if (window.google && window.google.maps) return resolve();
                            retries++;
                            if (retries > 80) return reject(new Error('Google Maps JS load timeout'));
                            setTimeout(wait, 100);
                        };
                        wait();
                        return;
                    }

                    // create global callback name
                    const callbackName = 'initFooterMap_' + String(Math.random()).slice(2);
                    // expose a temporary callback that resolves the promise
                    window[callbackName] = function () {
                        resolve();
                        try { delete window[callbackName]; } catch (e) { }
                    };

                    const src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&callback=${callbackName}`;
                    const s = document.createElement('script');
                    s.async = true;
                    s.defer = true;
                    s.setAttribute('data-gmaps-loader', '1');
                    s.src = src;
                    s.onerror = () => {
                        reject(new Error('Failed to load Google Maps JS'));
                        try { delete window[callbackName]; } catch (e) { }
                    };
                    document.head.appendChild(s);
                });
            }

            // create the marker element (content) for AdvancedMarkerElement
            function createMarkerContent(iconUrl, sizePx) {
                const wrap = document.createElement('div');
                wrap.className = 'advanced-marker';
                wrap.style.display = 'inline-block';
                wrap.style.lineHeight = '0';
                // image element
                const img = document.createElement('img');
                img.src = iconUrl;
                img.alt = 'Our location';
                img.style.width = sizePx + 'px';
                img.style.height = sizePx + 'px';
                img.style.display = 'block';
                img.style.userSelect = 'none';
                img.style.pointerEvents = 'auto'; // allow clicking
                wrap.appendChild(img);
                return wrap;
            }

            // actually initialize the map once google maps script is ready
            function initMap() {
                try {
                    const map = new google.maps.Map(footerMapEl, {
                        center: MAP_CENTER,
                        zoom: MAP_ZOOM,
                        fullscreenControl: true,
                        streetViewControl: false,
                        mapTypeControl: false,
                    });

                    // if AdvancedMarkerElement exists, use it
                    if (google.maps.marker && google.maps.marker.AdvancedMarkerElement) {
                        const content = createMarkerContent(MARKER_DATA_URI_OR_URL, MARKER_SIZE_PX);
                        const adv = new google.maps.marker.AdvancedMarkerElement({
                            map,
                            position: MAP_CENTER,
                            content,
                            title: 'Our Location'
                        });

                        // make clicking the marker open Google Maps search for lat/lng
                        content.addEventListener('click', function () {
                            const q = `${MAP_CENTER.lat},${MAP_CENTER.lng}`;
                            window.open('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q), '_blank');
                        });
                    } else {
                        // fallback to legacy Marker API (still works)
                        const icon = {
                            url: MARKER_DATA_URI_OR_URL,
                            scaledSize: new google.maps.Size(MARKER_SIZE_PX, MARKER_SIZE_PX),
                            // anchor: not directly supported on legacy marker via object; you can tweak if required
                        };
                        const marker = new google.maps.Marker({
                            position: MAP_CENTER,
                            map,
                            title: 'Our Location',
                            icon: icon
                        });
                        marker.addListener('click', function () {
                            const q = `${MAP_CENTER.lat},${MAP_CENTER.lng}`;
                            window.open('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q), '_blank');
                        });
                    }
                } catch (err) {
                    // surface errors in console, but do not break other scripts
                    console.error('footer map init failed:', err);
                }
            }

            // orchestrate loading and init; if key looks placeholder, bail with console notice
            if (!GOOGLE_MAPS_API_KEY || GOOGLE_MAPS_API_KEY === 'API_KEY_HERE') {
                console.warn('Footer map not loaded: set GOOGLE_MAPS_API_KEY in site.js');
                return;
            }
            if (!MARKER_DATA_URI_OR_URL || MARKER_DATA_URI_OR_URL === 'MARKER_DATA_URI_OR_URL') {
                console.warn('Footer map loaded but marker is placeholder. Set MARKER_DATA_URI_OR_URL to a hosted image path or base64 data URI.');
            }

            loadGoogleMaps(GOOGLE_MAPS_API_KEY).then(() => {
                initMap();
            }).catch((err) => {
                console.error('Failed to load Google Maps:', err);
            });
        })();

        /****************************************************************
         * HERO CARD IMAGE: reveal .loaded when each image is loaded
         ****************************************************************/
        (function initHeroCardImages() {
            const imgs = document.querySelectorAll('.hero-card-image');
            if (!imgs || !imgs.length) return;
            imgs.forEach(img => {
                // use data-src if provided
                if (img.dataset && img.dataset.src && (!img.getAttribute('src') || img.getAttribute('src') !== img.dataset.src)) {
                    img.src = img.dataset.src;
                }
                if (img.complete && img.naturalWidth !== 0) img.classList.add('loaded');
                else img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
            });
        })();

        /****************************************************************
         * OPTIONAL: focus trap or more advanced keyboard behavior could be
         * added here later if needed (kept intentionally simple for now).
         ****************************************************************/
    }); // end ready
})(); // end module IIFE

// Scroll-triggered dashboard reveal
(function () {
    const dashboard = document.querySelector('.reveal-dashboard');
    if (!dashboard) return;

    const observer = new IntersectionObserver(
        ([entry]) => {
            if (entry.isIntersecting) {
                dashboard.classList.add('reveal-active');
                observer.unobserve(dashboard); // animate once only
            }
        },
        {
            threshold: 0.3, // triggers when 30% visible
        }
    );

    observer.observe(dashboard);
})();


// Dashboard content reveal on scroll


document.addEventListener('DOMContentLoaded', function () {
    const elements = document.querySelectorAll('.reveal-dashboard');

    if (!elements.length) return;

    if (!('IntersectionObserver' in window)) {
        elements.forEach(el => el.classList.add('reveal-active'));
        return;
    }

    const observer = new IntersectionObserver(
        function (entries, obs) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('reveal-active');
                    obs.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.25,
            rootMargin: '0px 0px -60px 0px'
        }
    );

    elements.forEach(el => observer.observe(el));
});





// Path to Profitable Section: animate on scroll

    const revealElements = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver(
    entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                revealObserver.unobserve(entry.target);
            }
        });
    },
    {
        threshold: 0.15
    }
    );

  revealElements.forEach(el => revealObserver.observe(el));
