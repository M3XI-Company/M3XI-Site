const groups = [...document.querySelectorAll('.qgroup')];
const find = document.querySelector('#mx-search');
const message = document.querySelector('.mx-find-status');
const openBefore = new Set(document.querySelectorAll('.qgroup details[open]'));
function filter() {
  const query = find.value.trim().toLowerCase();
  let matches = 0;
  groups.forEach((group) => {
    let found = false;
    group.querySelectorAll('details').forEach((row) => {
      const hit = query.split(/\s+/).every((word) => row.textContent.toLowerCase().includes(word));
      row.hidden = !hit;
      row.open = query ? hit : openBefore.has(row);
      if (hit) {
        found = true;
        matches++;
      }
    });
    group.hidden = !found;
  });
  message.textContent = !query
    ? ''
    : matches
      ? matches + ' matching ' + (matches === 1 ? 'question' : 'questions')
      : 'No matches. Try a different word or contact support.';
}
find.addEventListener('input', filter);
document.querySelector('.faq-nav').addEventListener('click', () => {
  find.value = '';
  filter();
});
