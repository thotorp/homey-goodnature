# Goodnature for Homey

Unofficial [Homey](https://homey.app) app for **Goodnature A24** self-resetting traps.

Repo: https://github.com/thotorp/homey-goodnature

It signs in with your Goodnature account and creates a device per trap that shows:

| Capability | Meaning |
|------------|---------|
| **Kills** | Total catches (with Insights history) |
| **CO₂ left** | Strikes remaining on the current CO₂ canister (A24 = up to 24 per canister) |
| **Lure left** | Days of automatic lure remaining (pump lasts ~6 months) |
| **Lure level** | The same as a 0–100 % value, for graphs |
| **Active** | Whether the trap is set up and reporting |

Plus flow cards: *a mouse was caught*, *CO₂ is running low*, *lure is running low*, and conditions on the remaining CO₂ / lure. The CO₂ capacity (24) and lure lifespan (180 days) are adjustable per device.

## How it works

The trap counts strikes locally and sends them over Bluetooth to the Goodnature phone app, which syncs to Goodnature's cloud. This app polls that cloud API, so values are as fresh as the last phone sync — great for traps near the house, less live for remote ones.

This is a community project, reverse-engineered from the Android app, and is **not affiliated with Goodnature**.

## Development

```bash
homey app install     # install on your own Homey
homey app validate    # validate before publishing
```

## License

MIT
