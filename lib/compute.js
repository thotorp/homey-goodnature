'use strict';

// Turns a raw trap object from GET /data into the numbers the device shows.
//
// The data is event-sourced: each trap carries lists of timestamped events
// (strikes, gasChanges, lureChanges). The app derives "CO2 left" and
// "lure left" from those, exactly as the Goodnature app does:
//   * A24 = up to 24 kills per CO2 canister  -> co2Left = capacity - strikesSinceGas
//   * Automatic Lure Pump lasts ~6 months    -> lure runs from the last lure change
// Both limits are configurable per device (settings), since models differ.

function toTime(value) {
  if (!value) return null;
  const t = Date.parse(value);
  return Number.isFinite(t) ? t : null;
}

// A strike counts as a real kill unless it is flagged as a test fire.
function isRealStrike(s) {
  return s && s.isTest !== true && s.test !== true;
}

function eventTime(e) {
  return e ? toTime(e.at) ?? toTime(e.createdAt) : null;
}

// Most recent timestamp in a list of events, or null.
function latest(events) {
  let max = null;
  for (const e of events || []) {
    const t = eventTime(e);
    if (t !== null && (max === null || t > max)) max = t;
  }
  return max;
}

function analyzeTrap(trap, {
  co2Capacity = 24, lureDays = 180, staleHours = 48, now = Date.now(),
} = {}) {
  const strikes = Array.isArray(trap.strikes) ? trap.strikes : [];
  const realStrikes = strikes.filter(isRealStrike);
  const kills = realStrikes.length;

  const lastStrike = latest(strikes);
  const lastGas = latest(trap.gasChanges);
  const lastLure = latest(trap.lureChanges);

  // Temperature recorded at the most recent real strike. Goodnature stores a
  // temperature per strike (nullable on older firmware), not a live ambient
  // reading, so this only moves when a new catch is logged.
  let lastTemp = null;
  let lastTempAt = null;
  for (const s of realStrikes) {
    const temp = s && s.temperature != null && Number.isFinite(Number(s.temperature))
      ? Number(s.temperature) : null;
    const t = eventTime(s);
    if (temp === null || t === null) continue;
    if (lastTempAt === null || t > lastTempAt) { lastTempAt = t; lastTemp = temp; }
  }

  // Strikes since the last CO2 canister change (all of them if never changed).
  const strikesSinceGas = lastGas === null
    ? kills
    : realStrikes.filter((s) => {
      const t = eventTime(s);
      return t !== null && t >= lastGas;
    }).length;
  const co2Left = Math.max(0, co2Capacity - strikesSinceGas);

  // Lure life runs from the last lure change, or from when the trap was created.
  const lureStart = lastLure !== null ? lastLure : toTime(trap.createdAt);
  let lureDaysLeft = null;
  let lurePct = null;
  if (lureStart !== null && lureDays > 0) {
    const elapsedDays = (now - lureStart) / 86400000;
    lureDaysLeft = Math.max(0, Math.round(lureDays - elapsedDays));
    lurePct = Math.max(0, Math.min(100, Math.round((lureDaysLeft / lureDays) * 100)));
  }

  // "Active" = the trap has synced recently. A trap reports over Bluetooth via
  // the phone app, so a long silence means nobody has been near it (or it is
  // offline). lastSynced older than staleHours -> not reporting.
  const lastSynced = toTime(trap.lastSynced);
  const active = lastSynced !== null && (now - lastSynced) <= staleHours * 3600000;

  return {
    kills,
    lastStrike,
    lastGas,
    lastLure,
    strikesSinceGas,
    co2Left,
    lureDaysLeft,
    lurePct,
    active,
    lastSynced,
    lastTemp,
  };
}

// Flatten personal traps + traps nested in projects -> groups.
function collectTraps(data) {
  const out = [];
  for (const t of (data && data.personalTraps) || []) out.push(t);
  for (const p of (data && data.projects) || []) {
    for (const g of (p && p.groups) || []) {
      for (const t of (g && g.traps) || []) out.push(t);
    }
  }
  return out;
}

module.exports = {
  analyzeTrap, collectTraps, latest, isRealStrike,
};
