'use strict';

const Homey = require('homey');
const { GoodnatureApi } = require('../../lib/goodnature-api');
const { analyzeTrap, collectTraps } = require('../../lib/compute');

class TrapDevice extends Homey.Device {

  async onInit() {
    this._id = String(this.getData().id);
    this._api = new GoodnatureApi({ token: this.getStoreValue('token') });

    // Give devices paired before a capability was added the new capability.
    for (const cap of ['measure_temperature', 'last_synced']) {
      if (!this.hasCapability(cap)) {
        await this.addCapability(cap).catch((e) => this.error(`addCapability ${cap}`, e));
      }
    }

    await this._poll().catch((e) => this.error('Initial poll failed', e));
    this._schedule();

    // Reschedule when the app-level cloud update interval changes.
    this._onAppSettings = (key) => { if (key === 'poll_interval') this._schedule(); };
    this.homey.settings.on('set', this._onAppSettings);

    this.log(`${this.getName()} ready`);
  }

  _schedule() {
    if (this._timer) this.homey.clearInterval(this._timer);
    const minutes = Math.min(1440, Math.max(15, Number(this.homey.settings.get('poll_interval')) || 60));
    this._timer = this.homey.setInterval(() => this._poll().catch((e) => this.error('Poll failed', e)), minutes * 60 * 1000);
  }

  // Re-login with stored credentials when the session token is rejected.
  async _reauth() {
    const email = this.getStoreValue('email');
    const password = this.getStoreValue('password');
    if (!email || !password) throw new Error('No stored credentials to re-authenticate');
    await this._api.login(email, password);
    await this.setStoreValue('token', this._api.token);
  }

  async _fetchTrap() {
    // No session token yet (e.g. first run after an update) — sign in first.
    if (!this._api.token) await this._reauth();
    let data;
    try {
      data = await this._api.getData();
    } catch (e) {
      if (e && e.statusCode === 401) {
        await this._reauth();
        data = await this._api.getData();
      } else {
        throw e;
      }
    }
    return collectTraps(data).find((t) => String(t.id) === this._id) || null;
  }

  // Public so the "Refresh now" Flow action can force an update.
  async refresh() {
    return this._poll();
  }

  async _poll() {
    const trap = await this._fetchTrap();
    if (!trap) {
      await this.setUnavailable(this.homey.__('error.gone'));
      return;
    }
    await this.setAvailable();

    const co2Capacity = Number(this.getSetting('co2_capacity')) || 24;
    const lureDays = Number(this.getSetting('lure_days')) || 180;
    const staleHours = Number(this.getSetting('stale_hours')) || 48;
    const a = analyzeTrap(trap, { co2Capacity, lureDays, staleHours });

    const prevKills = this.getCapabilityValue('kills');
    const prevCo2Low = this.getCapabilityValue('alarm_co2_low');
    const prevLureLow = this.getCapabilityValue('alarm_lure_low');
    const prevActive = this.getCapabilityValue('trap_active');

    await this._set('kills', a.kills);
    await this._set('co2_strikes_left', a.co2Left);
    await this._set('lure_days_left', a.lureDaysLeft);
    await this._set('lure_level', a.lurePct);
    await this._set('trap_active', a.active);
    await this._set('measure_temperature', a.lastTemp);

    const co2Warn = Number(this.getSetting('co2_warn')) || 0;
    const lureWarnDays = Number(this.getSetting('lure_warn_days')) || 0;
    const co2LowNow = a.co2Left <= co2Warn;
    const lureLowNow = a.lureDaysLeft !== null && a.lureDaysLeft <= lureWarnDays;
    await this._set('alarm_co2_low', co2LowNow);
    await this._set('alarm_lure_low', lureLowNow);

    const tz = this.homey.clock.getTimezone();
    const syncedText = a.lastSynced ? new Date(a.lastSynced).toLocaleString('nb-NO', { timeZone: tz }) : '';
    await this._set('last_synced', syncedText);
    await this.setSettings({
      serial: String(trap.serial || ''),
      model: String(trap.type || ''),
      firmware: String(trap.firmwareVersion || ''),
    }).catch(() => {});

    this._fireTriggers(a, {
      prevKills, prevCo2Low, prevLureLow, prevActive,
    });
  }

  // All triggers fire on a real transition only. `null`/`undefined` previous
  // values mean "no baseline yet" (first poll or first time the trap had the
  // event), so they never fire — only a known previous state does.
  async _fireTriggers(a, prev) {
    if (typeof prev.prevKills === 'number' && a.kills > prev.prevKills) {
      // Only include the temperature token when we actually have a reading.
      // Passing null for a declared number token can make Homey reject the
      // trigger, which would silently drop the whole "caught" flow on firmware
      // that does not record a per-strike temperature.
      const tokens = { kills: a.kills };
      if (typeof a.lastTemp === 'number') tokens.temperature = a.lastTemp;
      this.driver.killTrigger.trigger(this, tokens).catch((e) => this.error('kill trigger', e));
    }

    const co2LowNow = this.getCapabilityValue('alarm_co2_low') === true;
    const lureLowNow = this.getCapabilityValue('alarm_lure_low') === true;
    if (co2LowNow && prev.prevCo2Low === false) {
      this.driver.co2LowTrigger.trigger(this).catch((e) => this.error('co2 trigger', e));
    }
    if (lureLowNow && prev.prevLureLow === false) {
      this.driver.lureLowTrigger.trigger(this).catch((e) => this.error('lure trigger', e));
    }

    // CO2 canister / lure change events: fire when a newer event appears, using
    // a persisted baseline so a restart does not re-fire old events.
    if (a.lastGas !== null) {
      const prevGasAt = this.getStoreValue('lastGasAt');
      if (typeof prevGasAt === 'number' && a.lastGas > prevGasAt) {
        this.driver.gasChangedTrigger.trigger(this).catch((e) => this.error('gas trigger', e));
      }
      if (prevGasAt !== a.lastGas) await this.setStoreValue('lastGasAt', a.lastGas);
    }
    if (a.lastLure !== null) {
      const prevLureAt = this.getStoreValue('lastLureAt');
      if (typeof prevLureAt === 'number' && a.lastLure > prevLureAt) {
        this.driver.lureChangedTrigger.trigger(this).catch((e) => this.error('lure-change trigger', e));
      }
      if (prevLureAt !== a.lastLure) await this.setStoreValue('lastLureAt', a.lastLure);
    }

    // Started / stopped reporting.
    if (typeof prev.prevActive === 'boolean') {
      if (a.active && prev.prevActive === false) {
        this.driver.resumedTrigger.trigger(this).catch((e) => this.error('resumed trigger', e));
      }
      if (!a.active && prev.prevActive === true) {
        this.driver.stoppedTrigger.trigger(this).catch((e) => this.error('stopped trigger', e));
      }
    }
  }

  async _set(capability, value) {
    if (value === null || value === undefined) return;
    if (!this.hasCapability(capability)) return;
    if (this.getCapabilityValue(capability) === value) return;
    await this.setCapabilityValue(capability, value).catch((e) => this.error(`Could not set ${capability}`, e));
  }

  async onSettings() {
    // Recompute with the new settings shortly after they are saved.
    this.homey.setTimeout(() => this._poll().catch((e) => this.error('Poll after settings failed', e)), 1500);
  }

  // Called by the driver's repair flow to store fresh credentials and token.
  async setCredentials({ email, password, token }) {
    await this.setStoreValue('email', email);
    await this.setStoreValue('password', password);
    await this.setStoreValue('token', token);
    this._api = new GoodnatureApi({ token });
    await this.setAvailable().catch(() => {});
    await this._poll().catch((e) => this.error('Poll after repair failed', e));
  }

  async onUninit() {
    if (this._timer) this.homey.clearInterval(this._timer);
    if (this._onAppSettings) this.homey.settings.removeListener('set', this._onAppSettings);
  }

}

module.exports = TrapDevice;
