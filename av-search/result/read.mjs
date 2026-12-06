async function show() {
  const status = document.querySelector('#status');
  try {
    const raw = location.hash.slice(1);
    if (!raw || raw.length > 8192) throw Error('Invalid link');
    const params = new URLSearchParams(raw);
    const id = params.get('panel');
    const api = window.AVNativeResults;
    if (!Object.hasOwn(api.panels,id)) throw Error('Unknown panel');
    const led = id === 'ledWallConfigurator';
    const source = led ? '/led-wall-calculator.html' : '/av-calculator.html';
    const response = await fetch(source);
    if (!response.ok) throw Error('Calculator unavailable');
    // Controls and output nodes belong to a detached document. The normal storage
    // boot, profile loading and UI listeners never run for a shared calculation.
    const model = new DOMParser().parseFromString(await response.text(),'text/html');
    const shared = api.decode(model,params);
    window.renderAVSharedCalculation(model,shared);
    function append(list,label,value) {
      const dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = label; dd.textContent = value;
      list.append(dt,dd);
    }
    const results = document.querySelector('#results');
    const card = model.getElementById(id);
    for (const item of card.querySelectorAll(led ? '#ledResultStrip .led-result' : '.result-grid .result')) {
      const label = item.querySelector('span')?.textContent;
      const value = item.querySelector('strong')?.textContent;
      if (label && value) append(results,label,value);
    }
    if (!results.childElementCount) throw Error('Missing output');
    document.querySelector('#note').textContent = led
      ? [model.getElementById('ledAssumption').textContent, model.getElementById('ledWarnings').textContent].join(' ')
      : card.querySelector('.hint')?.textContent;
    const inputs = document.querySelector('#inputs');
    for (const [key,value] of Object.entries(shared.values)) {
      const field = model.getElementById(key);
      const display = field.dataset.distanceUnit ? window.AVLength.displayDistance(value, shared.values[field.dataset.distanceUnit]) : field.tagName === 'SELECT' ? [...field.options].find(option => option.value === value).text : value;
      append(inputs,model.querySelector('label[for="'+key+'"]')?.textContent || key,display ?? 'Not entered');
    }
    document.querySelector('h1').textContent = api.panels[id][0];
    document.querySelector('#calculator').href = source + (led ? '' : '#' + id);
    status.textContent = 'Calculated from the inputs in this link.';
    document.querySelector('#report').hidden = false;
  } catch {
    status.textContent = 'This result could not be opened. Check that the entire link was copied and that the calculator is available.';
  }
}
await show();
window.addEventListener('hashchange',()=>location.reload());
