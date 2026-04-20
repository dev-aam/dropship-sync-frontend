/* ===============================
   Pricing Accordion
   =============================== */
(function () {
    const cards = document.querySelectorAll('.plan-card');

    cards.forEach(card => {
        function toggle() {
            const isOpen = card.getAttribute('aria-expanded') === 'true';

            cards.forEach(c => {
                c.setAttribute('aria-expanded', 'false');
                c.classList.remove('active');
            });

            if (!isOpen) {
                card.setAttribute('aria-expanded', 'true');
                card.classList.add('active');
            }
        }

        card.addEventListener('click', toggle);

        card.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggle();
            }
        });
    });
})();




/* ===============================
   Scroll Reveal Observer
   =============================== */
(function () {
    const elements = document.querySelectorAll('.pricing-intro, .plan-card');

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    elements.forEach(el => {
        el.classList.add('reveal');
        observer.observe(el);
    });
})();

/* ===============================
   Animated Price Count-Up
   =============================== */
function animateNumber(el, to) {
    let start = 0;
    const duration = 600;
    const startTime = performance.now();

    function update(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const value = Math.floor(progress * to);
        el.firstChild.textContent = `$${value}`;
        if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
}

/* ===============================
   Pricing – Monthly / Yearly Toggle
   =============================== */
(function () {
    const toggle = document.querySelector('.billing-toggle input');
    if (!toggle) return;

    const prices = document.querySelectorAll('.price');

    toggle.addEventListener('change', () => {
        prices.forEach(price => {
            const monthly = price.dataset.monthly;
            const yearly = price.dataset.yearly;
            if (!monthly || !yearly) return;

            price.classList.add('switching');

            setTimeout(() => {
                const value = toggle.checked ? yearly : monthly;
                const suffix = toggle.checked ? '/ year' : '/ month';
                price.innerHTML = `$${value} <small>${suffix}</small>`;
                price.classList.remove('switching');
            }, 180);
        });
    });
})();


/* ===============================
   Magnetic Hover Buttons
   =============================== */
    // (function () {
    //     const buttons = document.querySelectorAll('.pricing .btn');

    //     buttons.forEach(btn => {
    //         btn.addEventListener('mousemove', e => {
    //             const rect = btn.getBoundingClientRect();
    //             const x = e.clientX - rect.left - rect.width / 1;
    //             const y = e.clientY - rect.top - rect.height / 1;
    //             btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
    //         });

    //         btn.addEventListener('mouseleave', () => {
    //             btn.style.transform = 'translate(0, 0)';
    //         });
    //     });
    // })();



/* Hook into accordion open */
document.querySelectorAll('.plan-card').forEach(card => {
    card.addEventListener('click', () => {
        const price = card.querySelector('.price');
        if (!price) return;

        const value = price.textContent.replace(/\D/g, '');
        if (!value) return;

        animateNumber(price, Number(value));
    });
});
