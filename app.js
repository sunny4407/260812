(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const $ = id => document.getElementById(id);
  let index = Math.max(0, Math.min(slides.length - 1, (Number(location.hash.replace('#slide-', '')) || 1) - 1));
  let touchStartX = 0;

  $('totalNum').textContent = String(slides.length).padStart(2, '0');

  function updatePanel() {
    const slide = slides[index];
    $('noteTitle').textContent = slide.dataset.title || `슬라이드 ${index + 1}`;
    $('noteText').textContent = slide.dataset.note || '별도 교사 안내가 없습니다.';
    $('sourceText').textContent = slide.dataset.source || '별도 외부 출처가 없습니다.';
  }

  function show(next, setHash = true) {
    index = Math.max(0, Math.min(slides.length - 1, next));
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === index);
      slide.classList.toggle('is-before', i < index);
      slide.setAttribute('aria-hidden', i === index ? 'false' : 'true');
    });
    $('currentNum').textContent = String(index + 1).padStart(2, '0');
    $('progressBar').style.width = `${((index + 1) / slides.length) * 100}%`;
    document.title = `${index + 1}. ${slides[index].dataset.title} | 에너지가 되는데도 왜 줄여야 할까?`;
    updatePanel();
    if (setHash) history.replaceState(null, '', `#slide-${index + 1}`);
  }

  const next = () => show(index + 1);
  const prev = () => show(index - 1);
  const panels = [$('notePanel'), $('sourcePanel')];
  function togglePanel(panel) {
    const open = !panel.classList.contains('is-open');
    panels.forEach(p => { p.classList.remove('is-open'); p.setAttribute('aria-hidden', 'true'); });
    if (open) { panel.classList.add('is-open'); panel.setAttribute('aria-hidden', 'false'); }
  }

  $('nextBtn').addEventListener('click', next);
  $('prevBtn').addEventListener('click', prev);
  document.querySelector('[data-nav="next"]').addEventListener('click', next);
  document.querySelector('[data-nav="prev"]').addEventListener('click', prev);
  $('noteBtn').addEventListener('click', () => togglePanel($('notePanel')));
  $('sourceBtn').addEventListener('click', () => togglePanel($('sourcePanel')));
  $('restartDeck').addEventListener('click', () => show(0));
  document.querySelectorAll('.panel-close').forEach(btn => btn.addEventListener('click', () => togglePanel($(btn.dataset.close))));
  $('fullscreenBtn').addEventListener('click', async () => {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.();
    else await document.exitFullscreen?.();
  });

  document.addEventListener('keydown', event => {
    if (['ArrowRight', 'PageDown', ' '].includes(event.key)) { event.preventDefault(); next(); }
    if (['ArrowLeft', 'PageUp'].includes(event.key)) { event.preventDefault(); prev(); }
    if (event.key === 'Home') show(0);
    if (event.key === 'End') show(slides.length - 1);
    if (event.key.toLowerCase() === 'n') togglePanel($('notePanel'));
    if (event.key.toLowerCase() === 's') togglePanel($('sourcePanel'));
    if (event.key === 'Escape') panels.forEach(p => p.classList.remove('is-open'));
  });
  document.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
  document.addEventListener('touchend', e => {
    const delta = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 60) delta < 0 ? next() : prev();
  }, { passive: true });
  window.addEventListener('hashchange', () => {
    const n = Number(location.hash.replace('#slide-', ''));
    if (Number.isFinite(n)) show(n - 1, false);
  });
  show(index, false);
})();
