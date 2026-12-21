'use strict';

// Minimal client for the (unofficial) Goodnature cloud API, reverse-engineered
// from the Android app v3.6.1. Two calls carry this app:
//   POST /login  -> { sessionToken, user }
//   GET  /data   -> { user, detectorCards, personalTraps[], projects[] }
//
// Auth is a custom header: X-Chirp-Token. There is no refresh token, so the
// session token is long-lived; on a 401 we simply log in again with the stored
// credentials. Built on Node's https module so there are no runtime
// dependencies and it works on every Homey Pro Node version.

const https = require('https');

const HOST = 'api2.goodnature.co.nz';
const APP_VERSION = '3.6.1';

function request(method, path, { token = null, body = null, timeoutMs = 20000 } = {}) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;

    const headers = { Accept: 'application/json' };
    if (payload) {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(payload);
    }
    // The app's interceptor adds these only once a token exists, so login
    // itself is sent without them.
    if (token) {
      headers['X-Chirp-Token'] = token;
      headers['X-Chirp-Version'] = APP_VERSION;
      headers['X-OS-Name'] = 'Android';
      headers['X-OS-Version'] = '13';
      headers['X-Device-Model'] = 'Homey';
    }

    const req = https.request({ host: HOST, path, method, headers, timeout: timeoutMs }, (res) => {
      let buf = '';
      res.setEncoding('utf8');
      res.on('data', (c) => { buf += c; });
      res.on('end', () => {
        const status = res.statusCode;
        if (status < 200 || status >= 300) {
          const err = new Error(`Goodnature ${method} ${path} failed (HTTP ${status})`);
          err.statusCode = status;
          return reject(err);
        }
        if (!buf) return resolve({});
        try {
          resolve(JSON.parse(buf));
        } catch (e) {
          reject(new Error('Goodnature returned an unreadable response'));
        }
      });
    });

    req.on('error', reject);
    req.on('timeout', () => req.destroy(new Error('Goodnature request timed out')));
    if (payload) req.write(payload);
    req.end();
  });
}

class GoodnatureApi {

  constructor({ token = null } = {}) {
    this.token = token;
  }

  // Returns { sessionToken, user }. countryCode/locale are required by the API
  // but do not affect authentication.
  async login(email, password, { countryCode = 'NO', locale = 'en' } = {}) {
    const res = await request('POST', '/login', {
      body: {
        email, password, countryCode, locale,
      },
    });
    if (!res || !res.sessionToken) {
      throw new Error('Login succeeded but no session token was returned');
    }
    this.token = res.sessionToken;
    return res;
  }

  // The whole account in one call: user, detectorCards, personalTraps, projects.
  async getData() {
    if (!this.token) throw new Error('Not signed in to Goodnature');
    return request('GET', '/data', { token: this.token });
  }

}

module.exports = { GoodnatureApi, HOST };
