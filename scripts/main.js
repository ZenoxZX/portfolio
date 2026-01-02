/**
 * Portfolio Website - Main JavaScript
 * Aygün Özgür - Lead Game Developer
 */

// ============================================
// DOM Ready
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initScrollAnimations();
    initMobileMenu();
    initSmoothScroll();
    initCopyEmail();
    initNavHighlight();
    initFPSCounter();
    initKonamiCode();
    initConsoleMessage();
});

// ============================================
// Scroll Animations (Intersection Observer)
// ============================================
function initScrollAnimations() {
    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -50px 0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Add staggered delay for items in the same section
                const delay = entry.target.dataset.delay || 0;
                setTimeout(() => {
                    entry.target.classList.add('animated');
                }, delay);

                // Optionally unobserve after animation
                // observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe all elements with animate-on-scroll class
    const animatedElements = document.querySelectorAll('.animate-on-scroll');
    animatedElements.forEach((el, index) => {
        // Add staggered delay based on position within section
        const parent = el.closest('section');
        if (parent) {
            const siblings = parent.querySelectorAll('.animate-on-scroll');
            const siblingIndex = Array.from(siblings).indexOf(el);
            el.dataset.delay = siblingIndex * 100;
        }
        observer.observe(el);
    });
}

// ============================================
// Mobile Menu Toggle
// ============================================
function initMobileMenu() {
    const menuToggle = document.querySelector('.nav__mobile-toggle');
    const mobileMenu = document.querySelector('.mobile-menu');
    const mobileMenuClose = document.querySelector('.mobile-menu__close');
    const mobileNavLinks = document.querySelectorAll('.mobile-menu__link');

    if (!menuToggle || !mobileMenu) return;

    menuToggle.addEventListener('click', () => {
        mobileMenu.classList.add('active');
        document.body.style.overflow = 'hidden';
    });

    mobileMenuClose?.addEventListener('click', () => {
        closeMobileMenu();
    });

    // Close on link click
    mobileNavLinks.forEach(link => {
        link.addEventListener('click', () => {
            closeMobileMenu();
        });
    });

    // Close on backdrop click
    mobileMenu.addEventListener('click', (e) => {
        if (e.target === mobileMenu) {
            closeMobileMenu();
        }
    });

    // Close on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobileMenu.classList.contains('active')) {
            closeMobileMenu();
        }
    });

    function closeMobileMenu() {
        mobileMenu.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// ============================================
// Smooth Scroll Navigation
// ============================================
function initSmoothScroll() {
    const navLinks = document.querySelectorAll('a[href^="#"]');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href === '#') return;

            e.preventDefault();
            const target = document.querySelector(href);

            if (target) {
                const navHeight = document.querySelector('.nav')?.offsetHeight || 0;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 20;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ============================================
// Copy Email to Clipboard
// ============================================
function initCopyEmail() {
    // Find contact cards with data-copy attribute
    const copyElements = document.querySelectorAll('[data-copy]');

    copyElements.forEach(element => {
        element.addEventListener('click', async (e) => {
            e.preventDefault();
            const textToCopy = element.dataset.copy;

            try {
                await navigator.clipboard.writeText(textToCopy);
                showToast('Email copied to clipboard!');

                // Visual feedback on the copy hint
                const copyHint = element.querySelector('.contact-card__copy');
                if (copyHint) {
                    const originalText = copyHint.textContent;
                    copyHint.textContent = 'Copied!';
                    copyHint.style.color = 'var(--accent-primary)';

                    setTimeout(() => {
                        copyHint.textContent = originalText;
                        copyHint.style.color = '';
                    }, 2000);
                }
            } catch (err) {
                // Fallback for older browsers
                const textarea = document.createElement('textarea');
                textarea.value = textToCopy;
                textarea.style.position = 'fixed';
                textarea.style.opacity = '0';
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
                showToast('Email copied to clipboard!');
            }
        });
    });
}

// ============================================
// Toast Notification
// ============================================
function showToast(message, duration = 3000) {
    const toast = document.getElementById('toast');
    const toastMessage = toast?.querySelector('.toast-message');

    if (!toast || !toastMessage) return;

    toastMessage.textContent = message;
    toast.classList.add('active');

    setTimeout(() => {
        toast.classList.remove('active');
    }, duration);
}

// ============================================
// Navigation Highlight on Scroll
// ============================================
function initNavHighlight() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav__link');

    if (sections.length === 0 || navLinks.length === 0) return;

    const observerOptions = {
        root: null,
        rootMargin: '-20% 0px -80% 0px',
        threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');

                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, observerOptions);

    sections.forEach(section => observer.observe(section));
}

// ============================================
// FPS Counter Easter Egg
// ============================================
function initFPSCounter() {
    const fpsCounter = document.querySelector('.fps-counter');
    if (!fpsCounter) return;

    let frameCount = 0;
    let lastTime = performance.now();
    let fps = 60;

    function updateFPS() {
        frameCount++;
        const currentTime = performance.now();

        if (currentTime - lastTime >= 1000) {
            fps = Math.round(frameCount * 1000 / (currentTime - lastTime));
            frameCount = 0;
            lastTime = currentTime;

            const fpsValue = fpsCounter.querySelector('.fps-value');
            if (fpsValue) {
                fpsValue.textContent = fps;
            }
        }

        requestAnimationFrame(updateFPS);
    }

    requestAnimationFrame(updateFPS);
}

// ============================================
// Konami Code Easter Egg
// ============================================
function initKonamiCode() {
    const konamiCode = [
        'ArrowUp', 'ArrowUp',
        'ArrowDown', 'ArrowDown',
        'ArrowLeft', 'ArrowRight',
        'ArrowLeft', 'ArrowRight',
        'KeyB', 'KeyA'
    ];
    let konamiIndex = 0;

    document.addEventListener('keydown', (e) => {
        if (e.code === konamiCode[konamiIndex]) {
            konamiIndex++;

            if (konamiIndex === konamiCode.length) {
                activateKonamiEasterEgg();
                konamiIndex = 0;
            }
        } else {
            konamiIndex = 0;
        }
    });
}

function activateKonamiEasterEgg() {
    showToast('Achievement Unlocked: Konami Master!', 5000);
    createConfetti();
}

function createConfetti() {
    const colors = ['#da7756', '#e8956f', '#f5f5f4', '#a8a8a8', '#FFD700'];
    const confettiCount = 150;

    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.cssText = `
            position: fixed;
            width: ${Math.random() * 10 + 5}px;
            height: ${Math.random() * 10 + 5}px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            left: ${Math.random() * 100}vw;
            top: -20px;
            opacity: ${Math.random() * 0.5 + 0.5};
            border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
            pointer-events: none;
            z-index: 10000;
            animation: confettiFall ${Math.random() * 3 + 2}s linear forwards;
        `;
        document.body.appendChild(confetti);

        setTimeout(() => confetti.remove(), 5000);
    }

    // Add confetti animation if not exists
    if (!document.getElementById('confetti-styles')) {
        const style = document.createElement('style');
        style.id = 'confetti-styles';
        style.textContent = `
            @keyframes confettiFall {
                0% {
                    transform: translateY(0) rotate(0deg);
                    opacity: 1;
                }
                100% {
                    transform: translateY(100vh) rotate(720deg);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// ============================================
// Console Message Easter Egg
// ============================================
function initConsoleMessage() {
    const styles = [
        'color: #da7756',
        'font-size: 24px',
        'font-weight: bold',
        'text-shadow: 2px 2px 0 #1a1a1f'
    ].join(';');

    const subStyles = [
        'color: #e8956f',
        'font-size: 14px'
    ].join(';');

    console.log('%c Hey there, fellow developer!', styles);
    console.log('%c Looking for a Lead Game Developer? You found one!', subStyles);
    console.log('%c 10+ years Unity | 50M+ Downloads | 12-person team', subStyles);
    console.log('%c Contact: aygunozmen@gmail.com', subStyles);
}

// ============================================
// Utility: Debounce
// ============================================
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ============================================
// Utility: Throttle
// ============================================
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// ============================================
// Parallax Effect (Optional - Performance Conscious)
// ============================================
function initParallax() {
    const parallaxElements = document.querySelectorAll('[data-parallax]');
    if (parallaxElements.length === 0) return;

    const handleParallax = throttle(() => {
        const scrollY = window.pageYOffset;

        parallaxElements.forEach(el => {
            const speed = parseFloat(el.dataset.parallax) || 0.5;
            const offset = scrollY * speed;
            el.style.transform = `translateY(${offset}px)`;
        });
    }, 16);

    window.addEventListener('scroll', handleParallax);
}

// ============================================
// Stat Counter Animation
// ============================================
function animateStatCounters() {
    const statNumbers = document.querySelectorAll('.stat-number');

    statNumbers.forEach(stat => {
        const target = stat.textContent;
        const hasPlus = target.includes('+');
        const hasPercent = target.includes('%');
        const hasX = target.includes('x');
        const hasM = target.includes('M');

        // Extract numeric value
        let numericValue = parseFloat(target.replace(/[^0-9.]/g, ''));
        if (isNaN(numericValue)) return;

        let suffix = '';
        if (hasPlus) suffix = '+';
        if (hasPercent) suffix = '%' + (target.includes(' ↓') ? ' ↓' : '');
        if (hasX) suffix = 'x';
        if (hasM) suffix = 'M+';

        const duration = 2000;
        const startTime = performance.now();
        const startValue = 0;

        function updateCounter(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Easing function
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            const currentValue = startValue + (numericValue - startValue) * easeOutQuart;

            if (hasM) {
                stat.textContent = Math.round(currentValue) + suffix;
            } else if (hasX) {
                stat.textContent = currentValue.toFixed(1) + suffix;
            } else {
                stat.textContent = Math.round(currentValue) + suffix;
            }

            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            }
        }

        // Trigger animation when visible
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    requestAnimationFrame(updateCounter);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        observer.observe(stat);
    });
}

// Initialize stat counters
document.addEventListener('DOMContentLoaded', animateStatCounters);
