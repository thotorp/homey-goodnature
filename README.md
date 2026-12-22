# Goodnature for Homey

Unofficial [Homey](https://homey.app) app for **Goodnature A24** self-resetting traps.

Repo: https://github.com/thotorp/homey-goodnature

## Requires a Goodnature Smart Cap

This app reads data that only exists if a **Goodnature Smart Cap** (the connected counter, previously sold as *Chirp*) is fitted to your A24 and set up in the Goodnature app. The Smart Cap counts strikes and syncs them over Bluetooth to the Goodnature app, which syncs to Goodnature's cloud. A plain A24 has no electronics, so without the Smart Cap there is nothing for Homey to read.

## What it shows

It signs in with your Goodnature account and creates a device per trap:

| Capability | Meaning |
|------------|---------|
| **Kills** | Total catches (with Insights history) |
| **CO₂ left** | Strikes remaining on the current CO₂ canister (A24 = up to 24 per canister) |
| **Lure left** | Days of automatic lure remaining (pump lasts ~6 months) |
| **Lure level** | The same as a 0–100 % value, for graphs |
| **Active** | Whether the trap is still reporting (synced recently) |

**Flow** — triggers: *a rodent was caught*, *CO₂/lure running low*, *CO₂ canister changed*, *lure changed*, *trap stopped / resumed reporting*. Conditions: CO₂ left below, lure days left below, total kills above, trap is reporting. Action: *refresh now*. CO₂ capacity (24), lure lifespan (180 days) and the "not reporting" threshold are adjustable per device.

## How it works

The Smart Cap counts strikes locally and sends them over Bluetooth to the Goodnature phone app, which syncs to Goodnature's cloud. This app polls that cloud API, so values are as fresh as the last phone sync — great for traps near the house, less live for remote ones.

This is a community project, reverse-engineered from the Android app, and is **not affiliated with Goodnature**.

## Development

```bash
homey app install     # install on your own Homey
homey app validate    # validate before publishing
```

## License

MIT
