require('dotenv').config({ quiet: true });
const { setWorldConstructor, World } = require('@cucumber/cucumber');
const { request } = require('playwright');

class PaystackWorld extends World {
  constructor(options) {
    super(options);
    this.responses = [];
  }

  async init() {
    const key = process.env.PAYSTACK_SECRET_KEY;
    // Refuse anything but a test key, so this suite can never move real money.
    if (!/^(sk|rk)_test_/.test(key ?? '') || key.endsWith('replace_me')) {
      throw new Error('Set PAYSTACK_SECRET_KEY in .env to a Paystack TEST key (sk_test_ or rk_test_).');
    }
    this.api = await request.newContext({
      baseURL: 'https://api.paystack.co',
      extraHTTPHeaders: { Authorization: `Bearer ${key}` },
    });
  }

  async send(method, path, data) {
    const res = await this.api.fetch(path, { method, data });
    const text = await res.text();
    let body;
    try {
      body = JSON.parse(text);
    } catch {
      throw new Error(`HTTP ${res.status()} from ${path} was not JSON: ${text.slice(0, 200)}`);
    }
    return { status: res.status(), body };
  }

  async dispose() {
    await this.api?.dispose();
  }
}

setWorldConstructor(PaystackWorld);
