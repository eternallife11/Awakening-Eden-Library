(() => {
  const ref = new URLSearchParams(location.search).get('ref')?.trim();
  const agent = ref && /^[\p{L}\p{M}\p{N} ._’-]{1,80}$/u.test(ref) ? ref : '';

  if (agent) {
    for (const label of document.querySelectorAll('[data-share-url]')) {
      const link = new URL(label.textContent);
      link.searchParams.set('ref', agent);
      label.textContent = link.href;
    }
  }
  for (const contact of document.querySelectorAll('[data-land-contact]')) {
    const url = new URL(contact.href);
    url.searchParams.set('text', url.searchParams.get('text') + '\nWho referred you? ' + agent);
    contact.href = url.href;
  }

  const hero = document.querySelector('.quinta-intro');
  const stickyContact = document.querySelector('.mobile-contact');
  if (hero && stickyContact && 'IntersectionObserver' in window) {
    const positionObserver = new IntersectionObserver(([entry]) => {
      stickyContact.toggleAttribute('data-sticky-visible', entry.boundingClientRect.bottom <= 0);
    });
    positionObserver.observe(hero);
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
