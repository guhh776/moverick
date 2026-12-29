(() => {
  'use strict';

  // Footer year
  const yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  // Transparent-to-dark header + GPU scroll progress bar (single rAF-throttled listener)
  const hd = document.querySelector('header');
  const sp = document.getElementById('spbar');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      if (hd) hd.classList.toggle('sc', y > 30);
      if (sp) {
        const doc = document.documentElement;
        const max = doc.scrollHeight - doc.clientHeight;
        sp.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      }
      ticking = false;
    });
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  // 1.5s Maverick page loader + release hero animations right as it fades out
  const loader = document.getElementById('mvl');
  const markLoaded = () => {
    if (document.body.classList.contains('loaded')) return;
    if (loader) loader.classList.add('hide');
    document.body.classList.add('loaded');
    document.dispatchEvent(new CustomEvent('maverick:loaded'));
  };

  if (loader) {
    setTimeout(markLoaded, 1500);
    window.addEventListener('pageshow', (e) => {
      if (e.persisted) {
        loader.classList.remove('leaving');
        markLoaded();
      }
    });
  } else {
    markLoaded();
  }

  // Smooth exit transition for all internal HTML navigation links
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (
      !href ||
      a.target ||
      a.hasAttribute('download') ||
      e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0
    ) return;
    if (/^(\.\.?\/|fleet-services\/|about-us\/|contact\/|\.\.\/(fleet-services|about-us|contact)\/|(index|fleet-services|about-us|contact-us)\.html)([?#].*)?$/.test(href)) {
      const targetUrl = new URL(href, location.href);
      // Same page with only hash change -> scroll normally, no loader
      if (targetUrl.pathname === location.pathname && targetUrl.search === location.search && targetUrl.hash) {
        return;
      }
      // Same page clicked again -> smooth scroll to top
      if (targetUrl.pathname === location.pathname && targetUrl.search === location.search && !targetUrl.hash) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (loader) {
        e.preventDefault();
        loader.classList.add('leaving');
        loader.classList.remove('hide');
        setTimeout(() => { location.href = href; }, 160);
      }
    }
  });

  // Single clean IntersectionObserver for .rv reveal elements
  const rvs = document.querySelectorAll('.rv');
  if (rvs.length) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      rvs.forEach((el) => el.classList.add('in'));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            // Optional animated counters inside revealed block
            entry.target.querySelectorAll('[data-count]').forEach((el) => {
              const target = Number(el.dataset.count);
              const suffix = el.dataset.suffix || '';
              const start = performance.now();
              const tick = (now) => {
                const p = Math.min(1, (now - start) / 900);
                el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
                if (p < 1) requestAnimationFrame(tick);
              };
              requestAnimationFrame(tick);
            });
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -4% 0px' });
      rvs.forEach((el) => io.observe(el));
    }
  }
})();
