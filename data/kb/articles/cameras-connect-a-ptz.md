---
id: cameras-connect-a-ptz
title: Connect a PTZ camera
category: cameras
type: how-to
summary: Get picture and IP control from a PTZ camera, find a camera whose address nobody wrote down, and set a laptop to talk to it.
audience: [camera op, video tech, stagehand new to PTZ]
status: published
last_verified: 2026-12-06
related_tools: [av-video, infrastructure, camera-width, gear-reference]
related_gear: [ptzoptics-superjoy-g1, birddog-p240]
glossary: [PTZ, SDI, HDMI, NDI, PoE, IP address, subnet mask, DHCP, static IP, VLAN, MAC address, TD, preview]
sources:
  - id: aver-tools
    title: AVer support software (IPCam Finder / IPCam Utility)
    url: https://averusa.com/support/software
  - id: birddog-fleet
    title: BirdDog Fleet Manager
    url: https://birddog.tv/fleetmanager-overview/
  - id: canon-search
    title: Canon CR-N500 support (Camera Search Tool)
    url: https://www.canon.com.au/cameras/cr-n500/support?option=drivers
  - id: panasonic-mps
    title: Panasonic Media Production Suite
    url: https://pro-av.panasonic.net/en/software/mps/
  - id: ptzoptics-downloads
    title: PTZOptics downloads (Horizon Hub)
    url: https://docs.ptzoptics.com/resources/downloads/
  - id: sony-rmip
    title: Sony RM-IP Setup Tool
    url: https://www.sony.com/electronics/support/software/00367518
  - id: harman-win11
    title: HARMAN help, set a static IP in Windows 11
    url: https://help.harmanpro.com/en_US/general-harman-inquiries/how-to-set-static-ip-address-in-windows-11
accuracy:
  - claim: Discovery tool names and platforms per brand
    status: unverified
    note: Taken from maker download pages when the crew guide was written. Re-open each page before publishing.
  - claim: Windows 11 and macOS menu paths for a manual IPv4 address
    status: unverified
    note: Paths change between OS releases. Check on current Windows 11 and macOS before publishing.
  - claim: Example addresses 192.168.10.50 and 192.168.10.20 with mask 255.255.255.0
    status: estimate
    note: Illustrative values, not from any real show network.
---

# Connect a PTZ camera

**A PTZ camera needs two connections: one for the picture and one for control.** Picture usually goes SDI or HDMI to the switcher. Control goes Ethernet through the show switch to a joystick or laptop. Most "it doesn't work" calls are one of those two paths, not both.

> **Before you touch anything:** confirm the camera and controller slot with the technical director (TD). Wait for clearance before you open a camera menu or move a camera. A PTZ that swings on air is a bad first impression.

## The typical hookup

| Connection | From | To |
| --- | --- | --- |
| Video | Camera video out | Switcher input, over SDI or HDMI |
| Control | Camera LAN port | Show switch, over Ethernet |
| Control | Show switch | Joystick or laptop, over Ethernet |

## 1. Power up

Use the camera's own power supply, or plug its LAN port into a switch or injector rated for the camera's Power over Ethernet (PoE) draw. Let it finish its startup move.

## 2. Get a picture

| Video path | What to do |
| --- | --- |
| SDI or HDMI | Patch the camera to its assigned switcher input. Match the camera's resolution and frame rate to the show format. |
| NDI | Put the camera and receiver on the show network. Turn NDI on in the camera if needed, then pick the camera by name on the receiver. |

## 3. Connect the controller

1. **Plug in Ethernet.** Camera and joystick (or laptop) go into switch ports on the camera network.
2. **Find the camera's IP.** It should be on the show's patch sheet. If it is not, see "Nobody knows the camera's IP" below.
3. **Add the camera.** Enter its IP in the controller. Match the control protocol and port the camera expects, then pick the assigned camera slot.
4. **Test off-air.** With TD clearance, watch that input in preview and try pan, tilt and zoom. Make sure the camera that moves is the one you selected.

Write down what you set:

| Setting | Value |
| --- | --- |
| Camera IP | |
| Controller IP | |
| Camera slot | |
| Switcher input | |

### Quick check

| You see | Check |
| --- | --- |
| Camera moves, no picture | The video path and switcher input |
| Picture is fine, camera won't move | The control slot and the IP |

## Nobody knows the camera's IP

1. **Ask the camera.** With TD clearance, use the IR remote to open the camera's Network or Status menu. Read the IPv4 address and subnet mask on the monitor.
2. **Run the maker's discovery tool.** Match the MAC address or serial number in the results to the label on the camera. If the camera uses DHCP, the network tech can also look up that MAC.

| Brand | Discovery tool | Runs on |
| --- | --- | --- |
| AVer | IPCam Finder / IPCam Utility | Windows |
| BirdDog | Fleet Manager | Windows |
| Canon | Camera Search Tool | Windows, Mac |
| Panasonic | Media Production Suite, Device Manager | Windows |
| PTZOptics | Horizon Hub, Device Manager | Windows, Mac, Linux |
| Sony | RM-IP Setup Tool | Windows |

Check that the download page lists your camera model before you rely on a tool.

### Discovery finds nothing

1. Check camera power and the link lights on both switch ports (camera and laptop).
2. If the tool lets you pick an interface, pick Ethernet, not Wi-Fi.
3. Ask whoever owns the network to confirm both ports are on the camera network (VLAN).
4. Search again.

## Put your laptop on the camera's network

| Network uses | Set the laptop to |
| --- | --- |
| DHCP | Automatic |
| Static addresses | Your assigned IP, plus the camera's subnet mask |

Example only:

| Camera IP | Laptop IP | Mask on both |
| --- | --- | --- |
| `192.168.10.50` | `192.168.10.20` | `255.255.255.0` |

With mask `255.255.255.0`, only the last number differs between camera and laptop. Never borrow an address someone else is using.

Where the setting lives:

| OS | Path |
| --- | --- |
| Windows 11 | Settings > Network & internet > Ethernet > IP assignment > Edit > Manual > IPv4 on |
| macOS | System Settings > Network > Ethernet > Details > TCP/IP > Configure IPv4 > Manually |

Save, then confirm in the camera's web page if it has one, or with a test move in the control app after TD clearance.
