/*
 * m3xi.com/ — the M3XI homepage's own script. The header and footer are
 * /shared/site-chrome.js. The product links also work without JavaScript.
 *
 * CallMe used to be this page, and then the Breeze waitlist was. Their old
 * in-page links follow them to where they live now.
 */
function forward() {
  const h = location.hash;
  if (h === '#studio') location.replace('/about/');
  else if (h === '#websites') location.replace('/services/#websites');
  else if (/^#study-(robot|puppet|glasses|watch)$/.test(h)) location.replace('/research/' + h);
  else if (h === '#faq') location.replace('/questions/');
  else if (/^#q-(basics|calls|safety|cost)$/.test(h)) location.replace('/questions/' + h);
  else if (h === '#safety') location.replace('/safety/');
  else if (/^#(how|dog|new|screens|get|create|questions|team|contact)$/.test(h))
    location.replace('/callme/' + h);
  else if (/^#(waitlist|how-it-works|preview|join)$/.test(h))
    location.replace('/breeze/' + location.search + h);
}
forward();
window.addEventListener('hashchange', forward);

const chooser = document.querySelector('.bs-switch');
const feature = document.querySelector('.bs-feature');
const device = feature.querySelector('.mx-device');
const tabs = [...chooser.querySelectorAll('[data-product]')];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

function displayProduct(key) {
  for (const tab of tabs) {
    const id = tab.dataset.product;
    const on = key === id;
    tab.setAttribute('aria-selected', String(on));
    tab.tabIndex = on ? 0 : -1;
    feature.classList.toggle('mx-' + id, on);
    const panel = document.getElementById('panel-' + id);
    panel.hidden = !on;
    device.querySelector('[data-preview="' + id + '"]').hidden = !on;
    if (on && device.dataset.sculpt !== key && !reduce.matches) {
      panel.animate([{ opacity: 0.2, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260 });
    }
  }
  device.dataset.sculpt = key;
  device.dispatchEvent(new Event('productchange'));
}
chooser.setAttribute('role', 'tablist');
tabs.forEach((tab, i) => {
  const id = 'panel-' + tab.dataset.product;
  const panel = document.getElementById(id);
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', id);
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  function select() {
    displayProduct(tab.dataset.product);
    history.replaceState(history.state, '', '#' + tab.dataset.product);
    const products = document.getElementById('products');
    const bar = document.querySelector('.m3-head').getBoundingClientRect().bottom;
    if (products.getBoundingClientRect().top > bar + 36 && device.getBoundingClientRect().bottom > innerHeight) {
      products.scrollIntoView({ block: 'start', behavior: reduce.matches ? 'instant' : 'smooth' });
    }
  }
  tab.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    select();
  });
  tab.addEventListener('keydown', (event) => {
    if (event.key === ' ') {
      event.preventDefault();
      select();
      return;
    }
    const dest = {
      ArrowLeft: (i + tabs.length - 1) % tabs.length,
      ArrowRight: (i + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (dest !== undefined) {
      event.preventDefault();
      tabs[dest].focus();
      tabs[dest].click();
    }
  });
});
function syncProduct() {
  const key = location.hash.slice(1);
  if (tabs.some(tab => tab.dataset.product === key)) displayProduct(key);
  else if (!chooser.querySelector('[aria-selected]')) displayProduct('callme');
}
syncProduct();
window.addEventListener('hashchange', syncProduct);

for (const product of document.querySelectorAll('.bs-previews')) {
  const screens = product.querySelectorAll('.mx-screen img');
  const controls = product.querySelectorAll('.mx-select button');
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
