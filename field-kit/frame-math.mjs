export const rates = {
  '23.976': { nominal: 24, num: 24000, den: 1001 },
  '24': { nominal: 24, num: 24, den: 1 },
  '25': { nominal: 25, num: 25, den: 1 },
  '29.97': { nominal: 30, num: 30000, den: 1001, drop: 2 },
  '30': { nominal: 30, num: 30, den: 1 },
  '50': { nominal: 50, num: 50, den: 1 },
  '59.94': { nominal: 60, num: 60000, den: 1001, drop: 4 },
  '60': { nominal: 60, num: 60, den: 1 },
};

function skippedLabels(rate, df) {
  if (df && !rate.drop) throw new RangeError('Drop-frame numbering requires 29.97 or 59.94 fps.');
  return df ? rate.drop : 0;
}

export function frameNumber(label, rate, df) {
  const drop = skippedLabels(rate, df);
  const input = /^(\d{2}):(\d{2}):(\d{2})([:;])(\d{2})$/.exec(label.trim());
  if (!input) throw new RangeError('Enter hours, minutes, seconds and frames as HH:MM:SS:FF or HH:MM:SS;FF.');
  const [, hour, minute, second, separator, frame] = input;
  if (separator === ';' && !df) throw new RangeError('The semicolon marks a drop-frame address. Change numbering or use a colon.');
  const h = Number(hour), m = Number(minute), s = Number(second), f = Number(frame);
  if (h > 23 || m > 59 || s > 59 || f >= rate.nominal) throw new RangeError('Check the 24-hour clock range and the last frame number for the selected rate.');
  if (drop && m % 10 !== 0 && s === 0 && f < drop) throw new RangeError('That frame label is skipped. This minute starts at ;' + String(drop).padStart(2, '0') + '.');
  const minutes = h * 60 + m;
  return ((minutes * 60 + s) * rate.nominal + f) - drop * (minutes - Math.floor(minutes / 10));
}

export function frameAddress(index, rate, df) {
  const drop = skippedLabels(rate, df);
  if (!Number.isSafeInteger(index)) throw new RangeError('Enter a whole, safely representable frame count.');
  const perTen = rate.nominal * 600 - 9 * drop;
  const perDay = perTen * 144;
  const day = Math.floor(index / perDay);
  const within = ((index % perDay) + perDay) % perDay;
  const block = Math.floor(within / perTen);
  const remainder = within % perTen;
  const shortMinute = rate.nominal * 60 - drop;
  const skipped = drop * (9 * block + Math.max(0, Math.floor((remainder - drop) / shortMinute)));
  const address = within + skipped;
  const seconds = Math.floor(address / rate.nominal);
  const two = n => String(n).padStart(2, '0');
  const label = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(two).join(':')
    + (df ? ';' : ':') + two(address % rate.nominal);
  return { label, day };
}

export function timecodeCalculation(start, amount, operation, rate, df) {
  const first = frameNumber(start, rate, df);
  const frames = /^\d+$/.test(amount.trim()) ? Number(amount.trim()) : frameNumber(amount, rate, df);
  if (!Number.isSafeInteger(frames) || frames > 100000000) throw new RangeError('Enter an interval of up to 100,000,000 whole frames.');
  if (!['add', 'subtract'].includes(operation)) throw new RangeError('Choose add or subtract.');
  const index = operation === 'add' ? first + frames : first - frames;
  return { ...frameAddress(index, rate, df), index, interval: frames, milliseconds: frames * 1000 * rate.den / rate.num };
}

if (typeof document !== 'undefined') {
  const panel = document.querySelector('#timecode-math');
  if (panel) {
    const el = id => panel.querySelector('#' + id);
    const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 });
    function update() {
      const rate = rates[el('tc-rate').value];
      const numbering = el('tc-numbering');
      numbering.querySelector('option[value="df"]').disabled = !rate.drop;
      if (!rate.drop) numbering.value = 'ndf';
      try {
        const answer = timecodeCalculation(el('tc-start').value, el('tc-amount').value, el('tc-operation').value, rate, numbering.value === 'df');
        const offset = answer.day ? ' (' + (answer.day > 0 ? '+' : '') + answer.day + ' day' + (Math.abs(answer.day) === 1 ? '' : 's') + ')' : '';
        el('tc-result').textContent = answer.label + offset;
        el('tc-detail').textContent = 'Frame index from day zero: ' + number.format(answer.index) + '. Interval: ' + number.format(answer.interval) + ' frames, ' + number.format(answer.milliseconds) + ' ms.';
      } catch (error) {
        el('tc-result').textContent = 'Check the input';
        el('tc-detail').textContent = error.message;
      }
    }
    panel.addEventListener('input', update);
    update();
    el('tc-interactive').hidden = false;
  }
}

function initializeClockExercise(panel) {
  const field = name => panel.querySelector('#clock-' + name);
  function update() {
    const seconds = Number(field('elapsed').value);
    const aligned = field('video').value !== 'free';
    const followsLtc = field('address').value === 'shared';
    const followsWord = field('audio').value === 'word';
    const sampleLead = followsWord ? 0 : Math.round(seconds * 48000 * 100 / 1e6);
    const pictureCount = rates['25'].nominal * (3600 + seconds);
    const master = frameAddress(pictureCount, rates['25'], false).label;
    const camera = frameAddress(pictureCount + (followsLtc ? 0 : 25), rates['25'], false).label;
    field('time').textContent = seconds + ' s';
    field('edges').textContent = aligned ? 'Frame edges aligned to the selected house reference.' : 'Camera frame edge leads the master by 10 ms in this example.';
    field('labels').textContent = 'Master ' + master + ' · camera ' + camera + '.';
    field('samples').textContent = sampleLead + ' samples ahead (' + (sampleLead / 48).toFixed(2) + ' ms) of the master.';
  }
  panel.addEventListener('input', update);
  update();
  field('interactive').hidden = false;
}

if (typeof document !== 'undefined') {
  const clockExercise = document.querySelector('#three-clocks');
  if (clockExercise) initializeClockExercise(clockExercise);
}
