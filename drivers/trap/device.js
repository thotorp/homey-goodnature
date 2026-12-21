'use strict';

const Homey = require('homey');
const { GoodnatureApi } = require('../../lib/goodnature-api');
const { analyzeTrap, collectTraps } = require('../../lib/compute');

class TrapDevice extends Homey.Device {

  async onInit() {
    this._id = String(this.getData().id);
    this._api = new GoodnatureApi({ token: this.getStoreValue('token') });

    await this._poll().catch((e) => this.error('Initial poll failed', e));
    this._schedule();
    this.log(`${this.getName()} ready`);
  }

  _schedule() {
    if (this._timer) this.homey.clearInterval(this._timer);
    const minutes = Math.max(15, Number(this.getSetting('poll_interval')) || 60);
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

  async _poll() {
    const trap = await this._fetchTrap();
    if (!trap) {
      await this.setUnavailable(this.homey.__('error.gone'));
      return;
    }
    await this.setAvailable();

    const co2Capacity = Number(this.getSetting('co2_capacity')) || 24;
    const lureDays = Number(this.getSetting('lure_days')) || 180;
    const a = analyzeTrap(trap, { co2Capacity, lureDays });

    const prevKills = this.getCapabilityValue('kills');
    const prevCo2Low = this.getCapabilityValue('alarm_co2_low');
    const prevLureLow = this.getCapabilityValue('alarm_lure_low');

    await this._set('kills', a.kills);
    await this._set('co2_strikes_left', a.co2Left);
    await this._set('lure_days_left', a.lureDaysLeft);
    await this._set('lure_level', a.lurePct);
    await this._set('trap_active', a.active);

    const co2Warn = Number(this.getSetting('co2_warn')) || 0;
    const lureWarnDays = Number(this.getSetting('lure_warn_days')) || 0;
    const co2LowNow = a.co2Left <= co2Warn;
    const lureLowNow = a.lureDaysLeft !== null && a.lureDaysLeft <= lureWarnDays;
    await this._set('alarm_co2_low', co2LowNow);
    await this._set('alarm_lure_low', lureLowNow);

    await this.setSettings({
      serial: String(trap.serial || ''),
      model: String(trap.type || ''),
      firmware: String(trap.firmwareVersion || ''),
      last_synced: a.lastSynced ? new Date(a.lastSynced).toLocaleString('nb-NO') : '',
    }).catch(() => {});

    // Fire triggers only on a real transition.
    if (typeof prevKills === 'number' && a.kills > prevKills) {
      this.driver.killTrigger.trigger(this, { kills: a.kills }).catch((e) => this.error('kill trigger', e));
    }
    // `=== false` so the first poll (when the value is still null) only sets a
    // baseline; the trigger fires on a later known false -> true transition.
    if (co2LowNow && prevCo2Low === false) {
      this.driver.co2LowTrigger.trigger(this).catch((e) => this.error('co2 trigger', e));
    }
    if (lureLowNow && prevLureLow === false) {
      this.driver.lureLowTrigger.trigger(this).catch((e) => this.error('lure trigger', e));
    }
  }

  async _set(capability, value) {
    if (value === null || value === undefined) return;
    if (!this.hasCapability(capability)) return;
    if (this.getCapabilityValue(capability) === value) return;
    await this.setCapabilityValue(capability, value).catch((e) => this.error(`Could not set ${capability}`, e));
  }

  async onSettings({ changedKeys }) {
    if (changedKeys.includes('poll_interval')) this._schedule();
    // Recompute with the new settings shortly after they are saved.
    this.homey.setTimeout(() => this._poll().catch((e) => this.error('Poll after settings failed', e)), 1500);
  }

  async onUninit() {
    if (this._timer) this.homey.clearInterval(this._timer);
  }

}

module.exports = TrapDevice;
