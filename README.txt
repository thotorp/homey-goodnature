Monitor your Goodnature A24 self-resetting traps directly on Homey.

REQUIRES A GOODNATURE SMART CAP
This app needs a Goodnature Smart Cap (the connected counter, previously sold as "Chirp") fitted to your A24 and set up in the Goodnature app. The Smart Cap is what counts strikes and sends them over Bluetooth to the Goodnature app, which syncs to Goodnature's cloud. A plain A24 without the Smart Cap has no electronics, so there is nothing for Homey to read.

Add each trap with your Goodnature account and Homey shows, per trap:

- Kills: the total number of catches, with Insights history
- CO2 left: how many strikes remain on the current CO2 canister (an A24 fires up to 24 per canister)
- Lure left: how many days of automatic lure remain (the pump lasts about 6 months)
- Active status, serial number, firmware and last-synced time

Flow cards let you get notified when a rodent is caught, when the CO2 or lure is running low, when the CO2 canister or lure is changed, and when a trap stops or resumes reporting - so you always know when a trap needs servicing. A "Refresh now" action fetches the latest data on demand.

How fresh is the data? The Smart Cap reports over Bluetooth to the Goodnature phone app, which then syncs to the cloud. Homey reads that cloud data, so the numbers are as fresh as the last time the phone app synced with the trap. This works best for traps near where the phone regularly is.

This is an unofficial community app and is not affiliated with Goodnature.
