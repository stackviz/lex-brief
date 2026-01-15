// Lex Brief - Premium SaaS Interactions
// Smooth scroll reveal, header effects, and tasteful micro-motion

(function () {
    'use strict';

    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Analytics helper
    function trackEvent(eventName, properties) {
        if (typeof gtag === 'function') {
            gtag('event', eventName, properties);
        }
        if (typeof plausible === 'function') {
            plausible(eventName, { props: properties });
        }
        console.log('Event tracked:', eventName, properties);
    }

    // ========================================
    // HEADER SCROLL EFFECT
    // ========================================
    function initHeaderScroll() {
        const header = document.getElementById('header');
        if (!header) return;

        let ticking = false;

        function updateHeader() {
            const scrollY = window.scrollY;

            if (scrollY > 10) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }

            ticking = false;
        }

        window.addEventListener('scroll', function () {
            if (!ticking) {
                requestAnimationFrame(updateHeader);
                ticking = true;
            }
        }, { passive: true });

        updateHeader();
    }

    // ========================================
    // SCROLL REVEAL ANIMATIONS
    // ========================================
    function initScrollReveal() {
        // Strict reduced motion check - disable all revealing animations
        if (prefersReducedMotion) {
            document.querySelectorAll('.reveal').forEach(el => {
                el.classList.add('revealed');
                el.style.transition = 'none';
                el.style.opacity = '1';
                el.style.transform = 'none';
            });
            return; // Exit early, no observers
        }

        // Optimize: Observe sections instead of every individual card
        const sections = document.querySelectorAll('section');
        const observerOptions = {
            root: null,
            rootMargin: '0px 0px -10% 0px', // Slightly earlier trigger
            threshold: 0.1
        };

        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Reveal all .reveal elements inside this section
                    const revealables = entry.target.querySelectorAll('.reveal');
                    revealables.forEach(el => el.classList.add('revealed'));

                    // Stop observing this section once revealed
                    revealObserver.unobserve(entry.target);
                }
            });
        }, observerOptions);

        // Staggered delays are now handled via data-reveal-delay attributes in HTML

        // Observe sections that contain revealable elements
        sections.forEach(section => {
            if (section.querySelector('.reveal')) {
                revealObserver.observe(section);
            }
        });
    }



    // ========================================
    // DEMO TABS
    // ========================================
    // ========================================
    // DEMO SIDEBAR (Mail Client Interface)
    // ========================================
    // ========================================
    // DEMO INTERFACE (Tabs & Panels)
    // ========================================
    function initDemoInterface() {
        // Updated to target .demo-tab instead of .sidebar-item
        const tabs = document.querySelectorAll('.demo-tab');
        const demoPanels = document.querySelectorAll('.demo-panel');

        if (!tabs.length || !demoPanels.length) return;

        function setActiveItem(targetTab) {
            // Update tab state
            tabs.forEach(tab => {
                if (tab.getAttribute('data-tab') === targetTab) {
                    tab.classList.add('active');
                    tab.setAttribute('aria-selected', 'true');
                } else {
                    tab.classList.remove('active');
                    tab.setAttribute('aria-selected', 'false');
                }
            });

            // Update panel state
            demoPanels.forEach(panel => {
                if (panel.getAttribute('data-panel') === targetTab) {
                    panel.classList.add('active');
                } else {
                    panel.classList.remove('active');
                }
            });

            trackEvent('demo_view_changed', { view: targetTab });
        }

        tabs.forEach((tab, index) => {
            // Add click handler
            tab.addEventListener('click', function () {
                const targetTab = this.getAttribute('data-tab');
                setActiveItem(targetTab);
            });

            // Add keyboard navigation (Left/Right)
            tab.addEventListener('keydown', function (e) {
                let targetIndex;

                // Support Left/Right arrows for horizontal tabs
                if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    targetIndex = index === 0 ? tabs.length - 1 : index - 1;
                } else if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    targetIndex = index === tabs.length - 1 ? 0 : index + 1;
                }

                if (targetIndex !== undefined) {
                    tabs[targetIndex].focus();
                    tabs[targetIndex].click();
                }
            });
        });
    }

    // ========================================
    // PRICING TOGGLE
    // ========================================
    // ========================================
    // PRICING TOGGLE (REMOVED)
    // ========================================
    // Pricing is now two static cards, no toggle needed.
    function initPricingToggle() {
        // No-op
    }

    // ========================================
    // FORM SUBMISSION
    // ========================================
    function initSubscribeForm() {
        const form = document.getElementById('subscribeForm');
        if (!form) return;

        form.addEventListener('submit', function (e) {
            e.preventDefault();

            const emailInput = document.getElementById('email');
            const email = emailInput.value.trim();
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!email || !emailRegex.test(email)) {
                alert('Please enter a valid email address.');
                emailInput.focus();
                return;
            }

            trackEvent('email_submitted', {
                email_domain: email.split('@')[1]
            });

            alert(`Thank you! Check your inbox at ${email} for next steps.`);
            form.reset();
        });
    }

    // ========================================
    // CTA TRACKING
    // ========================================
    function initCTATracking() {
        const ctaButtons = document.querySelectorAll('.btn-primary, .btn-secondary');

        ctaButtons.forEach(button => {
            button.addEventListener('click', function () {
                if (this.tagName !== 'BUTTON' || this.type !== 'submit') {
                    const section = this.closest('section')?.className.split(' ')[0] || 'header';
                    trackEvent('cta_clicked', {
                        location: section,
                        text: this.textContent.trim()
                    });
                }
            });
        });
    }

    // ========================================
    // SMOOTH SCROLL
    // ========================================
    function initSmoothScroll() {
        const links = document.querySelectorAll('a[href^="#"]');

        links.forEach(link => {
            link.addEventListener('click', function (e) {
                const href = this.getAttribute('href');

                if (href === '#') {
                    e.preventDefault();
                    return;
                }

                const target = document.querySelector(href);

                if (target) {
                    e.preventDefault();

                    const header = document.querySelector('.header');
                    const headerHeight = header ? header.offsetHeight : 0;
                    const targetPosition = target.offsetTop - headerHeight - 32;

                    window.scrollTo({
                        top: targetPosition,
                        behavior: prefersReducedMotion ? 'auto' : 'smooth'
                    });
                }
            });
        });
    }

    // ========================================
    // INITIALIZE
    // ========================================
    function init() {
        initHeaderScroll();
        initScrollReveal();

        initDemoInterface();
        initPricingToggle();
        initSubscribeForm();
        initCTATracking();
        initSmoothScroll();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
