# Goodnature for Homey

<p align="center">
  <img src="docs/images/overview.png" alt="Goodnature for Homey: the trap syncs through the phone app to the Goodnature cloud, which Homey reads" width="100%">
</p>

<p>
  <a href="https://homey.app/a/com.thomastorp.goodnature/test/"><img src="docs/images/badge-homey.svg" alt="Homey: test version"></a>
  <img src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fthotorp%2Fhomey-goodnature%2Fmain%2Fapp.json&query=%24.version&label=version&color=2ea44f" alt="App version">
  <img src="https://img.shields.io/badge/Homey%20Pro-%E2%89%A5%205.0.0-475569" alt="Requires Homey Pro 5.0.0 or newer">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="License: MIT"></a>
</p>

**[Installation](#installation)** · **[Screenshots](#screenshots)** · **[What it shows](#what-it-shows)** · **[Flow cards](#flow-cards)** · **[How it works](#how-it-works)** · **[Development](#development)**

**Goodnature for Homey** shows kills, CO₂ and lure status from your Goodnature A24
self-resetting traps, and tells you when one of them needs attention.

> [!IMPORTANT]
> You need a **Goodnature Smart Cap** on the trap. The Smart Cap (the connected counter,
> previously sold as *Chirp*) counts strikes and syncs them over Bluetooth to the Goodnature
> phone app. A plain A24 has no electronics, so without it there is nothing for Homey to read.

## Highlights

- **Kills.** The total for every trap, with history in Insights.
- **CO₂ and lure.** What is left, with warnings at the thresholds you set.
- **Quiet traps.** A Flow can tell you when a trap stops reporting.
- **One device per trap.** Created when you sign in with your Goodnature account.

## Installation

1. Install the [test version from the Homey App Store](https://homey.app/a/com.thomastorp.goodnature/test/).
2. Add the device in Homey and sign in with your Goodnature account.

## Screenshots

<p>
  <a href="docs/screenshots/device.png"><img src="docs/screenshots/device.png" alt="Trap status" width="250"></a>
</p>

The numbers are sample values.

## What it shows

| Capability | Meaning |
| --- | --- |
| **Kills** | Total catches, with Insights history |
| **CO₂ left** | Strikes remaining on the current canister (up to 24 on an A24) |
| **Lure left** | Days of automatic lure remaining (a pump lasts about 6 months) |
| **Lure level** | The same as a 0 to 100 % value, for graphs |
| **Active** | Whether the trap has synced recently |
| **CO₂ low**, **Lure low** | Warnings at the thresholds you set |
| **Temperature at last catch** | As recorded by the Smart Cap |
| **Last synced** | When the trap last reached Goodnature's cloud |

CO₂ capacity, lure lifespan, both warning thresholds and the "not reporting"
limit are adjustable per device.

## Flow cards

| Type | Card |
| --- | --- |
| Trigger | A rodent was caught |
| Trigger | CO₂ is running low, Lure is running low |
| Trigger | CO₂ canister was changed, Lure was changed |
| Trigger | Trap stopped reporting, Trap started reporting again |
| Condition | CO₂ left is / is not below |
| Condition | Lure days left is / is not below |
| Condition | Total kills is / is not above |
| Condition | Trap is / is not reporting |
| Action | Refresh now |

## How it works

```
Smart Cap  ──Bluetooth──▶  Goodnature phone app  ──▶  Goodnature cloud  ◀──poll──  Homey
```

Values are as fresh as the last phone sync: great for traps near the house, less
live for remote ones.

## Development

```bash
homey app validate --level publish
homey app install
```

`tools/` holds the build-time scripts for artwork and translations. They need
`sharp`, and some of them source artwork that is not in the repository. None of
it is needed to run the app.

Version history is in [.homeychangelog.json](.homeychangelog.json).

## Disclaimer

This is a community project. It is not made by, affiliated with or endorsed by Goodnature.
Product names and logos belong to their owners and are used only to show what the app
works with. The Homey logo is a trademark of Athom B.V.
The app is reverse-engineered from the Android app.

## License

MIT, see [LICENSE](LICENSE).
