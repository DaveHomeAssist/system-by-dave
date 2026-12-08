---
id: video-sdi-cable-reach
title: SDI cable reach: how to read the maker's distance table
category: video-signal
type: explainer
summary: Why a coax run that carried HD fine drops out at 3G, how the loss budget and half clock frequency set real reach, and how to convert a receiver's rating to the cable you actually have.
audience: [video tech, A/V generalist pulling coax]
status: published
last_verified: 2026-12-08
related_tools: [sdi-reach, bandwidth-fit, av-video, connector-capabilities]
glossary: [SDI, 3G-SDI, 12G-SDI, equalizer, reclocking, BNC]
sources:
  - id: canford
    title: Canford, Maximum transmission distances (SMPTE loss budgets)
    url: https://canford.co.uk/TechZone/Article/MaximumTransmissionDistances
  - id: canare-lv
    title: Canare LV series coax catalog page (attenuation, velocity, capacitance)
    url: https://www.bluejeanscable.com/pages/technicaldocs/canarelv.pdf
  - id: canare-lowloss
    title: Canare low loss coax and SDI distance table
    url: https://www.canare.co.jp/en/products/cables/index.php?tid=4_010_lc
  - id: canare-12g
    title: Canare, Mastering 12G-SDI
    url: https://www.canare.com/mastering-canare-12g-sdi
  - id: vandamme
    title: Van Damme transmission length guide (half clock method, coupler loss, 80% margin)
    url: https://www.ambertech.com.au/Documents/BRAND%20Documents%202018%20onwards/Van%20Damme/VC-268-475-000-1%20transmission%20length%20guide.pdf
  - id: belden-1694a
    title: Belden 1694A datasheet
    url: https://lv.mouser.com/datasheet/3/6/1/1694A_techdata.pdf
  - id: ti-lmh0344
    title: Texas Instruments LMH0344 adaptive cable equalizer
    url: https://ti.com/product/LMH0344
accuracy:
  - claim: SMPTE loss budgets of 30 dB for SD (ST 259), 20 dB for HD (ST 292) and 20 dB for 3G (ST 424), measured at half the clock frequency
    status: confirmed
    source: canford
    note: Read on the Canford page in December 2026. Canford lists 40 dB for 6G (ST 2081).
  - claim: Canare uses a 30 dB criterion for 3G in its own distance table
    status: unverified
    source: canare-lowloss
    note: From Canare's table as read in October 2026. Re-open before relying on it.
  - claim: Canare LV-61S runs at 66% velocity and 67 pF/m, and loses 42.0 dB/100 m at 1 GHz
    status: confirmed
    source: canare-lv
    note: Read on the Canare catalog page in December 2026.
  - claim: LV-61S loss of 36.8 dB/100 m at 750 MHz and 54.8 dB/100 m at 1.485 GHz
    status: unverified
    source: canare-lowloss
    note: From Canare's datasheet and low loss table as read in October 2026. The catalog page lists 35.1 dB at 700 MHz, which is consistent.
  - claim: LMH0344 handles 140 m of 1694A at HD and 120 m at 3G
    status: unverified
    source: ti-lmh0344
    note: From the TI product page as read in October 2026.
  - claim: Plan on 80% of budget reach
    status: unverified
    source: vandamme
    note: Van Damme's figure. SMPTE guidance is often quoted at 90%. Treat the margin as field judgement.
  - claim: Worked reach figures and conversion ratios
    status: estimate
    note: Arithmetic from the loss figures above. Prove every run with the receiver's error counter.
---

# SDI cable reach: how to read the maker's distance table

**SDI reach is a loss budget, not a length.** A receiver can recover a signal until the cable has eaten a set number of decibels at one frequency. Faster SDI rates are measured higher up the spectrum, where coax loses more, so the same run gets shorter every time the rate doubles.

> **Rule of thumb:** a run that is clean at HD is not proof it will carry 3G. Recheck the budget every time the format changes.

## The two numbers that matter

| Term | What it means |
| --- | --- |
| Half clock frequency | Where cable loss is measured: half the SDI data rate. 135 MHz for SD, about 743 MHz for HD, about 1.485 GHz for 3G. |
| Loss budget | How much loss the receiver must handle at that frequency. SMPTE sets 30 dB for SD, 20 dB for HD and 20 dB for 3G. Canford lists 40 dB for 6G. |

Reach is simply **budget divided by the cable's loss at the half clock frequency**.

## Where the budgets disagree

Not every maker uses the same 3G number. Canford and Van Damme publish 20 dB for 3G. Canare's own distance table uses 30 dB. That is the difference between a run that is "fine" in one catalog and "at risk" in another. When two sources disagree, plan to the smaller figure.

## Worked example: a flexible RG59 patch cable

Canare LV-61S is a flexible 75 ohm RG59 built for analog video, patch cords and rack wiring. Canare publishes no SDI rating for it, but its loss figures let you work one out.

| Rate | Budget | LV-61S loss at half clock | Budget reach | At 80% |
| --- | --- | --- | --- | --- |
| SD | 30 dB | 14.5 dB/100 m | 207 m | 166 m |
| HD | 20 dB | 36.8 dB/100 m | 54 m | 43 m |
| 3G | 20 to 30 dB | 54.8 dB/100 m | 36 to 55 m | 29 to 44 m |
| 12G | n/a | not published | no rating | do not use |

A 40 m HD run loses about 14.7 dB at 750 MHz. That is under the 20 dB budget and inside the margin, so it is safe. A 50 m 3G run loses about 27.4 dB. It passes Canare's 30 dB criterion and fails the 20 dB figure, so treat it as at risk.

## Converting a receiver's rating

Most SDI receivers quote reach in meters of **Belden 1694A**, a precision RG6. If your cable isn't 1694A, scale the rating by the ratio of the two cables' loss at the same frequency.

LV-61S loses about 2.1 times the decibels of 1694A, so divide the receiver's 1694A figure by about 2.08 for HD and 2.14 for 3G. An equalizer rated for 140 m of 1694A at HD becomes about 67 m of LV-61S.

## Things that shorten the run

- **Every barrel, bulkhead and patch panel.** Couplers add loss. Measure the whole path, patch cables included, not just the long pull.
- **The last 20%.** Jitter climbs fast near the end of the budget. Van Damme plans on 80% for that reason.
- **The wrong connector.** A BNC crimped with a die for another cable group can look fine and still reflect. Match connector, strip tool and die to the cable.
- **12G on an older cable.** Rated 12G coax exists for a reason. A cable with no published loss above 1.5 GHz has no 12G reach to calculate.

## Prove the run

1. Read the jacket print and confirm the cable model.
2. Name the rate: SD 270 Mb/s, HD 1.485 Gb/s, 3G 2.97 Gb/s, 12G 11.88 Gb/s.
3. Measure the full path, including patching.
4. Work the budget reach and take 80% of it.
5. Feed a known signal and read the receiver's CRC or EDH error counter, plus its cable length estimate if it shows one.
6. Repeat at the highest rate the show will use, and write down length, format and error count for each run.

The [SDI Cable Reach](../../field-kit/#sdi-reach) reference lists maker distances by cable and rate, and [Video bandwidth fit](../../field-kit/#bandwidth-fit) tells you which SDI rate a format needs in the first place.
