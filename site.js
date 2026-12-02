{
  // Mobile menu
  const btn = document.querySelector('.menu-btn');
  const nav = document.querySelector('.nav');
  if (btn && nav) {
    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Close' : 'Menu';
    });
  }

  // Show a tidy placeholder if an image cannot load
  const markMissing = (img) => {
    const fig = img.closest('.fig');
    if (fig) fig.classList.add('img-missing');
  };
  const onFail = (img) => {
    const alt = img.dataset.fallback;
    if (alt && !img.dataset.triedFallback) {
      img.dataset.triedFallback = '1';
      img.src = alt;
    } else {
      markMissing(img);
    }
  };
  document.querySelectorAll('.fig img').forEach((img) => {
    img.addEventListener('error', () => onFail(img));
    if (img.complete && img.naturalWidth === 0) onFail(img);
  });

  // Highlight the current section in the "On this page" menu
  const tocLinks = [...document.querySelectorAll('.toc a')];
  const sections = tocLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const mark = (id) => tocLinks.forEach((a) => a.classList.toggle('current', a.getAttribute('href') === '#' + id));
  if ('IntersectionObserver' in window && sections.length) {
    const seen = new Map();
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target.id, e.isIntersecting));
      const first = sections.find((s) => seen.get(s.id));
      if (first) mark(first.id);
    }, { rootMargin: '0px 0px -55% 0px', threshold: 0 });
    sections.forEach((s) => spy.observe(s));
  }

  // Copy reference buttons
  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
      return ok;
    }
  };
  const flash = (b, ok) => {
    const label = b.dataset.label || b.textContent;
    b.dataset.label = label;
    b.textContent = ok ? 'Copied' : 'Copy failed';
    setTimeout(() => { b.textContent = label; }, 1600);
  };
  const citeText = (li) => li.querySelector('.cite').textContent.replace(/\s+/g, ' ').trim();
  document.querySelectorAll('.refs li .copy').forEach((b) => {
    b.addEventListener('click', async () => flash(b, await copyText(citeText(b.closest('li')))));
  });
  const all = document.querySelector('[data-copy-all]');
  if (all) {
    all.addEventListener('click', async () => {
      const list = all.closest('section').querySelectorAll('.refs li');
      flash(all, await copyText([...list].map(citeText).join('\n\n')));
    });
  }
}
