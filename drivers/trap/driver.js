'use strict';

const Homey = require('homey');
const { GoodnatureApi } = require('../../lib/goodnature-api');
const { collectTraps } = require('../../lib/compute');

class TrapDriver extends Homey.Driver {

  async onInit() {
    // Device trigger cards (fired from device.js).
    this.killTrigger = this.homey.flow.getDeviceTriggerCard('kill_recorded');
    this.co2LowTrigger = this.homey.flow.getDeviceTriggerCard('co2_low');
    this.lureLowTrigger = this.homey.flow.getDeviceTriggerCard('lure_low');
    this.gasChangedTrigger = this.homey.flow.getDeviceTriggerCard('gas_changed');
    this.lureChangedTrigger = this.homey.flow.getDeviceTriggerCard('lure_changed');
    this.stoppedTrigger = this.homey.flow.getDeviceTriggerCard('stopped_reporting');
    this.resumedTrigger = this.homey.flow.getDeviceTriggerCard('resumed_reporting');

    // Conditions. The !{{is|is not}} token in the title lets Homey invert the
    // boolean automatically, so each listener returns the positive case.
    this.homey.flow.getConditionCard('co2_below')
      .registerRunListener(async (args) => Number(args.device.getCapabilityValue('co2_strikes_left')) < args.value);
    this.homey.flow.getConditionCard('lure_days_below')
      .registerRunListener(async (args) => Number(args.device.getCapabilityValue('lure_days_left')) < args.value);
    this.homey.flow.getConditionCard('kills_above')
      .registerRunListener(async (args) => Number(args.device.getCapabilityValue('kills')) > args.value);
    this.homey.flow.getConditionCard('is_active')
      .registerRunListener(async (args) => args.device.getCapabilityValue('trap_active') === true);

    // Action: force an immediate refresh.
    this.homey.flow.getActionCard('refresh')
      .registerRunListener(async (args) => { await args.device.refresh(); return true; });
  }

  async onPair(session) {
    let api = null;
    let creds = null;

    session.setHandler('login', async ({ username, password }) => {
      api = new GoodnatureApi();
      await api.login(username, password); // throws -> wrong credentials shown to user
      creds = { email: username, password };
      return true;
    });

    session.setHandler('list_devices', async () => {
      if (!api) throw new Error('Not signed in');
      const data = await api.getData();
      const traps = collectTraps(data);
      return traps.map((t) => ({
        name: t.name || `Goodnature ${t.serial || t.id}`,
        data: { id: String(t.id) },
        store: {
          email: creds.email,
          password: creds.password,
          token: api.token,
        },
      }));
    });
  }

  // Repair: re-authenticate an existing device without re-pairing (keeps flows).
  async onRepair(session, device) {
    session.setHandler('login', async ({ username, password }) => {
      const api = new GoodnatureApi();
      await api.login(username, password); // throws on wrong credentials
      await device.setCredentials({ email: username, password, token: api.token });
      return true;
    });
  }

}

module.exports = TrapDriver;
