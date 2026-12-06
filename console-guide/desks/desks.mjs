const search = document.getElementById('search');
const department = document.getElementById('department');
const desks = [...document.querySelectorAll('[data-department]')];
const normalize = value => value.toLowerCase().replace(/[^a-z0-9]+/g,'');
function apply() {
  const query = normalize(search.value);
  let matches = 0;
  for (const desk of desks) {
    desk.hidden = Boolean(department.value && department.value !== desk.dataset.department) || !normalize(desk.textContent).includes(query);
    if (!desk.hidden) matches++;
  }
  document.getElementById('count').textContent = matches ? matches + (matches === 1 ? ' model matches.' : ' models match.') : 'No matching models. Clear the search or change department.';
}
search.addEventListener('input',apply);
department.addEventListener('change',apply);
apply();
