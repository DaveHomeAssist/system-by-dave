const timings = {
  hd60:  { width: 1920, height: 1080, fps: 60, pixelClock: 148.5, sdi: 2970 },
  uhd30: { width: 3840, height: 2160, fps: 30, pixelClock: 297, sdi: 5940 },
  uhd60: { width: 3840, height: 2160, fps: 60, pixelClock: 594, sdi: 11880 },
};

const samplesPerPixel = { '444': 3, '422': 2, '420': 1.5 };
const links = {
  tmds10: { family: 'hdmi', capacity: 10200 },
  tmds18: { family: 'hdmi', capacity: 18000 },
  sdi3: { family: 'sdi', capacity: 2970 },
  sdi6: { family: 'sdi', capacity: 5940 },
  sdi12: { family: 'sdi', capacity: 11880 },
  ip1: { family: 'ip', capacity: 1000 },
  ip10: { family: 'ip', capacity: 10000 },
  ip25: { family: 'ip', capacity: 25000 },
  ndiHigh: { family: 'ndi', capacity: 1000 },
  ndiHx3: { family: 'ndi', capacity: 1000 },
  ndiUnknown: { family: 'ndi', capacity: 1000 },
};

const sources = {
  hdmi: ['Extron timing and TMDS tables, p. 6', 'https://snowkingottawa.ca/wp-content/uploads/2017/05/Hitting-The-Moving-Target-of-4K.pdf#page=6'],
  sdi: ['Texas Instruments SDI rate and format table, p. 2', 'https://www.ti.com/content/dam/videos/external-videos/en-us/10/3816841626001/smpte-sdi-electrical-specifications-equalizers-cable-drivers-retimers.mp4/subassets/smpte-sdi-electrical-specifications-equalizers-cable-drivers-retimers-presentation.pdf#page=2'],
  ip: ['SMPTE ST 2110-20 packet structure', 'https://www.smpte.org/hubfs/SMPTE%20WallChart10-2018revised.pdf'],
  ndiHigh: ['NDI High Bandwidth reference rates', 'https://docs.ndi.video/brand/ndi-formats/understanding-ndi-formats/ndi-high-bandwidth'],
  ndiHx3: ['NDI HX3 codec reference rates', 'https://docs.ndi.video/brand/ndi-formats/understanding-ndi-formats/ndi-hx3'],
  ndiUnknown: ['NDI bandwidth planning guidance', 'https://docs.ndi.video/all/getting-started/white-paper/bandwidth'],
};

const ndiReferenceMbps = {
  ndiHigh: { hd60: 130, uhd60: 250 },
  ndiHx3: { hd60: 50, uhd60: 84 },
};

export function calculateBandwidth({ timing, chroma, bits, profile, measured = '' }) {
  const format = timings[timing];
  const link = links[profile];
  if (!format || !link || !Object.hasOwn(samplesPerPixel, chroma) || ![8, 10].includes(bits)) throw new RangeError('Choose a listed timing, sampling, depth and transport.');
  const active = format.width * format.height * format.fps * samplesPerPixel[chroma] * bits / 1e6;
  const { family, capacity } = link;
  const result = { active, capacity, wire: null, status: 'Profile needed', source: sources[family === 'ndi' ? profile : family], notes: '' };
  let wire;
  if (family === 'hdmi') {
    if (chroma === '422' || (chroma === '420' && timing !== 'uhd60')) {
      result.notes = 'This preset covers 4:4:4 and UHD60 4:2:0 TMDS timing. Check the transmitter’s packing and the complete path for another mode.';
      return result;
    }
    wire = format.pixelClock * 30 * (bits / 8) * (chroma === '420' ? 0.5 : 1);
    result.notes = 'TMDS uses the full timing including blanking, three encoded channels and the selected deep-color multiplier. Confirm the same mode on the source, cable, extenders and sink. FRL and DSC require a different profile.';
  } else if (family === 'sdi') {
    if (chroma !== '422' || bits !== 10) {
      result.notes = 'Select 10-bit 4:2:2 for this single-link SDI mapping, or obtain the documented mapping for the requested sampling.';
      return result;
    }
    wire = format.sdi;
    result.notes = 'Fixed single-link serial rate including blanking. At the rated limit is normal for SDI. A higher-rate path must also support the lower-rate mode and matching Level A/B mapping where applicable.';
  } else if (family === 'ip') {
    if (chroma !== '422' || bits !== 10) {
      result.notes = 'This ST 2110-20 packet model uses 10-bit 4:2:2. Read the sender SDP and packetization for a different sample format.';
      return result;
    }
    const pictureBytesPerPacket = 1200;
    const bytesPerLine = format.width * 2 * 10 / 8;
    const packetsPerSecond = bytesPerLine / pictureBytesPerPacket * format.height * format.fps;
    const framingBytes = 20 + 8 + 12 + 2 + 6 + 14 + 4 + 8 + 12;
    wire = active + packetsPerSecond * framingBytes * 8 / 1e6;
    result.notes = 'One IPv4 video flow, 1,200 picture bytes per packet, one row segment per packet. Add 48 bytes of IP/UDP/RTP/video headers and 38 bytes of Ethernet header, FCS, preamble and gap per packet. Untagged Ethernet. Budget other flows, VLANs, redundant paths and sender bursts separately.';
  } else {
    if (profile === 'ndiUnknown') {
      result.notes = 'Identify the NDI format, codec, receiver count and measured peak on the intended link.';
      return result;
    }
    const reference = ndiReferenceMbps[profile][timing];
    const note = reference ? 'The published typical rate for this format is about ' + reference + ' Mb/s. ' : 'The linked reference gives no typical rate for this timing. ';
    if (String(measured).trim() === '' || !Number.isFinite(Number(measured)) || Number(measured) <= 0) {
      result.status = 'Measured peak needed';
      result.notes = note + 'Enter a positive measured peak wire rate for one receiver, including framing, to compare it with the link.';
      return result;
    }
    wire = Number(measured);
    result.notes = note + 'Fit uses your measured on-wire peak for one receiver. Encoder conversion, content complexity, extra receivers and existing traffic can change the result.';
  }
  return { ...result, wire, status: wire > capacity ? 'Over link rate' : wire === capacity ? 'At link rate' : 'Fits link rate' };
}

if (typeof document !== 'undefined') {
  const panel = document.querySelector('#bandwidth-fit');
  if (panel) {
    const el = id => panel.querySelector('#' + id);
    const display = value => new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 }).format(value);
    function update() {
      const profile = el('bw-link').value;
      const result = calculateBandwidth({ timing: el('bw-timing').value, chroma: el('bw-chroma').value, bits: Number(el('bw-depth').value), profile, measured: el('bw-peak').value });
      el('bw-peak-label').hidden = !['ndiHigh', 'ndiHx3'].includes(profile);
      el('bw-status').textContent = result.status;
      el('bw-active').textContent = display(result.active) + ' Mb/s';
      el('bw-wire').textContent = result.wire === null ? 'Awaiting transport profile' : display(result.wire) + ' Mb/s';
      el('bw-capacity').textContent = display(result.capacity) + ' Mb/s';
      el('bw-notes').textContent = result.notes;
      el('bw-source').textContent = result.source[0];
      el('bw-source').href = result.source[1];
      el('bw-reach').hidden = links[profile].family !== 'sdi';
    }
    panel.addEventListener('input', update);
    update();
    el('bw-interactive').hidden = false;
  }
}
