'use strict';

const Homey = require('homey');

class GoodnatureApp extends Homey.App {

  async onInit() {
    // Default cloud update interval (minutes), configurable on the app settings page.
    if (this.homey.settings.get('poll_interval') === null || this.homey.settings.get('poll_interval') === undefined) {
      this.homey.settings.set('poll_interval', 60);
    }
    this.log('Goodnature app has been initialized');
  }

}

module.exports = GoodnatureApp;
