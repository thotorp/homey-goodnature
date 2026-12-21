'use strict';

const Homey = require('homey');

class GoodnatureApp extends Homey.App {

  async onInit() {
    this.log('Goodnature app has been initialized');
  }

}

module.exports = GoodnatureApp;
