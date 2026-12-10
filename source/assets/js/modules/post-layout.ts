/**
 * Shared by blog posts and trip reports.
 */

/** Move the cover image at a quarter of the scroll speed. Pages without a cover have no #ParallaxImage. */
export function parallaxCover(): void {
  const image = document.getElementById('ParallaxImage');
  if (!image) return;
  window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset || document.documentElement.scrollTop;
    image.style.transform = 'translate3d(0, ' + scrolled / 4 + 'px, 0)';
  });
}

/** If the title wraps, break it into two lines of about the same number of words. */
export function balanceTitle(): void {
  const title = document.querySelector<HTMLElement>("h1");
  if (!title) return;
  // a one-line copy, to compare heights against
  const copy = title.cloneNode(true) as HTMLElement;
  copy.innerHTML = 'A';
  title.after(copy);

  if (copy.clientHeight < title.clientHeight) {
    const words = title.innerHTML.split(' ');
    const half = Math.round(words.length / 2);
    title.innerHTML = words.slice(0, half).join(' ') + '<br />' + words.slice(half).join(' ');
  }
  copy.remove();
}
