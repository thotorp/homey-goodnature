/* Build-time: rewrite the flow block (en+no; translate-app.js fills the rest),
 * add the stale_hours setting, and bump the version. Idempotent. */
const fs = require('fs');
const path = require('path');
const p = path.join(__dirname, '..', 'app.json');
const a = JSON.parse(fs.readFileSync(p, 'utf8'));

const dev = () => ({ name: 'device', type: 'device', filter: 'driver_id=trap' });
const num = (min, max) => ({ name: 'value', type: 'number', min, max, step: 1 });

a.version = '1.0.3';

a.flow = {
  triggers: [
    {
      id: 'kill_recorded',
      title: { en: 'A rodent was caught', no: 'En gnager ble fanget' },
      hint: { en: 'Triggers when the kill count increases.', no: 'Utløses når antall drepte øker.' },
      args: [dev()],
      tokens: [{ name: 'kills', type: 'number', title: { en: 'Total kills', no: 'Totalt drepte' } }],
    },
    { id: 'co2_low', title: { en: 'CO₂ is running low', no: 'CO₂ er snart tom' }, args: [dev()] },
    { id: 'lure_low', title: { en: 'Lure is running low', no: 'Åte er snart tom' }, args: [dev()] },
    { id: 'gas_changed', title: { en: 'CO₂ canister was changed', no: 'CO₂-patron ble byttet' }, args: [dev()] },
    { id: 'lure_changed', title: { en: 'Lure was changed', no: 'Åte ble byttet' }, args: [dev()] },
    {
      id: 'stopped_reporting',
      title: { en: 'Trap stopped reporting', no: 'Fella sluttet å rapportere' },
      hint: { en: 'Triggers when the trap has not synced for a while.', no: 'Utløses når fella ikke har synket på en stund.' },
      args: [dev()],
    },
    { id: 'resumed_reporting', title: { en: 'Trap started reporting again', no: 'Fella begynte å rapportere igjen' }, args: [dev()] },
  ],
  conditions: [
    {
      id: 'co2_below',
      title: { en: 'CO₂ left !{{is|is not}} below', no: 'CO₂ igjen !{{er|er ikke}} under' },
      titleFormatted: { en: 'CO₂ left !{{is|is not}} below [[value]]', no: 'CO₂ igjen !{{er|er ikke}} under [[value]]' },
      args: [dev(), num(0, 200)],
    },
    {
      id: 'lure_days_below',
      title: { en: 'Lure days left !{{is|is not}} below', no: 'Åte-dager igjen !{{er|er ikke}} under' },
      titleFormatted: { en: 'Lure days left !{{is|is not}} below [[value]]', no: 'Åte-dager igjen !{{er|er ikke}} under [[value]]' },
      args: [dev(), num(0, 365)],
    },
    {
      id: 'kills_above',
      title: { en: 'Total kills !{{is|is not}} above', no: 'Totalt drepte !{{er|er ikke}} over' },
      titleFormatted: { en: 'Total kills !{{is|is not}} above [[value]]', no: 'Totalt drepte !{{er|er ikke}} over [[value]]' },
      args: [dev(), num(0, 10000)],
    },
    {
      id: 'is_active',
      title: { en: 'Trap !{{is|is not}} reporting', no: 'Fella !{{rapporterer|rapporterer ikke}}' },
      titleFormatted: { en: 'Trap !{{is|is not}} reporting', no: 'Fella !{{rapporterer|rapporterer ikke}}' },
      args: [dev()],
    },
  ],
  actions: [
    {
      id: 'refresh',
      title: { en: 'Refresh now', no: 'Oppdater nå' },
      hint: { en: 'Fetches the latest data from Goodnature immediately.', no: 'Henter de nyeste dataene fra Goodnature umiddelbart.' },
      args: [dev()],
    },
  ],
};

// Add the "not reporting after" threshold to the Polling settings group.
const drv = a.drivers[0];
const polling = drv.settings.find((g) => g.type === 'group' && g.label && g.label.en === 'Polling');
if (polling && !polling.children.some((c) => c.id === 'stale_hours')) {
  polling.children.push({
    id: 'stale_hours',
    type: 'number',
    label: { en: 'Consider "not reporting" after (hours)', no: 'Regn som «rapporterer ikke» etter (timer)' },
    value: 48,
    min: 1,
    max: 720,
  });
}

fs.writeFileSync(p, JSON.stringify(a, null, 2) + '\n');
console.log('app.json patched: flow rewritten, stale_hours added, version', a.version);
