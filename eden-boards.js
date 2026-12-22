/*
 * Awakening Eden · Educational board lightbox
 * Shared by the Partners, Work with Benjy and Living Guides pages.
 *
 * Progressive enhancement: boards are readable without JavaScript; this adds a
 * keyboard- and touch-accessible expand so the fine printed labels can be read
 * on a phone. No inline script anywhere — the site runs a strict CSP.
 */
(() => {
  "use strict";

  const ready = (fn) => document.readyState === "loading"
    ? document.addEventListener("DOMContentLoaded", fn, { once: true })
    : fn();

  ready(() => {
    // A board may be a plain <img> or a <picture> with a portrait phone source;
    // the whole <picture> moves into the trigger so its sources keep working.
    const boards = document.querySelectorAll(".board-figure > img, .board-figure > picture, .become-card--board > img, a.enlarge");
    if (!boards.length || typeof HTMLDialogElement !== "function") return;

    const dialog = document.createElement("dialog");
    dialog.className = "board-lightbox";

    const pt = document.documentElement.lang.startsWith("pt");
    const full = document.createElement("img");
    const original = document.createElement("a");
    original.className = "board-lightbox__original";
    original.textContent = pt ? "Tamanho original" : "Full size";

    const close = document.createElement("button");
    close.type = "button";
    close.className = "board-lightbox__close";
    close.textContent = pt ? "Fechar" : "Close";
    close.addEventListener("click", () => dialog.close());

    dialog.append(close, original);
    dialog.addEventListener("close", () => {
      // A queued close event may arrive after the next illustration has opened.
      if (!dialog.open) full.remove();
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
    document.body.appendChild(dialog);

    boards.forEach((board) => {
      const linked = board.matches("a");
      const image = board.matches("img") ? board : board.querySelector("img");
      if (!image) return;
      const trigger = linked ? board : document.createElement("button");
      if (!linked) {
        trigger.type = "button";
        trigger.className = "board-zoom";
        board.parentNode.insertBefore(trigger, board);
        trigger.appendChild(board);
      }
      trigger.setAttribute("aria-label", (pt ? "Ampliar " : "Enlarge ") + image.alt);
      trigger.setAttribute("aria-haspopup", "dialog");
      trigger.addEventListener("click", (event) => {
        if (linked && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return;
        event.preventDefault();
        full.src = linked ? trigger.href : image.currentSrc || image.src;
        full.alt = image.alt;
        dialog.setAttribute("aria-label", image.alt);
        dialog.classList.toggle("board-lightbox--gallery", linked);
        original.hidden = !linked;
        original.href = full.src;
        dialog.appendChild(full);
        dialog.showModal();
        dialog.scrollTo(0, 0);
      });
    });
  });
})();
