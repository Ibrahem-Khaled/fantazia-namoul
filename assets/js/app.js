/**
 * Fantazia Namoul — Interactive Broadcast Engine
 * Classic deferred script (works cleanly on file://, localhost, and GitHub Pages).
 */
(function (global) {
    'use strict';

    const WAITLIST_STORAGE_KEY = 'fantazia_namoul_ios_waitlist';
    const SVG_NS = 'http://www.w3.org/2000/svg';

    function escapeHtml(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function initApp() {
        const dataStore = global.FANTAZIA_DATA;
        if (!dataStore) return;

        const { DOWNLOAD_CONFIG, INITIAL_SQUAD, MOMENTS_DATA, STANDINGS_DATA } = dataStore;
        const prefersReducedMotion = global.matchMedia('(prefers-reduced-motion: reduce)').matches;

        function cloneInitialSquad() {
            return INITIAL_SQUAD.map((player) => ({
                ...player,
                bench: { ...player.bench },
            }));
        }

        const yearEl = document.getElementById('footer-year');
        if (yearEl) yearEl.textContent = String(new Date().getFullYear());

        // ---------------------------------------------------------
        // 1. Scroll Progress Hairline & Subtle Parallax (rAF)
        // ---------------------------------------------------------
        const progressEl = document.getElementById('scroll-progress');
        const parallaxImgs = document.querySelectorAll('.parallax-img');
        let scrollTicking = false;

        function updateScrollEffects() {
            const scrollTop = global.scrollY || document.documentElement.scrollTop;
            const docHeight = document.documentElement.scrollHeight - global.innerHeight;
            const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

            if (progressEl) {
                progressEl.style.width = `${progress}%`;
            }

            if (!prefersReducedMotion) {
                parallaxImgs.forEach((img) => {
                    const rect = img.getBoundingClientRect();
                    if (rect.top < global.innerHeight && rect.bottom > 0) {
                        const offset = (rect.top / global.innerHeight - 0.5) * 28;
                        img.style.transform = `scale(1.08) translate3d(0, ${offset}px, 0)`;
                    }
                });
            }
            scrollTicking = false;
        }

        global.addEventListener(
            'scroll',
            () => {
                if (!scrollTicking) {
                    global.requestAnimationFrame(updateScrollEffects);
                    scrollTicking = true;
                }
            },
            { passive: true }
        );

        // ---------------------------------------------------------
        // 2. Progressive IntersectionObserver Reveals
        // ---------------------------------------------------------
        const revealEls = document.querySelectorAll('.reveal');
        if (!prefersReducedMotion && 'IntersectionObserver' in global) {
            document.documentElement.classList.add('js-reveal-ready');
            const revealObserver = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('is-visible');
                            revealObserver.unobserve(entry.target);
                        }
                    });
                },
                { threshold: 0.01 }
            );
            revealEls.forEach((el) => {
                const rect = el.getBoundingClientRect();
                if (rect.top < global.innerHeight * 0.95) {
                    el.classList.add('is-visible');
                } else {
                    revealObserver.observe(el);
                }
            });
        } else {
            revealEls.forEach((el) => el.classList.add('is-visible'));
        }

        // ---------------------------------------------------------
        // 3. Mobile Drawer Toggle (Accessible + Escape close)
        // ---------------------------------------------------------
        const menuBtn = document.getElementById('mobile-menu-toggle');
        const drawer = document.getElementById('mobile-drawer');
        const iconOpen = document.getElementById('icon-open');
        const iconClose = document.getElementById('icon-close');

        function setDrawerOpen(isOpen) {
            if (!drawer || !menuBtn || !iconOpen || !iconClose) return;
            drawer.classList.toggle('hidden', !isOpen);
            iconOpen.classList.toggle('hidden', isOpen);
            iconClose.classList.toggle('hidden', !isOpen);
            menuBtn.setAttribute('aria-expanded', String(isOpen));
        }

        menuBtn?.addEventListener('click', () => {
            const currentlyOpen = !drawer.classList.contains('hidden');
            setDrawerOpen(!currentlyOpen);
        });

        document.querySelectorAll('.mobile-link').forEach((link) => {
            link.addEventListener('click', () => setDrawerOpen(false));
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && drawer && !drawer.classList.contains('hidden')) {
                setDrawerOpen(false);
                menuBtn?.focus();
            }
        });

        // ---------------------------------------------------------
        // 4. Toast Notification Helper
        // ---------------------------------------------------------
        function showToast(msg) {
            const container = document.getElementById('toast-container');
            if (!container) return;

            const toast = document.createElement('div');
            toast.className = 'toast-item';
            toast.setAttribute('role', 'status');

            const dot = document.createElement('span');
            dot.className = 'toast-dot';

            const text = document.createElement('span');
            text.textContent = msg;

            toast.append(dot, text);
            container.appendChild(toast);

            global.setTimeout(() => {
                toast.style.opacity = '0';
                global.setTimeout(() => toast.remove(), 300);
            }, 3600);
        }

        // ---------------------------------------------------------
        // 5. Animated Number Counter Helper
        // ---------------------------------------------------------
        function animateValue(el, start, end, duration = 420) {
            if (!el) return;
            if (prefersReducedMotion || start === end) {
                el.textContent = String(end);
                return;
            }
            const startTime = performance.now();
            function update(now) {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                el.textContent = String(Math.round(start + (end - start) * eased));
                if (progress < 1) global.requestAnimationFrame(update);
            }
            global.requestAnimationFrame(update);
        }

        // ---------------------------------------------------------
        // 6. Section 02: Interactive Match-Moment Scrubber
        // ---------------------------------------------------------
        let currentHudScore = 7;
        const hudMin = document.getElementById('hud-minute');
        const hudScore = document.getElementById('hud-score');
        const hudDelta = document.getElementById('hud-delta');
        const hudTitle = document.getElementById('hud-title');
        const hudFormula = document.getElementById('hud-formula');
        const hudRing = document.getElementById('hud-ring');
        const momentBtns = document.querySelectorAll('.moment-btn');

        momentBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                const key = btn.getAttribute('data-moment');
                const data = MOMENTS_DATA[key];
                if (!data) return;

                momentBtns.forEach((other) => {
                    const isTarget = other === btn;
                    other.classList.toggle('is-active', isTarget);
                    other.setAttribute('aria-pressed', String(isTarget));
                });

                if (hudMin) hudMin.textContent = data.min;
                if (hudDelta) hudDelta.textContent = data.delta;
                if (hudTitle) hudTitle.textContent = data.title;
                if (hudFormula) hudFormula.textContent = data.formula;
                if (hudRing) hudRing.style.strokeDashoffset = String(data.ringOffset);

                animateValue(hudScore, currentHudScore, data.score, 450);
                currentHudScore = data.score;
            });
        });

        // ---------------------------------------------------------
        // 7. Section 03 & 05: Interactive Squad Lab + Synced Phone Preview
        // ---------------------------------------------------------
        let squad = cloneInitialSquad();
        let captainId = 'fwd1';
        let selectedId = 'fwd1';
        let currentTeamTotal = 0;
        let activeAppTab = 'squad';

        const nodesLayer = document.getElementById('pitch-nodes-layer');
        const pitchTotalEl = document.getElementById('pitch-total-pts');
        const selPosEl = document.getElementById('sel-pos');
        const selNameEl = document.getElementById('sel-name');
        const selStatEl = document.getElementById('sel-stat');
        const selPtsEl = document.getElementById('sel-pts');
        const swapLabelEl = document.getElementById('swap-btn-label');

        const phoneScreen = document.getElementById('phone-screen');
        const phoneGwPts = document.getElementById('phone-gw-pts');
        const appTabBtns = document.querySelectorAll('.app-tab-btn');

        function getPlayerPoints(player) {
            return player.id === captainId ? player.basePts * 2 : player.basePts;
        }

        function getSquadTotal() {
            return squad.reduce((sum, p) => sum + getPlayerPoints(p), 0);
        }

        function renderPhoneScreen() {
            if (!phoneScreen) return;

            const totalPts = getSquadTotal();
            if (phoneGwPts) phoneGwPts.textContent = String(totalPts);

            const captain = squad.find((p) => p.id === captainId) || squad[0];
            const sortedByPts = [...squad].sort((a, b) => getPlayerPoints(b) - getPlayerPoints(a));

            if (activeAppTab === 'squad') {
                phoneScreen.innerHTML = `
                    <div class="divide-list text-xs">
                        ${sortedByPts
                            .slice(0, 4)
                            .map((p) => {
                                const isCap = p.id === captainId;
                                const pts = getPlayerPoints(p);
                                return `
                                    <div class="phone-row">
                                        <div>
                                            ${isCap ? '<span class="text-volt font-num me-1">[C]</span>' : ''}
                                            <span class="font-bold text-alabaster">${escapeHtml(p.name)}</span>
                                            <div class="text-silver mt-05">${escapeHtml(p.pos)} • ${escapeHtml(p.stat)}</div>
                                        </div>
                                        <span class="font-num font-bold text-lg ${isCap ? 'text-volt' : 'text-alabaster'}">${pts}</span>
                                    </div>
                                `;
                            })
                            .join('')}
                    </div>
                `;
                return;
            }

            if (activeAppTab === 'points') {
                const captainBonus = captain.basePts;
                const regularTotal = totalPts - captainBonus;
                phoneScreen.innerHTML = `
                    <div class="space-y-4 pt-2">
                        <div class="p-4 bg-slateDark hairline-all flex items-center justify-between">
                            <div>
                                <div class="text-xs text-silver">كابتن الجولة (×2)</div>
                                <div class="font-display font-bold text-base text-alabaster mt-1">${escapeHtml(captain.name)}</div>
                            </div>
                            <div class="font-num font-bold text-3xl text-volt">+${captain.basePts * 2}</div>
                        </div>
                        <div class="divide-list text-xs">
                            <div class="phone-stat-row"><span class="text-silver">نقاط التشكيلة الأساسية</span><span class="font-num text-alabaster font-bold">+${regularTotal}</span></div>
                            <div class="phone-stat-row"><span class="text-silver">مضاعفة شارة الكابتن</span><span class="font-num text-volt font-bold">+${captainBonus}</span></div>
                            <div class="phone-stat-row"><span class="text-silver">إجمالي الجولة المباشر</span><span class="font-num text-alabaster font-bold">${totalPts} PTS</span></div>
                        </div>
                    </div>
                `;
                return;
            }

            const yourLiveScore = 908 + totalPts;
            const rows = [
                { team: 'كتيبة نامول (أنت)', score: yourLiveScore, isSelf: true },
                { team: 'المرتدة السريعة', score: 970, isSelf: false },
                { team: 'تشكيلة الصقور', score: 965, isSelf: false },
                { team: 'ملوك التكتيك', score: 963, isSelf: false },
            ].sort((a, b) => b.score - a.score);

            phoneScreen.innerHTML = `
                <div class="divide-list text-xs pt-1">
                    ${rows
                        .map(
                            (item, idx) => `
                            <div class="phone-rank-row ${item.isSelf ? 'bg-volt-10' : ''}">
                                <div class="flex items-center gap-3">
                                    <span class="font-num font-bold ${item.isSelf ? 'text-volt' : 'text-silver'}">0${idx + 1}</span>
                                    <span class="${item.isSelf ? 'font-bold text-alabaster' : 'text-alabaster'}">${escapeHtml(item.team)}</span>
                                </div>
                                <span class="font-num font-bold text-base ${item.isSelf ? 'text-volt' : 'text-alabaster'}">${item.score}</span>
                            </div>
                        `
                        )
                        .join('')}
                </div>
            `;
        }

        function createSvgElement(tag, attrs) {
            const el = document.createElementNS(SVG_NS, tag);
            Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
            return el;
        }

        const pitchNodeMap = new Map();

        function ensurePitchNodes() {
            if (!nodesLayer || pitchNodeMap.size > 0) return;

            squad.forEach((p) => {
                // Outer group owns SVG translate(x,y) only; inner group handles CSS scale() without teleporting to (0,0)
                const g = createSvgElement('g', {
                    transform: `translate(${p.x}, ${p.y})`,
                    class: 'pitch-player',
                    tabindex: '0',
                    role: 'button',
                });

                const inner = createSvgElement('g', { class: 'pitch-player-inner' });

                const circle = createSvgElement('circle', {
                    r: '24',
                    fill: '#0B0F12',
                    class: 'node-ring',
                });

                const ptsText = createSvgElement('text', {
                    y: '5',
                    'text-anchor': 'middle',
                    'font-family': 'Oswald, sans-serif',
                    'font-weight': '700',
                    'font-size': '16',
                });

                const capBadge = createSvgElement('g', {});
                const capRect = createSvgElement('rect', {
                    x: '12',
                    y: '-26',
                    width: '18',
                    height: '18',
                    fill: '#B8FF2C',
                });
                const capLabel = createSvgElement('text', {
                    x: '21',
                    y: '-13',
                    'text-anchor': 'middle',
                    fill: '#050708',
                    'font-family': 'Oswald, sans-serif',
                    'font-weight': '700',
                    'font-size': '11',
                });
                capLabel.textContent = 'C';
                capBadge.append(capRect, capLabel);

                const nameBg = createSvgElement('rect', {
                    x: '-44',
                    y: '27',
                    width: '88',
                    height: '18',
                    fill: '#050708',
                    stroke: 'rgba(255,255,255,0.14)',
                    'stroke-width': '0.8',
                });
                const nameText = createSvgElement('text', {
                    y: '40',
                    'text-anchor': 'middle',
                    fill: '#F2F3EE',
                    'font-family': 'IBM Plex Sans Arabic, sans-serif',
                    'font-size': '10',
                    'font-weight': '600',
                });

                inner.append(circle, ptsText, capBadge, nameBg, nameText);
                g.append(inner);

                const selectPlayer = () => {
                    selectedId = p.id;
                    renderPitch();
                };

                g.addEventListener('click', selectPlayer);
                g.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        selectPlayer();
                    }
                });

                nodesLayer.appendChild(g);
                pitchNodeMap.set(p.id, { g, circle, ptsText, capBadge, nameText });
            });
        }

        function renderPitch() {
            if (!nodesLayer) return;
            ensurePitchNodes();

            squad.forEach((p) => {
                const refs = pitchNodeMap.get(p.id);
                if (!refs) return;

                const isCap = p.id === captainId;
                const isSel = p.id === selectedId;
                const pts = getPlayerPoints(p);

                refs.g.setAttribute('class', `pitch-player ${isSel ? 'selected' : ''}`);
                refs.g.setAttribute('aria-label', `${p.name} — ${p.pos} — ${pts} نقطة${isCap ? ' (كابتن)' : ''}`);
                refs.g.setAttribute('aria-pressed', String(isSel));

                refs.circle.setAttribute('stroke', isCap ? '#B8FF2C' : 'rgba(255,255,255,0.28)');
                refs.circle.setAttribute('stroke-width', isCap ? '2' : '1.2');

                refs.ptsText.setAttribute('fill', isCap ? '#B8FF2C' : '#F2F3EE');
                refs.ptsText.textContent = String(pts);

                refs.capBadge.style.display = isCap ? '' : 'none';
                refs.nameText.textContent = p.name;
            });

            const total = getSquadTotal();
            animateValue(pitchTotalEl, currentTeamTotal, total, 380);
            currentTeamTotal = total;

            const sel = squad.find((p) => p.id === selectedId);
            if (sel) {
                const isCap = sel.id === captainId;
                if (selPosEl) selPosEl.textContent = isCap ? `${sel.pos} • CAPTAIN ×2` : sel.pos;
                if (selNameEl) selNameEl.textContent = sel.name;
                if (selStatEl) selStatEl.textContent = sel.stat;
                if (selPtsEl) selPtsEl.textContent = String(isCap ? sel.basePts * 2 : sel.basePts);
                if (swapLabelEl) {
                    swapLabelEl.textContent = `تبديل مع البديل: ${sel.bench.name} (${sel.bench.basePts} نقطة)`;
                }
            }

            renderPhoneScreen();
        }

        document.getElementById('btn-make-captain')?.addEventListener('click', () => {
            const player = squad.find((p) => p.id === selectedId);
            if (!player) return;
            if (captainId === selectedId) {
                showToast(`${player.name} يحمل شارة الكابتن بالفعل (×2).`);
                return;
            }
            captainId = selectedId;
            renderPitch();
            showToast(`تم منح شارة الكابتن إلى ${player.name} (مضاعفة النقاط ×2).`);
        });

        document.getElementById('btn-swap-bench')?.addEventListener('click', () => {
            const player = squad.find((p) => p.id === selectedId);
            if (!player) return;
            const incoming = player.bench.name;
            const outgoing = player.name;
            const old = { name: player.name, basePts: player.basePts, stat: player.stat };
            player.name = player.bench.name;
            player.basePts = player.bench.basePts;
            player.stat = player.bench.stat;
            player.bench = old;
            renderPitch();
            showToast(`تم إشراك ${incoming} بدلاً من ${outgoing}.`);
        });

        document.getElementById('btn-reset-squad')?.addEventListener('click', () => {
            squad = cloneInitialSquad();
            captainId = 'fwd1';
            selectedId = 'fwd1';
            renderPitch();
            showToast('تمت إعادة ضبط التشكيلة إلى الوضع الافتراضي.');
        });

        appTabBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                const tabKey = btn.getAttribute('data-app-tab');
                if (!tabKey) return;
                activeAppTab = tabKey;
                appTabBtns.forEach((other) => {
                    const isActive = other === btn;
                    other.classList.toggle('is-active', isActive);
                    other.setAttribute('aria-pressed', String(isActive));
                });
                renderPhoneScreen();
            });
        });

        renderPitch();

        // ---------------------------------------------------------
        // 8. Section 04: Interactive Standings Table (GW 14 vs GW 15)
        // ---------------------------------------------------------
        const standingsBody = document.getElementById('standings-body');
        const gw14Btn = document.getElementById('gw14-btn');
        const gw15Btn = document.getElementById('gw15-btn');

        function getMoveSvg(move) {
            if (move === 'up') {
                return `<span class="move-up font-num text-xs">
                    <svg class="w-35 h-35" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 13V3m0 0L4 7m4-4l4 4" stroke-linecap="square"/></svg>
                    <span class="move-label">UP</span>
                </span>`;
            }
            if (move === 'down') {
                return `<span class="move-down font-num text-xs">
                    <svg class="w-35 h-35" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 3v10m0 0l-4-4m4 4l4-4" stroke-linecap="square"/></svg>
                    <span class="move-label">DOWN</span>
                </span>`;
            }
            return '<span class="font-num text-xs text-silver">—</span>';
        }

        function renderStandings(gwKey) {
            if (!standingsBody) return;
            const rows = STANDINGS_DATA[gwKey] || [];
            standingsBody.innerHTML = rows
                .map(
                    (r) => `
                    <tr class="standing-row">
                        <td class="td-rank font-num font-bold text-xl ${r.rank === 1 ? 'text-volt' : 'text-alabaster'}">0${r.rank}</td>
                        <td class="td-pad">
                            <div class="font-display font-bold text-alabaster">${escapeHtml(r.name)}</div>
                            <div class="text-xs text-silver mt-05">${escapeHtml(r.manager)}</div>
                        </td>
                        <td class="td-pad font-num font-bold text-lg text-alabaster">+${r.gw}</td>
                        <td class="td-pad">${getMoveSvg(r.move)}</td>
                        <td class="td-total font-num font-bold text-2xl ${r.rank === 1 ? 'text-volt' : 'text-alabaster'}">${r.total}</td>
                    </tr>
                `
                )
                .join('');
        }

        function setActiveGameweek(gwKey) {
            const is14 = gwKey === 'gw14';
            gw14Btn?.classList.toggle('is-active', is14);
            gw14Btn?.setAttribute('aria-pressed', String(is14));
            gw15Btn?.classList.toggle('is-active', !is14);
            gw15Btn?.setAttribute('aria-pressed', String(!is14));
            renderStandings(gwKey);
        }

        gw14Btn?.addEventListener('click', () => setActiveGameweek('gw14'));
        gw15Btn?.addEventListener('click', () => setActiveGameweek('gw15'));
        renderStandings('gw14');

        // ---------------------------------------------------------
        // 9. Section 07: Release Links & Waitlist Persistence
        // ---------------------------------------------------------
        function handleDownloadClick(e, url, label) {
            if (url && url.trim().length > 0) {
                e.currentTarget.setAttribute('href', url);
                showToast(`بدأ تحميل ${label} (${DOWNLOAD_CONFIG.version})...`);
                return;
            }
            e.preventDefault();
            showToast(
                `نسخة ${DOWNLOAD_CONFIG.version} قيد التجهيز للنشر عبر GitHub Releases — أضف رابط الـ APK في assets/js/data.js لتفعيل التحميل المباشر.`
            );
        }

        const dlDirect = document.getElementById('dl-direct');
        const dlMirror = document.getElementById('dl-mirror');
        if (DOWNLOAD_CONFIG.directUrl && dlDirect) {
            dlDirect.setAttribute('href', DOWNLOAD_CONFIG.directUrl);
            dlDirect.setAttribute('download', '');
        }
        if (DOWNLOAD_CONFIG.mirrorUrl && dlMirror) {
            dlMirror.setAttribute('href', DOWNLOAD_CONFIG.mirrorUrl);
            dlMirror.setAttribute('target', '_blank');
            dlMirror.setAttribute('rel', 'noopener noreferrer');
        }

        dlDirect?.addEventListener('click', (e) =>
            handleDownloadClick(e, DOWNLOAD_CONFIG.directUrl, 'التحميل المباشر Android APK')
        );
        dlMirror?.addEventListener('click', (e) =>
            handleDownloadClick(e, DOWNLOAD_CONFIG.mirrorUrl, 'الرابط البديل Mirror')
        );

        const iosForm = document.getElementById('ios-form');
        const iosInput = document.getElementById('ios-email');
        const iosConfirm = document.getElementById('ios-confirm');

        try {
            const savedEmail = global.localStorage.getItem(WAITLIST_STORAGE_KEY);
            if (savedEmail && iosConfirm) {
                iosConfirm.textContent = `بريدك (${savedEmail}) مسجّل بالفعل في قائمة انتظار نسخة Apple iOS.`;
                iosConfirm.classList.remove('hidden');
            }
        } catch {
            // Ignore storage errors in private browsing or restricted file:// origins
        }

        iosForm?.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!iosInput || !iosConfirm) return;
            const email = iosInput.value.trim();
            if (!email) return;

            try {
                global.localStorage.setItem(WAITLIST_STORAGE_KEY, email);
            } catch {
                // Non-blocking fallback
            }

            iosConfirm.textContent = `تم تسجيل (${email}) بنجاح. سنخطرك فور توفر نسخة Apple iOS.`;
            iosConfirm.classList.remove('hidden');
            iosInput.value = '';
            showToast('تمت إضافتك إلى قائمة انتظار نسخة Apple iOS بنجاح.');
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initApp);
    } else {
        initApp();
    }
})(window);
