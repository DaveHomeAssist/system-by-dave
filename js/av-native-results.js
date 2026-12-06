// Public numeric inputs and enumerations for one calculation at a time.
(() => {
  if (window.AVNativeResults) return;
  const panels = {
    audioCard: ['Audio delay', 'delayDistance delayUnit delayTemp delayFrameRate'],
    projectionCard: ['Projection geometry and brightness', 'screenWidth aspectRatio throwRatio throwDistance projectorLumens screenGain usableLightPct targetFl screenBlackNits contrastGoal'],
    storageCard: ['Recording storage', 'bitrate recordHours cameraCount storageHeadroom'],
    powerCard: ['Power load', 'powerMethod deviceCount voltage circuitAmps'],
    voltageDropCard: ['Voltage drop', 'dropAmps dropLength dropGauge dropVoltage'],
    splCard: ['SPL at distance', 'splRef splRefDist splTargetDist'],
    ledWallConfigurator: ['LED wall configuration', 'ledMode ledPitchMm ledCabinetRotation ledCabinetWidthMm ledCabinetHeightMm ledCabinetPixelsWide ledCabinetPixelsHigh ledWeightKg ledContentWidthPx ledContentHeightPx ledFitPolicy ledRefreshHz ledBitDepth ledPortBasePixels ledPortSafetyPercent ledProcessorPortCount ledReceiverPixelsWide ledReceiverPixelsHigh ledMaxWattsEach ledTypicalWattsEach ledVoltage ledCircuitAmps ledContinuousPercent ledPhaseMode ledPowerFactor ledCabinetsPerHomeRun ledClosestViewer ledClosestViewerUnit'],
  };
  function inputKeys(id, get) {
    const keys = panels[id][1].split(' ');
    if (id === 'powerCard') keys.push(...(get('powerMethod') === 'watts' ? ['deviceWatts','powerFactor'] : ['deviceAmps']));
    if (id === 'ledWallConfigurator') {
      const mode = get('ledMode');
      keys.push(...(mode === 'targetSize' ? ['ledTargetWidthFt','ledTargetHeightFt'] :
        mode === 'targetRaster' ? ['ledTargetWidthPx','ledTargetHeightPx'] : ['ledCabinetsWide','ledCabinetsHigh']));
    }
    return keys;
  }
  function parseField(field, raw) {
    if (!field || typeof raw !== 'string' || raw.length > 32) throw Error('Invalid field');
    if (field.tagName === 'SELECT') {
      if (![...field.options].some(option => option.value === raw)) throw Error('Invalid option');
      return raw;
    }
    if (field.type !== 'number') throw Error('Unexpected field');
    if (raw === '' && field.dataset.optional === 'true') return null;
    if (!/^-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw) || !Number.isFinite(Number(raw))) throw Error('Invalid number');
    // An enabled copy applies the calculator's min, max and step to inactive mode controls too.
    const probe = field.cloneNode(false);
    probe.disabled = false; probe.value = raw;
    if (!probe.validity.valid || probe.value === '') throw Error('Input outside calculator limits');
    return Number(raw);
  }
  function decode(doc, params) {
    const id = params.get('panel');
    if (!Object.hasOwn(panels,id)) throw Error('Unknown calculation');
    const keys = inputKeys(id, key => params.get(key));
    if (params.size !== keys.length + 1 || params.getAll('panel').length !== 1) throw Error('Unexpected inputs');
    const values = {};
    for (const key of keys) {
      if (params.getAll(key).length !== 1) throw Error('Missing or repeated input');
      values[key] = parseField(doc.getElementById(key),params.get(key));
    }
    return {id,values};
  }
  function updateLinks(doc, state) {
    for (const link of doc.querySelectorAll('[data-native-result]')) {
      const id = link.dataset.nativeResult;
      const params = new URLSearchParams({panel:id});
      const keys = inputKeys(id, key => state[key]);
      try {
        for (const key of keys) {
          const field = doc.getElementById(key);
          if (!field.disabled && (field.getAttribute('aria-invalid') === 'true' || !field.validity.valid)) throw Error('Uncommitted input');
          const value = key === 'ledPowerFactor' && !state.ledPowerFactorEntered ? null : state[key];
          const raw = value == null ? '' : String(value);
          parseField(field,raw);
          params.set(key,raw);
        }
        link.href = '/av-search/result/#' + params;
        link.removeAttribute('aria-disabled');
      } catch {
        link.removeAttribute('href');
        link.setAttribute('aria-disabled','true');
      }
    }
  }
  window.AVNativeResults = Object.freeze({panels,decode,updateLinks});
})();
