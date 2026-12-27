# Goodnature for Homey

Unofficial [Homey](https://homey.app) app for **Goodnature A24** self-resetting
traps: kills, CO₂ and lure status.

> **Requires a Goodnature Smart Cap.** The Smart Cap (the connected counter,
> previously sold as *Chirp*) counts strikes and syncs them over Bluetooth to the
> Goodnature phone app. A plain A24 has no electronics, so without it there is
> nothing for Homey to read.

## Install

Test version in the Homey App Store:
<https://homey.app/a/com.thomastorp.goodnature/test/>

## Screenshots

<p>
  <a href="docs/screenshots/device.png"><img src="docs/screenshots/device.png" alt="Trap status" width="250"></a>
</p>

## What it shows

The app signs in with your Goodnature account and creates one device per trap:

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

## License

MIT, see [LICENSE](LICENSE). A community project, reverse-engineered from the
Android app and not affiliated with Goodnature.
