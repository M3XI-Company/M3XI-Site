/*
 * m3xi.com/ — the M3XI homepage's own script. The header and footer are
 * /shared/site-chrome.js.
 *
 * CallMe used to be this page. Its old in-page links follow it to where it
 * lives now. Never forward to a page that vercel.json sends back here: the
 * browser keeps the #part, so the two would go round in a circle.
 */
function forward() {
  const h = location.hash;
  if (h === '#studio') location.replace('/about/');
  else if (h === '#websites') location.replace('/services/#websites');
  else if (h === '#faq') location.replace('/questions/');
  else if (/^#q-(basics|calls|safety|cost)$/.test(h)) location.replace('/questions/' + h);
  else if (h === '#safety') location.replace('/safety/');
  else if (/^#(how|new|screens|get|create|questions|team|contact)$/.test(h))
    location.replace('/callme/' + h);
}
forward();
window.addEventListener('hashchange', forward);

const reduce = matchMedia('(prefers-reduced-motion: reduce)');

for (const product of document.querySelectorAll('.bs-previews')) {
  const screens = product.querySelectorAll('.mx-screen img');
  const controls = product.querySelectorAll('.mx-select button');
  // Hidden in the page itself: without this script the buttons do nothing.
  product.querySelector('.mx-select').hidden = false;
  controls.forEach((button, i) =>
    button.addEventListener('click', () => {
      controls.forEach((el) => el.setAttribute('aria-pressed', String(el === button)));
      screens.forEach((image, j) => (image.hidden = j !== i));
      if (!reduce.matches)
        screens[i].animate(
          [
            { opacity: 0.45, transform: 'translateY(12px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 320 },
        );
    }),
  );
}
