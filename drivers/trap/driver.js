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

    this.homey.flow.getConditionCard('co2_below')
      .registerRunListener(async (args) => Number(args.device.getCapabilityValue('co2_strikes_left')) < args.value);
    this.homey.flow.getConditionCard('lure_days_below')
      .registerRunListener(async (args) => Number(args.device.getCapabilityValue('lure_days_left')) < args.value);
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

}

module.exports = TrapDriver;
