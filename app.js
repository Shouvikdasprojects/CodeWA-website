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
        statusEl.innerHTML = '<span class="dot pulse"></span> API Online · v1.0.0';
      })
      .catch(() => {
        statusEl.innerHTML = '<span class="dot offline"></span> API Ready (Waking up)';
      });
  }

  // 8. Docs sidebar search filter
  const docsSearch = document.getElementById('docsSearch');
  if (docsSearch) {
    const links = Array.from(document.querySelectorAll('.docs-nav a'));
    docsSearch.addEventListener('input', () => {
      const q = docsSearch.value.trim().toLowerCase();
      links.forEach(a => {
        a.style.display = !q || a.textContent.toLowerCase().includes(q) ? 'block' : 'none';
      });
    });
  }
  // 9. Auto-update copyright year
  const currentYear = String(new Date().getFullYear());
  document.querySelectorAll('.js-year').forEach(el => {
    el.textContent = currentYear;
  });
})();
