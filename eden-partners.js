(() => {
  const ref = new URLSearchParams(location.search).get('ref')?.trim();
  const agent = ref && /^[\p{L}\p{M}\p{N} ._’-]{1,80}$/u.test(ref) ? ref : '';

  if (agent) {
    for (const label of document.querySelectorAll('[data-share-url]')) {
      const link = new URL(label.textContent);
      link.searchParams.set('ref', agent);
      label.textContent = link.href;
    }
    const source = document.documentElement.lang === 'pt-PT' ? 'Quem recomendou?' : 'Who referred you?';
    for (const contact of document.querySelectorAll('[data-land-contact]')) {
      const url = new URL(contact.href);
      url.searchParams.set('text', url.searchParams.get('text') + '\n' + source + ' ' + agent);
      contact.href = url.href;
    }
  }

  // Keep links shareable, including when the reader follows an in-page link.
  function updateLanguageLinks() {
    for (const language of document.querySelectorAll('.languages a')) {
      const url = new URL(language.href);
      if (agent) url.searchParams.set('ref', agent);
      url.hash = location.hash;
      language.href = url.href;
    }
  }
  updateLanguageLinks();
  window.addEventListener('hashchange', updateLanguageLinks);

  const hero = document.querySelector('.quinta-intro');
  const stickyContact = document.querySelector('.mobile-contact');
  if (hero && stickyContact && 'IntersectionObserver' in window) {
    const positionObserver = new IntersectionObserver(([entry]) => {
      stickyContact.toggleAttribute('data-sticky-visible', entry.boundingClientRect.bottom <= 0);
      // The sketched welcome sits above this section, so a jump to the top can leave
      // it below the fold. The tall bottom margin makes that change register too.
    }, { rootMargin: '0px 0px 100000px 0px' });
    positionObserver.observe(hero);

    // Leave the detailed contour illustration clear of the floating contact.
    const proposal = document.querySelector('#contour-forest a img');
    if (proposal) {
      const artObserver = new IntersectionObserver(([entry]) => {
        stickyContact.hidden = entry.isIntersecting;
      });
      artObserver.observe(proposal);
    }
  }

  const status = document.querySelector('#agents [role="status"]');
  for (const button of document.querySelectorAll('[data-copy]')) {
    button.hidden = false;
    button.addEventListener('click', async () => {
      const message = document.getElementById(button.dataset.copy);
      const portuguese = message.id === 'message-pt';
      status.lang = portuguese ? 'pt-PT' : 'en';
      try {
        await navigator.clipboard.writeText(message.textContent);
        status.textContent = portuguese ? 'Mensagem copiada.' : 'Message copied.';
      } catch {
        window.getSelection().selectAllChildren(message);
        status.textContent = portuguese ? 'Copie o texto selecionado.' : 'Copy the selected text.';
      }
    });
  }
})();
