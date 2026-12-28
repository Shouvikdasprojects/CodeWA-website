(function () {
  // 1. Theme toggle (persisted)
  const root = document.documentElement;
  const saved = localStorage.getItem('codewa-theme');
  if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);

  const themeBtn = document.getElementById('themeToggle');
  function updateThemeIcon() {
    if (!themeBtn) return;
    const isLight = root.getAttribute('data-theme') === 'light';
    themeBtn.textContent = isLight ? '🌙' : '☀️';
    themeBtn.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
  }
  updateThemeIcon();
  themeBtn?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    localStorage.setItem('codewa-theme', next);
    updateThemeIcon();
  });

  // 2. Scroll progress bar
  const bar = document.getElementById('scrollProgress');
  window.addEventListener('scroll', () => {
    if (!bar) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? (window.scrollY / h) * 100 : 0;
    bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
  }, { passive: true });

  // 3. Tabs
  document.querySelectorAll('[data-tab-group]').forEach(group => {
    const buttons = group.querySelectorAll('.tab-btn');
    const panels = group.querySelectorAll('.tab-panel');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-tab');
        buttons.forEach(b => b.classList.toggle('active', b === btn));
        panels.forEach(p => p.classList.toggle('active', p.getAttribute('data-panel') === target));
      });
    });
  });

  // 4. Copy buttons
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const box = btn.closest('.code-box');
      const code = box?.querySelector('pre')?.innerText || '';
      try {
        await navigator.clipboard.writeText(code);
        const orig = btn.textContent;
        btn.textContent = '✓ Copied';
        btn.style.color = '#34d399';
        setTimeout(() => {
          btn.textContent = orig;
          btn.style.color = '';
        }, 1600);
      } catch {
        btn.textContent = 'Failed';
      }
    });
  });

  // 5. Marquee pause/play
  const marqueeToggle = document.getElementById('marqueeToggle');
  const marqueeTrack = document.getElementById('marqueeTrack');
  marqueeToggle?.addEventListener('click', () => {
    const paused = marqueeTrack?.classList.toggle('paused');
    marqueeToggle.textContent = paused ? '▶ Play' : '⏸ Pause';
  });

  // 6. FAQ Accordion
  document.querySelectorAll('.faq-item .faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const ans = item?.querySelector('.faq-a');
      if (!item || !ans) return;
      const isOpen = item.classList.toggle('open');
      ans.style.maxHeight = isOpen ? `${ans.scrollHeight}px` : '0px';
    });
  });

  // 7. Live API health check badge
  const statusEl = document.getElementById('liveApiStatus');
  if (statusEl) {
    fetch('https://codewa-api.onrender.com/api/health', { mode: 'cors' })
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(() => {
        statusEl.innerHTML = '<span class="dot pulse"></span> API Online · v1.0.1';
      })
      .catch(() => {
        statusEl.innerHTML = '<span class="dot offline"></span> API Ready (Waking up)';
      });
  }

  // 8. Docs sidebar + body search filter
  const docsSearch = document.getElementById('docsSearch');
  if (docsSearch) {
    const links = Array.from(document.querySelectorAll('.docs-nav a'));
    const sections = Array.from(document.querySelectorAll('.doc-section'));
    docsSearch.addEventListener('input', () => {
      const q = docsSearch.value.trim().toLowerCase();
      const matchedIds = new Set();
      sections.forEach(sec => {
        const hit = !q || sec.textContent.toLowerCase().includes(q);
        sec.style.display = hit ? '' : 'none';
        if (hit && sec.id) matchedIds.add('#' + sec.id);
      });
      links.forEach(a => {
        const href = a.getAttribute('href') || '';
        const show = !q || a.textContent.toLowerCase().includes(q) || matchedIds.has(href);
        a.style.display = show ? 'block' : 'none';
      });
    });
  }

  // 9. Mobile drawer menu
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  function closeDrawer() {
    mobileDrawer?.classList.remove('open');
    mobileDrawer?.setAttribute('aria-hidden', 'true');
    menuToggle?.setAttribute('aria-expanded', 'false');
    if (menuToggle) {
      menuToggle.textContent = '☰';
      menuToggle.setAttribute('aria-label', 'Open menu');
    }
  }
  menuToggle?.addEventListener('click', () => {
    const isOpen = mobileDrawer?.classList.toggle('open');
    mobileDrawer?.setAttribute('aria-hidden', String(!isOpen));
    menuToggle.setAttribute('aria-expanded', String(Boolean(isOpen)));
    menuToggle.textContent = isOpen ? '✕' : '☰';
    menuToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  });
  mobileDrawer?.querySelectorAll('a').forEach(a => a.addEventListener('click', closeDrawer));
  window.addEventListener('resize', () => { if (window.innerWidth > 980) closeDrawer(); });

  // 10. API Reference Hub search & expand/collapse
  const apiSearch = document.getElementById('apiSearch');
  const apiGroups = Array.from(document.querySelectorAll('.api-group'));
  if (apiSearch && apiGroups.length) {
    apiSearch.addEventListener('input', () => {
      const q = apiSearch.value.trim().toLowerCase();
      apiGroups.forEach(group => {
        const ops = Array.from(group.querySelectorAll('.api-op'));
        let matches = 0;
        ops.forEach(op => {
          const hit = !q || (op.getAttribute('data-search') || '').includes(q);
          op.style.display = hit ? '' : 'none';
          if (hit) matches++;
        });
        group.style.display = matches > 0 ? '' : 'none';
        if (q && matches > 0) group.open = true;
      });
    });
    document.getElementById('expandAllApi')?.addEventListener('click', () => {
      apiGroups.forEach(g => { g.open = true; });
    });
    document.getElementById('collapseAllApi')?.addEventListener('click', () => {
      apiGroups.forEach(g => { g.open = false; });
    });
  }

  // 11. Ctrl+K / Cmd+K search shortcut
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      const target = document.getElementById('apiSearch') || document.getElementById('docsSearch');
      if (target) {
        e.preventDefault();
        target.focus();
        target.select();
      }
    } else if (e.key === 'Escape') {
      closeDrawer();
    }
  });

  // 12. Live Hero Chat + Webhook Synchronized Animation Loop
  let heroPaused = false;
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const waChatBody = document.getElementById('waChatBody');
  const reqCard = document.getElementById('reqCard');
  const whCard = document.getElementById('whCard');
  const reqBodyText = document.getElementById('reqBodyText');
  const whBody = document.getElementById('whBody');
  const whSig = document.getElementById('whSig');
  const pillCreated = document.getElementById('pillCreated');
  const pillDelivered = document.getElementById('pillDelivered');
  const pillEvent = document.getElementById('pillEvent');
  const waPresence = document.getElementById('waPresence');

  if (waChatBody && reqCard && whCard) {
    const scenarios = [
      { out: 'Order #4821 shipped! 🚀', in: 'Got the link, thanks! 👍', sig: 'sha256=9f2c••••a81e', time1: '14:32', time2: '14:33' },
      { out: 'Your OTP is 849201 🔐', in: 'Verified! Logged in ✅', sig: 'sha256=3a7e••••c49b', time1: '14:35', time2: '14:35' },
      { out: 'Table for 2 confirmed 🍽️', in: 'See you at 8 PM!', sig: 'sha256=7d11••••e20f', time1: '14:40', time2: '14:41' },
      { out: 'Invoice #904 paid ✓', in: 'Awesome service, thank you!', sig: 'sha256=5b8c••••19d4', time1: '14:44', time2: '14:45' },
    ];
    let idx = 0;

    const lit = (el, on) => el && el.classList.toggle('lit', on);
    const flash = (el, on) => el && el.classList.toggle('active-flash', on);

    const runStep = () => {
      if (heroPaused || prefersReducedMotion) return;
      const s = scenarios[idx % scenarios.length];
      idx++;

      // Step 1: App sends request
      if (reqBodyText) reqBodyText.textContent = `"${s.out}"`;
      flash(reqCard, true); flash(whCard, false);
      lit(pillCreated, true); lit(pillDelivered, false); lit(pillEvent, false);
      if (waPresence) waPresence.textContent = 'typing…';

      const typingEl = document.createElement('div');
      typingEl.className = 'wa-typing';
      typingEl.innerHTML = '<span></span><span></span><span></span>';
      waChatBody.appendChild(typingEl);
      while (waChatBody.children.length > 5) {
        const firstMsg = waChatBody.querySelector('.wa-msg, .wa-typing');
        if (firstMsg) firstMsg.remove(); else break;
      }

      // Step 2: Outgoing message delivered
      setTimeout(() => {
        typingEl.remove();
        flash(reqCard, false);
        lit(pillDelivered, true);
        if (waPresence) waPresence.textContent = 'online · verified';
        const outEl = document.createElement('div');
        outEl.className = 'wa-msg wa-out';
        outEl.innerHTML = `${s.out}<span class="wa-meta">${s.time1} <b class="wa-ticks">✓✓</b></span>`;
        waChatBody.appendChild(outEl);
        while (waChatBody.children.length > 5) {
          const firstMsg = waChatBody.querySelector('.wa-msg, .wa-typing');
          if (firstMsg) firstMsg.remove(); else break;
        }
      }, 1300);

      // Step 3: Incoming reply + Webhook fires
      setTimeout(() => {
        const inEl = document.createElement('div');
        inEl.className = 'wa-msg wa-in';
        inEl.innerHTML = `${s.in}<span class="wa-meta">${s.time2}</span>`;
        waChatBody.appendChild(inEl);
        while (waChatBody.children.length > 5) {
          const firstMsg = waChatBody.querySelector('.wa-msg, .wa-typing');
          if (firstMsg) firstMsg.remove(); else break;
        }
        if (whBody) whBody.textContent = `"${s.in}"`;
        if (whSig) whSig.textContent = s.sig;
        flash(whCard, true);
        lit(pillEvent, true);
      }, 2800);

      setTimeout(() => {
        flash(whCard, false);
      }, 4200);
    };

    setTimeout(runStep, 1600);
    setInterval(runStep, 5200);
  }

  // 13. Hero Cursor-Reactive Spotlight + Motion Toggle
  const heroEl = document.getElementById('hero');
  const motionBtn = document.getElementById('motionToggle');
  if (heroEl) {
    heroEl.addEventListener('pointermove', (e) => {
      const r = heroEl.getBoundingClientRect();
      const x = (((e.clientX - r.left) / r.width) * 100).toFixed(1) + '%';
      const y = (((e.clientY - r.top) / r.height) * 100).toFixed(1) + '%';
      heroEl.style.setProperty('--mx', x);
      heroEl.style.setProperty('--my', y);
    }, { passive: true });
  }
  motionBtn?.addEventListener('click', () => {
    heroPaused = !heroPaused;
    document.body.classList.toggle('motion-paused', heroPaused);
    motionBtn.textContent = heroPaused ? '▶ Play motion' : '⏸ Pause motion';
    motionBtn.setAttribute('aria-label', heroPaused ? 'Play animation' : 'Pause animation');
  });

  // 14. Live Flipping .env Card in #architecture
  const envEngine = document.getElementById('envEngine');
  const envDb = document.getElementById('envDb');
  const envRet = document.getElementById('envRet');
  if (envEngine && envDb && envRet) {
    const combos = [
      { engine: 'baileys', db: 'postgres', ret: '14' },
      { engine: 'baileys', db: 'sqlite', ret: '30' },
      { engine: 'whatsapp-web.js', db: 'postgres', ret: '7' },
    ];
    let cIdx = 0;
    const swapEl = (el, val) => {
      if (!el || el.textContent === val) return;
      el.classList.add('swap');
      setTimeout(() => {
        el.textContent = val;
        el.classList.remove('swap');
      }, 220);
    };
    setInterval(() => {
      if (heroPaused || prefersReducedMotion) return;
      cIdx = (cIdx + 1) % combos.length;
      const c = combos[cIdx];
      swapEl(envEngine, c.engine);
      swapEl(envDb, c.db);
      swapEl(envRet, c.ret);
    }, 3400);
  }

  // 15. Scroll-reveal animations on lower sections
  const revealTargets = document.querySelectorAll('.section .glass, .section-head');
  if ('IntersectionObserver' in window && revealTargets.length) {
    revealTargets.forEach(el => el.classList.add('reveal'));
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    revealTargets.forEach(el => io.observe(el));
  }

  // 16. Auto-update copyright year
  const currentYear = String(new Date().getFullYear());
  document.querySelectorAll('.js-year').forEach(el => {
    el.textContent = currentYear;
  });
})();
