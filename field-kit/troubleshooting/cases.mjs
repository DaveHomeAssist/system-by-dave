// Read-only simulations. Every observation is fixed by the chosen case.
export const packs = {
  audio: [
    {title:'Silent lectern', symptom:'The presenter is audible on the camera microphone. The lectern is silent in the room.',
      checks:['Listen to the lectern pre-fader', 'Inspect its channel and mute groups', 'Listen to the program bus'],
      observations:['The pre-fader signal is clear at normal speech level.', 'The channel belongs to an active mute group. Its output is muted.', 'Playback reaches the program bus. The lectern does not.'],
      diagnoses:['Missing input signal','Active mute group','Missing amplifier feed'], right:1, evidence:[0,1],
      confirm:'After the A1 clears the intended mute during the test window, the same speech reaches program and the room.'},
    {title:'Silent recording',symptom:'Both microphones are audible in the room. The recorder hears music but no microphones.',
      checks:['Listen at the mic inputs','Check mic assignments to the record bus','Monitor the recorder return'],
      observations:['Both microphone signals are clear.', 'Music is assigned to the record bus. Both mic sends are off.', 'The return contains music only, matching the record-bus meter.'],
      diagnoses:['Recorder disconnected','Wrong mic capsule','Missing record-bus sends'],right:2,evidence:[1,2],
      confirm:'With the intended sends restored, both mics and music are heard on the recorder return.'}
  ],
  network: [
    {title:'Missing camera',symptom:'The receiver sees other cameras but one newly moved camera is missing.',
      checks:['Read the switch-port assignment','Compare endpoint IP settings','Inspect link state'],
      observations:['The camera port is assigned to management. The receiver and the working cameras use the media VLAN.', 'Both camera and receiver have the expected media-subnet addresses.', 'Both links are up at their expected speed.'],
      diagnoses:['VLAN assignment mismatch','Camera power loss','Incorrect static IP address'],right:0,evidence:[0,1],
      confirm:'On the approved media VLAN, the camera appears and its identified test image reaches the receiver.'},
    {title:'Missing multicast audio',symptom:'The receiver can see the sender. The subscribed stream is silent on one switch branch.',
      checks:['Read the receiver subscription','Compare multicast group forwarding','Check the receiver clock'],
      observations:['The receiver requests the expected group. The sender reports packets transmitted.', 'Packets reach the uplink. The receiver port is absent from that group’s forwarding membership.', 'The receiver is locked to the expected domain.'],
      diagnoses:['Wrong clock domain','Missing group forwarding','Sender silent'],right:1,evidence:[0,1],
      confirm:'With the branch forwarding the requested group, receive packet counters advance and the monitor plays the test tone.'}
  ],
  led: [
    {title:'Dark downstream cabinets',symptom:'A run of cabinets is dark after cabinet 4. The first four still show the image.',
      checks:['Trace the mapped topology','Check status at cabinets 4 and 5','Inspect panel power indicators'],
      observations:['Cabinets 5–8 share the data hop from 4 to 5 in this nonredundant layout.', 'Cabinet 4 is online. The receiver at 5 reports no input link.', 'All eight cabinets indicate power present.'],
      diagnoses:['Camera scan mismatch','Source raster error','Interrupted data hop'],right:2,evidence:[0,1],
      confirm:'After the suspect hop is substituted during a test window, cabinets 5–8 return in topology and reproduce the processor pattern.'},
    {title:'Bands in the recording',symptom:'The audience sees a steady image. Rolling bars cross one camera recording.',
      checks:['Compare another camera recording','Inspect timing reference and lock','Review the processor test pattern in person'],
      observations:['A reference-locked camera records the same wall cleanly.', 'The affected camera reports free run while the processor follows house reference.', 'All cabinets show the same stable pattern to the eye.'],
      diagnoses:['Camera timing mismatch','Dead receiver card','Broken output mapping'],right:0,evidence:[0,1],
      confirm:'A new clip taken with a supported common reference and matched timing stays free of moving bars.'}
  ]
};

export const handshakes = {
  normal: [
    'The source detects a connected sink through the repeater.',
    'The reported EDID advertises 1920×1080 at 60 Hz. The source selects that supported mode.',
    'The unprotected test pattern appears. The transport is carrying this particular format.',
    'The intended protected program requests authentication. Each device supports it and the authorized display shows the program.'
  ],
  mode: [
    'Hot-plug detect is present. The source reads an EDID from the extender.',
    'The extender advertises 4K60 but the installed display supports 1080p60. The source initially selects 4K60.',
    'A known unprotected 1080p60 test pattern reaches the display. Check the EDID actually presented to the source and choose the verified common format.',
    'The restored common format carries the intended program. Save the observed timing and EDID mode in the handoff.'
  ],
  protection: [
    'The source sees the display and the repeater reports a connected receiver.',
    'The advertised 1080p60 mode matches the source, repeater and display.',
    'The unprotected 1080p60 test pattern passes along the complete installed path.',
    'The licensed program blanks. Status reports a downstream authentication failure. Check supported HDCP versions and an authorized display path with the content owner.'
  ]
};
