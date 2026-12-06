---
id: lighting-unicast-vs-multicast
title: Unicast vs multicast on a lighting network
category: lighting-control
type: explainer
summary: How to choose unicast or multicast for sACN and Art-Net, what IGMP snooping and the querier do, and why neither choice guarantees delivery.
audience: [lighting tech, video tech running a node, A2 or TD sharing a show network]
status: published
last_verified: 2026-11-17
related_tools: [infrastructure, av-lighting, lighting-planner, av-ip-discovery]
glossary: [sACN, Art-Net, universe, unicast, multicast, broadcast, IGMP snooping, IGMP querier, VLAN, UDP]
sources:
  - id: etc-protocols
    title: ETC Eos Family Help, Network protocols
    url: https://www.etcconnect.com/WebDocs/Controls/EosFamilyOnlineHelp/en/Content/03_Eos_System_Requirements_and_Setup/Eos_Networking_Overview/Network_Protocols/NETWORK_PROTOCOLS.htm
  - id: etc-control
    title: ETC Eos Family Help, Control protocols
    url: https://www.etcconnect.com/WebDocs/Controls/EosFamilyOnlineHelp/en/Content/03_Eos_System_Requirements_and_Setup/Eos_Networking_Overview/Network_Protocols/Control_Protocols.htm
  - id: etc-igmp
    title: ETC Eos Family Help, Internet Group Management Protocol
    url: https://www.etcconnect.com/WebDocs/Controls/EosFamilyOnlineHelp/en/Content/03_Eos_System_Requirements_and_Setup/Eos_Networking_Overview/Network_Protocols/Internet_Group_Management_Protocol.htm
  - id: elation-sacn
    title: Elation support, Streaming ACN troubleshooting
    url: https://support.elationlighting.com/kb/a/streaming-acn-troubleshooting
  - id: artnet-spec
    title: Art-Net 4 specification
    url: https://art-net.org.uk/downloads/art-net.pdf
  - id: esta-e131
    title: ESTA ANSI E1.31-2018 (sACN)
    url: https://tsp.esta.org/tsp/documents/docs/E1-31-2018.pdf
accuracy:
  - claim: sACN Universe 1 uses multicast group 239.255.0.1
    status: confirmed
    source: etc-protocols
  - claim: IGMP snooping lets a switch forward a multicast group only to ports with interested receivers
    status: confirmed
    source: etc-igmp
  - claim: Unmanaged switches commonly forward multicast to every port
    status: confirmed
    source: elation-sacn
  - claim: Art-Net and sACN run over UDP with no per-packet acknowledgement
    status: confirmed
    source: esta-e131
  - claim: Modern Art-Net favors unicast; broadcast is common in older implementations
    status: confirmed
    source: artnet-spec
  - claim: Practical defaults table
    status: estimate
    note: Field starting points, not a manufacturer rule. Confirm each device's supported modes.
---

# Unicast vs multicast on a lighting network

**Unicast sends lighting data to one specific device. Multicast sends it once to a group, and any device that wants that universe subscribes.** The deciding question is simple: how many devices need the same universe?

## One universe, three receivers

A console sends Universe 1 to a dimmer gateway, a stage node and a visualizer.

| | Unicast | Multicast |
| --- | --- | --- |
| Destination | Each receiver's own IP address | One group address for Universe 1 |
| Console sends | Three copies of every update | One copy of every update |
| Switches deliver | Each copy along its own path | Copies only where paths to interested receivers split |
| Adding a receiver | Add its IP at the sender | Set the receiver to listen to Universe 1 |

In sACN every universe has a fixed multicast address. Universe 1 is `239.255.0.1`. That group address is separate from each node's own IP.

## When unicast fits

Pick unicast when the destinations are few, known and stable, and both ends support it.

- A media server sending 40 pixel universes to one pixel controller
- A console sending two universes to one portable DMX node
- A laptop patched straight to a single receiver
- A device whose manual says it needs or prefers unicast

You type the receiver's IP at the sender. If that IP changes, update the sender.

Unicast earns its keep when **many universes go to one or a few receivers**. Universe count alone does not decide it. Multicast only pays off when several receivers want the same universe.

## When multicast fits

Pick multicast when several devices need the same data, or receivers come and go.

- A theatre console feeding gateways throughout a building
- One universe feeding both the rig and a visualizer
- A touring console plugging into a venue's existing sACN network
- A rig where nodes get added and repatched often

The console publishes each universe. Receivers subscribe to what they need. Nobody maintains a destination list at the desk.

## What IGMP does

Multicast behaves best when the switches know which ports want which streams.

- **IGMP snooping** lets a switch learn which ports have listeners for each group. A node that only wants Universe 1 gets Universe 1, not every pixel universe on the network.
- **An IGMP querier** asks, on a timer, which groups are still wanted. The answers keep the switches' membership tables current. Several switches can be querier candidates; an election picks the active one.

Set snooping and the querier the way the console, node and switch makers recommend.

> **Watch out:** a basic unmanaged switch usually floods multicast to every port. A small rig survives that. A big pixel rig can bury devices in streams they never asked for. A wrong IGMP setting can also block streams you do want. Multicast does not stay on interested ports by itself.

## Practical starting points

| Situation | Start with |
| --- | --- |
| Theatre console feeding distributed sACN gateways | Multicast on a properly configured lighting network |
| Laptop or media server feeding one node or pixel controller | Unicast, if both ends support it |
| Several receivers need the same universe | Multicast |
| Large pixel rig, distinct universes per controller | Often unicast; check controller limits and network capacity |
| An existing venue network | Follow the venue's design and settings |

These are starting points, not rules. Check what the sender and receiver actually support first.

## What neither choice fixes

**Unicast is not guaranteed delivery.** Art-Net and sACN both ride on UDP. No lighting update gets acknowledged, and lost packets are not resent.

Unicast versus multicast also does not decide which desk wins when two sources send the same universe. Source priority, merging and receiver settings handle that. Test takeover and loss of source when you commission the system.

## Art-Net, sACN and broadcast

- Modern Art-Net favors unicast. Older gear often broadcasts.
- sACN supports multicast and unicast. Check what each device really implements.
- Broadcast goes to every device in the broadcast domain. Multicast goes to a group, and how well it stays contained depends on switch settings.
- One network can carry both protocols and both delivery methods. Avoid accidental duplicate feeds or merges onto the same output universe.
