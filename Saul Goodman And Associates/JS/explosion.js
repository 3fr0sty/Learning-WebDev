// Platinum button: total meltdown across the screen, then go to checkout.
(function () {
    const link = document.querySelector('#button3 a');
    if (!link) return;

    const DURATION = 3200; // ms before navigating
    let running = false;

    link.addEventListener('click', function (e) {
        e.preventDefault();
        if (running) return;
        running = true;

        const url = link.href;
        const r = link.getBoundingClientRect();
        explode(r.left + r.width / 2, r.top + r.height / 2);
        setTimeout(() => { window.location.href = url; }, DURATION);
    });

    const rand = (a, b) => a + Math.random() * (b - a);
    const pick = arr => arr[(Math.random() * arr.length) | 0];

    function explode(cx, cy) {
        const W = window.innerWidth, H = window.innerHeight;
        const body = document.body;

        const canvas = document.createElement('canvas');
        canvas.width = W; canvas.height = H;
        canvas.style.cssText = 'position:fixed;inset:0;z-index:99999;pointer-events:none';
        document.body.appendChild(canvas);
        const ctx = canvas.getContext('2d');

        // flash overlay (used for the opening blast, strobes, and final white-out)
        const flash = document.createElement('div');
        flash.style.cssText = 'position:fixed;inset:0;z-index:99998;background:#fff;pointer-events:none;opacity:1';
        document.body.appendChild(flash);

        link.style.visibility = 'hidden';

        // ---- the page itself blows apart ----
        const debris = document.querySelectorAll('header, .content > h1, .membership_plan, .card1, .card2, .card3');
        debris.forEach(el => {
            const b = el.getBoundingClientRect();
            const dx = (b.left + b.width / 2) - cx, dy = (b.top + b.height / 2) - cy;
            const d = Math.hypot(dx, dy) || 1;
            const push = 600 + 900 / (1 + d / 300);
            el.style.transition = `transform ${rand(1.4, 2.4)}s cubic-bezier(.1,.8,.2,1), opacity 2s ease-in 0.8s, filter 1s`;
            el.style.willChange = 'transform';
            setTimeout(() => {
                el.style.transform = `translate(${dx / d * push}px,${dy / d * push}px) rotate(${rand(-900, 900)}deg) scale(${rand(0.2, 1.6)})`;
                el.style.opacity = '0';
                el.style.filter = 'blur(6px)';
            }, 60);
        });

        const colors = ['#ffffff', '#e5e4e2', '#ffd700', '#ff9d00', '#ff3d00', '#7df9ff', '#ff2bd6', '#a8ff00', '#6a5cff'];
        const parts = [];
        const rings = [];
        const bolts = [];
        const blobs = [];

        function burst(x, y, count, power) {
            for (let i = 0; i < count; i++) {
                const a = Math.random() * Math.PI * 2;
                const speed = (Math.random() < 0.15 ? rand(1.6, 2.6) : rand(0.25, 1.3)) * power;
                parts.push({
                    x, y,
                    vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
                    size: rand(2, 9),
                    life: 1, decay: rand(0.005, 0.016),
                    color: pick(colors),
                    kind: Math.random() < 0.55 ? 0 : Math.random() < 0.6 ? 1 : 2, // spark, shard, ember
                    spin: rand(-0.4, 0.4), rot: Math.random() * 6
                });
            }
            for (let i = 0; i < 3; i++) rings.push({ x, y, born: performance.now() + i * 90, hue: rand(0, 360), max: power * rand(55, 90) });
            blobs.push({ x, y, born: performance.now(), size: power * rand(7, 12), hue: pick([30, 45, 190, 300]) });
        }

        function lightning(x, y) {
            const a = Math.random() * Math.PI * 2;
            const len = rand(Math.max(W, H) * 0.4, Math.max(W, H) * 0.9);
            const pts = [[x, y]];
            let px = x, py = y;
            const steps = 14;
            for (let i = 0; i < steps; i++) {
                const wobble = rand(-0.5, 0.5);
                px += Math.cos(a + wobble) * len / steps;
                py += Math.sin(a + wobble) * len / steps;
                pts.push([px, py]);
            }
            bolts.push({ pts, born: performance.now(), hue: pick([190, 280, 50, 0]) });
        }

        // Initial mega-blast
        burst(cx, cy, 1500, 20);
        for (let i = 0; i < 14; i++) lightning(cx, cy);

        // Chain reaction: secondary blasts all over the screen
        for (let i = 0; i < 28; i++) {
            setTimeout(() => {
                const x = rand(W * 0.05, W * 0.95), y = rand(H * 0.05, H * 0.95);
                burst(x, y, 260, rand(9, 15));
                lightning(x, y);
                // strobe
                flash.style.transition = 'none';
                flash.style.background = pick(['#fff', '#ffd700', '#7df9ff', '#ff2bd6']);
                flash.style.opacity = '0.55';
                requestAnimationFrame(() => {
                    flash.style.transition = 'opacity .25s ease-out';
                    flash.style.opacity = '0';
                });
            }, 250 + i * 70 + rand(0, 50));
        }

        // Opening flash fades, final white-out swallows the screen
        requestAnimationFrame(() => requestAnimationFrame(() => {
            flash.style.transition = 'opacity .6s ease-out';
            flash.style.opacity = '0';
        }));
        setTimeout(() => {
            flash.style.transition = 'opacity .5s ease-in';
            flash.style.background = '#fff';
            flash.style.opacity = '1';
        }, DURATION - 600);

        const t0 = performance.now();

        function frame(now) {
            const t = now - t0;

            // motion-blur trails: erase the canvas a little each frame instead of fully
            ctx.globalCompositeOperation = 'destination-out';
            ctx.fillStyle = 'rgba(0,0,0,0.22)';
            ctx.fillRect(0, 0, W, H);
            ctx.globalCompositeOperation = 'lighter';

            // violent shake + colour-cycling distortion of the whole page
            const k = Math.max(0, 1 - t / (DURATION - 300)) * 45 + 6;
            body.style.transform = `translate(${rand(-k, k)}px,${rand(-k, k)}px) rotate(${rand(-k, k) / 25}deg) scale(${1 + Math.sin(t / 40) * 0.015 + Math.min(t / 6000, 0.08)})`;
            body.style.filter = `hue-rotate(${(t * 0.5) % 360}deg) saturate(${1.5 + Math.sin(t / 90)}) contrast(1.2)`;

            // fireball blobs
            blobs.forEach(b => {
                const bt = now - b.born;
                if (bt > 700) return;
                const fr = b.size * 6 + bt * (b.size / 6), fa = 1 - bt / 700;
                const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, fr);
                g.addColorStop(0, `rgba(255,255,255,${fa})`);
                g.addColorStop(0.35, `hsla(${b.hue},100%,60%,${fa * 0.8})`);
                g.addColorStop(1, 'rgba(255,0,80,0)');
                ctx.fillStyle = g;
                ctx.beginPath(); ctx.arc(b.x, b.y, fr, 0, Math.PI * 2); ctx.fill();
            });

            // shockwave rings
            rings.forEach(ring => {
                const rt = now - ring.born;
                if (rt < 0 || rt > 1000) return;
                const radius = rt * (ring.max / 40), alpha = 1 - rt / 1000;
                ctx.strokeStyle = `hsla(${ring.hue + rt / 4},100%,65%,${alpha})`;
                ctx.lineWidth = 16 * alpha + 1;
                ctx.beginPath(); ctx.arc(ring.x, ring.y, radius, 0, Math.PI * 2); ctx.stroke();
            });

            // lightning
            bolts.forEach(b => {
                const bt = now - b.born;
                if (bt > 320) return;
                const alpha = 1 - bt / 320;
                ctx.strokeStyle = `hsla(${b.hue},100%,80%,${alpha})`;
                ctx.shadowColor = `hsl(${b.hue},100%,60%)`;
                ctx.shadowBlur = 20;
                ctx.lineWidth = 3 + 4 * alpha;
                ctx.beginPath();
                b.pts.forEach((p, i) => {
                    const jx = rand(-6, 6), jy = rand(-6, 6);
                    i ? ctx.lineTo(p[0] + jx, p[1] + jy) : ctx.moveTo(p[0], p[1]);
                });
                ctx.stroke();
                ctx.shadowBlur = 0;
            });

            // particles
            parts.forEach(p => {
                if (p.life <= 0) return;
                p.vx *= 0.988; p.vy = p.vy * 0.988 + 0.14;
                p.x += p.vx; p.y += p.vy;
                // bounce off the screen edges
                if (p.x < 0 || p.x > W) { p.vx *= -0.8; p.x = Math.max(0, Math.min(W, p.x)); }
                if (p.y > H) { p.vy *= -0.6; p.y = H; }
                p.life -= p.decay; p.rot += p.spin;
                ctx.globalAlpha = Math.max(0, p.life);
                ctx.fillStyle = ctx.strokeStyle = p.color;
                if (p.kind === 0) {
                    ctx.lineWidth = p.size / 2;
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(p.x - p.vx * 3, p.y - p.vy * 3);
                    ctx.stroke();
                } else if (p.kind === 1) {
                    ctx.save();
                    ctx.translate(p.x, p.y); ctx.rotate(p.rot);
                    ctx.beginPath();
                    ctx.moveTo(0, -p.size); ctx.lineTo(p.size * 0.7, p.size); ctx.lineTo(-p.size * 0.7, p.size);
                    ctx.closePath(); ctx.fill();
                    ctx.restore();
                } else {
                    ctx.shadowColor = p.color; ctx.shadowBlur = 12;
                    ctx.beginPath(); ctx.arc(p.x, p.y, p.size / 1.5, 0, Math.PI * 2); ctx.fill();
                    ctx.shadowBlur = 0;
                }
            });
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';

            if (t < DURATION) requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
    }
})();
