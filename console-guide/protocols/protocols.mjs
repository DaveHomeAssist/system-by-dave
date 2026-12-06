const filters = document.querySelector('#filters');
const desks = Array.from(document.querySelectorAll('[data-desk]'));
function filterMatrix() {
  const selectedDesk = document.querySelector('#desk').value;
  const selectedProtocol = document.querySelector('#protocol').value;
  let count = 0;
  for (const desk of desks) {
    desk.hidden = Boolean(selectedDesk && selectedDesk !== desk.id);
    for (const row of desk.querySelectorAll('[data-protocol]')) {
      row.hidden = Boolean(selectedProtocol && selectedProtocol !== row.dataset.protocol);
      if (!desk.hidden && !row.hidden) count++;
    }
  }
  document.querySelector('#count').textContent = count === 1 ? '1 protocol entry' : count + ' protocol entries';
}
filters.hidden = false;
filters.addEventListener('change', filterMatrix);
filterMatrix();
