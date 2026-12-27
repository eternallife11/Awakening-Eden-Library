(() => {
  const input = document.querySelector('.library-search__input');
  const clear = document.querySelector('.library-search__clear');
  const status = document.querySelector('.library-search__status');
  const cards = Array.from(document.querySelectorAll('.resource-card'));
  const sections = Array.from(document.querySelectorAll('.library-section'));
  // The featured links in "Living wisdom, films & movements" are searchable too.
  // A link that already has its own resource card (for example Hydropunk) is
  // filtered together with it but counted once.
  const networks = document.getElementById('change-platforms');
  const linkCards = Array.from(document.querySelectorAll('#change-platforms .path-card'));
  const cardLinks = new Set(cards.flatMap((card) => Array.from(card.querySelectorAll('a[href^="http"]'), (a) => a.href)));
  const countedLinks = linkCards.filter((link) => !cardLinks.has(link.href));
  const total = cards.length + countedLinks.length;

  if (!input || !cards.length) return;

  const normalize = (value) => value
    .toLocaleLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

  const apply = () => {
    const query = normalize(input.value);
    let visible = 0;

    cards.forEach((card) => {
      const matches = !query || normalize(card.textContent).includes(query);
      card.hidden = !matches;
      if (matches) visible += 1;
    });
    linkCards.forEach((link) => {
      const matches = !query || normalize(link.textContent).includes(query);
      link.hidden = !matches;
      if (matches && countedLinks.includes(link)) visible += 1;
    });
    if (networks) {
      const anyLink = linkCards.some((link) => !link.hidden);
      networks.hidden = Boolean(query) && !anyLink;
      networks.querySelectorAll('.path-grid').forEach((grid) => {
        const empty = Boolean(query) && !grid.querySelector('.path-card:not([hidden])');
        grid.hidden = empty;
        const heading = grid.previousElementSibling;
        if (heading && heading.tagName === 'H3') heading.hidden = empty;
      });
    }

    document.querySelectorAll('.film-category').forEach((group) => {
      const groupCards = Array.from(group.querySelectorAll('.resource-card'));
      if (groupCards.length) group.hidden = Boolean(query) && !groupCards.some(card => !card.hidden);
    });
    sections.forEach((section) => {
      const sectionCards = Array.from(section.querySelectorAll('.resource-card'));
      if (!sectionCards.length) return;
      section.hidden = Boolean(query) && !sectionCards.some((card) => !card.hidden);
    });

    clear.hidden = !query;
    status.textContent = query
      ? (visible ? `Showing ${visible} of ${total} curated resources.` : 'No direct match yet. Try a broader word such as water, soil, film, breath or community.')
      : `Browse ${total} curated resources, or search for one useful thread.`;
  };

  input.addEventListener('input', apply);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && input.value) {
      input.value = '';
      apply();
    }
  });
  clear.addEventListener('click', () => {
    input.value = '';
    apply();
    input.focus();
  });

  // A path such as “Watch something” should open its shelf, even when a
  // previous search has hidden it. Treat every on-page shelf link as a fresh
  // browse action so the Library never lands somebody in an empty section.
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => {
      if (!input.value) return;
      input.value = '';
      apply();
    });
  });

  apply();
})();

// An official linked thumbnail may be blocked or unavailable: retain the existing safe fallback.
document.querySelectorAll('img[data-film-fallback]').forEach((img) => {
  const fallback = () => {
    if (!img.dataset.filmFallback) return;
    const card = img.closest('.film-card-photo');
    img.src = img.dataset.filmFallback;
    img.alt = img.dataset.filmFallbackAlt || 'Illustrative film reference image';
    delete img.dataset.filmFallback;
    const credit = card?.querySelector('.film-fallback-credit');
    if (credit) credit.hidden = false;
  };
  img.addEventListener('error', fallback, {once:true});
  if (img.complete && !img.naturalWidth) fallback();
});
