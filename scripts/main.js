// Portfolio – redesign (temp)
(() => {
    'use strict';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---------- Dot-wave background ----------
    // A grid of points on a ground plane, displaced by travelling sine waves
    // and projected with a simple perspective camera. Near dots are larger
    // and softer, far dots are small: reads as a rolling 3D surface.
    function initWave(canvas) {
        const ctx = canvas.getContext('2d');
        const rgb = getComputedStyle(document.documentElement).getPropertyValue('--wave').trim() || '64,196,170';
        let w = 0, h = 0, dpr = 1, running = false, raf = 0;
        const COLS = 70, ROWS = 46;          // grid resolution
        const NEAR = 1.2, FAR = 9.0;         // depth range (world units)
        const SPAN = 7.5;                    // half width of the plane at far depth
        const CAM_H = 1.25;                  // camera height above the plane

        function resize() {
            const r = canvas.getBoundingClientRect();
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = r.width; h = r.height;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function height(x, z, t) {
            return 0.32 * Math.sin(x * 0.9 + t * 1.3 + z * 0.35)
                 + 0.22 * Math.sin(z * 1.25 - t * 0.9 + x * 0.25)
                 + 0.10 * Math.sin((x + z) * 2.1 + t * 1.7);
        }

        function draw(ms) {
            const t = ms * 0.001;
            ctx.clearRect(0, 0, w, h);
            const f = Math.max(w, h) * 0.55;    // focal length in px
            const cx = w * 0.5, horizon = h * 0.30;
            // far rows first so near dots paint on top
            for (let j = ROWS - 1; j >= 0; j--) {
                const z = NEAR + (FAR - NEAR) * (j / (ROWS - 1)) ** 1.35;
                const scale = f / z;
                const near = 1 - (z - NEAR) / (FAR - NEAR);   // 1 = closest
                for (let i = 0; i < COLS; i++) {
                    const x = (i / (COLS - 1) * 2 - 1) * SPAN;
                    const y = height(x, z, t);
                    const sx = cx + x * scale;
                    const sy = horizon + (CAM_H - y) * scale;
                    if (sx < -40 || sx > w + 40 || sy < -40 || sy > h + 40) continue;
                    const lift = (y + 0.64) / 1.28;            // ~0..1
                    const r = Math.max(0.6, scale * 0.022 * (0.7 + lift * 0.6));
                    const a = (0.06 + 0.5 * lift * lift) * (0.35 + 0.65 * near) * (r > 9 ? 0.45 : 1);
                    ctx.fillStyle = `rgba(${rgb}, ${a.toFixed(3)})`;
                    ctx.beginPath();
                    ctx.arc(sx, sy, r, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }

        function loop(ms) {
            if (!running) return;
            draw(ms);
            raf = requestAnimationFrame(loop);
        }

        resize();
        draw(4000);
        window.addEventListener('resize', () => { resize(); draw(performance.now()); });

        if (reduceMotion) return;
        new IntersectionObserver(([entry]) => {
            running = entry.isIntersecting;
            if (running) raf = requestAnimationFrame(loop);
            else cancelAnimationFrame(raf);
        }).observe(canvas);
    }
    document.querySelectorAll('canvas.wave').forEach(initWave);

    // ---------- Reveal on scroll ----------
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && !reduceMotion) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => {
                if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        revealEls.forEach((el) => io.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add('is-in'));
    }

    // ---------- Tabs (workshops) ----------
    document.querySelectorAll('[data-tabs]').forEach((root) => {
        const tabs = root.querySelectorAll('[data-tab]');
        tabs.forEach((tab) => tab.addEventListener('click', () => {
            const id = tab.dataset.tab;
            tabs.forEach((t) => {
                const on = t === tab;
                t.classList.toggle('is-active', on);
                t.setAttribute('aria-selected', String(on));
            });
            root.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== id; });
            root.querySelectorAll('[data-media]').forEach((m) => { m.hidden = m.dataset.media !== id; });
        }));
    });

    // ---------- Slideshow ----------
    document.querySelectorAll('[data-slides]').forEach((root) => {
        const slides = [...root.querySelectorAll('.slide')];
        const caption = root.querySelector('[data-slide-caption]');
        const dotsBox = root.querySelector('.slides__dots');
        if (slides.length < 2) return;
        let i = 0, timer = 0;
        const dots = slides.map((_, n) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.setAttribute('aria-label', `Image ${n + 1} of ${slides.length}`);
            b.addEventListener('click', () => { show(n); restart(); });
            dotsBox.appendChild(b);
            return b;
        });
        function show(n) {
            i = (n + slides.length) % slides.length;
            slides.forEach((s, k) => s.classList.toggle('is-active', k === i));
            dots.forEach((d, k) => d.setAttribute('aria-current', String(k === i)));
            if (caption) caption.textContent = slides[i].dataset.caption || '';
        }
        function restart() {
            clearInterval(timer);
            if (!reduceMotion) timer = setInterval(() => show(i + 1), 4500);
        }
        root.addEventListener('mouseenter', () => clearInterval(timer));
        root.addEventListener('mouseleave', restart);
        show(0);
        restart();
    });

    // ---------- Mobile menu ----------
    const toggle = document.querySelector('.nav__toggle');
    const mobile = document.querySelector('.nav__mobile');
    if (toggle && mobile) {
        const set = (open) => { toggle.setAttribute('aria-expanded', String(open)); mobile.classList.toggle('is-open', open); };
        toggle.addEventListener('click', () => set(toggle.getAttribute('aria-expanded') !== 'true'));
        mobile.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => set(false)));
    }

    // ---------- Toast + copy email ----------
    const toast = document.getElementById('toast');
    let toastTimer = 0;
    function showToast(msg, ms = 2200) {
        if (!toast) return;
        toast.textContent = msg;
        toast.classList.add('is-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('is-visible'), ms);
    }
    document.querySelectorAll('[data-copy]').forEach((el) => el.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(el.dataset.copy);
            showToast('Copied to clipboard!');
        } catch {
            window.location.href = `mailto:${el.dataset.copy}`;
        }
    }));

    // ---------- Easter eggs (kept from the current site) ----------
    const konami = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','KeyB','KeyA'];
    let k = 0;
    document.addEventListener('keydown', (e) => {
        k = e.code === konami[k] ? k + 1 : 0;
        if (k === konami.length) { showToast('Achievement Unlocked: Konami Master!', 5000); k = 0; }
    });
    console.log('%cLooking for a Lead Game Developer? You found one! 🎮', 'color:#ffac20;font-size:14px;font-weight:bold');
})();
