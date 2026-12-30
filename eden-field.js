(() => {
  const seed = document.querySelector('.sprout');
  if (seed && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      seed.classList.add('bloom');
      observer.disconnect();
    }, { threshold: 0.3 });
    observer.observe(seed);
  }
  const track = document.querySelector('#field-handpan');
  const button = document.querySelector('#field-play');
  if (!track || !button) return;
  button.hidden = false;
  track.volume = 0.12;
  const sync = () => {
    button.textContent = track.paused ? 'Play soft handpan' : 'Pause handpan';
    button.setAttribute('aria-pressed', String(!track.paused));
  };
  track.addEventListener('play', sync);
  track.addEventListener('pause', sync);
  button.addEventListener('click', async () => {
    if (!track.paused) return track.pause();
    document.querySelectorAll('video').forEach(v => { if (!v.muted) v.pause(); });
    try { await track.play(); }
    catch (error) {
      if (error.name !== 'AbortError') button.textContent = 'Sound unavailable · retry';
    }
  });
  document.addEventListener('play', event => {
    if (event.target !== track) track.pause();
  }, true);
  document.addEventListener('click', event => {
    if (event.target.closest('a[href*="youtu"], a[href*="spotify.com"]')) track.pause();
  });
  window.addEventListener('pagehide', () => track.pause());
})();
