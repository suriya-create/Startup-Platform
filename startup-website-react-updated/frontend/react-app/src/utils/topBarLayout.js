/**
 * Top-bar layout for pages that use the shared navbar.
 *
 * The black "Your Intelligent Partner..." bar (.navbar-top) is position:fixed, so every other fixed
 * element near the top (the header, the mobile menu overlay, the search panel) and the page body
 * must be pushed down by the bar's height. This used to be done by public/scripts/site-shell.js,
 * which React injects AFTER the page has already painted - so every load and every navigation showed
 * one frame with the navbar hidden behind the bar and the content 45px too high, then everything
 * jumped down (the "top-down" drop-in / blink). PageRenderer now calls these helpers in a layout
 * effect, i.e. before the browser paints, so the very first frame is already the final layout.
 *
 * It uses the same dataset keys as site-shell.js (data-orig-top, data-orig-pad), so when that script
 * runs later it computes identical values and changes nothing.
 */

export function applyTopBarLayout(root) {
  const topBar = document.querySelector(".navbar-top");
  if (!topBar) return null;

  const pos = window.getComputedStyle(topBar).position;
  const barHeight = pos === "fixed" || pos === "sticky" ? topBar.offsetHeight : 0;

  const scope = root || document.body;
  const all = scope.querySelectorAll("*");
  for (let i = 0; i < all.length; i++) {
    const el = all[i];
    if (el === topBar || topBar.contains(el)) continue;
    const cs = window.getComputedStyle(el);
    if (cs.position === "fixed" || cs.position === "sticky") {
      const currentTop = parseFloat(cs.top);
      if (isNaN(currentTop) || currentTop > 200) continue;
      if (el.dataset.origTop === undefined) el.dataset.origTop = currentTop;
      el.style.top = parseFloat(el.dataset.origTop) + barHeight + "px";
    }
  }

  if (!document.body.dataset.origPad) {
    const bodyCS = window.getComputedStyle(document.body);
    document.body.dataset.origPad = parseFloat(bodyCS.paddingTop) || 0;
  }
  document.body.style.paddingTop = parseFloat(document.body.dataset.origPad) + barHeight + "px";
  return topBar;
}

/* Phones (<= 768px): the hamburger lives in the bottom bar; wider screens keep it in the header. */
export function placeHamburger(root) {
  const scope = root || document;
  const header = scope.querySelector("header.navbar");
  const burger = scope.querySelector(".hamburger");
  const slot = scope.querySelector(".mobile-bottom-hamburger-slot");
  if (!header || !burger) return;
  const phone = window.matchMedia("(max-width: 768px)").matches;
  if (phone && slot && burger.parentElement !== slot) slot.appendChild(burger);
  else if (!phone && burger.parentElement !== header) header.appendChild(burger);
}

/* Undo the offset (page without the shared top bar). */
export function resetTopBarLayout() {
  document.body.style.paddingTop = "";
  delete document.body.dataset.origPad;
}
