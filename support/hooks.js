const { Before, After, setDefaultTimeout } = require('@cucumber/cucumber');

setDefaultTimeout(30_000); // live network calls

Before(async function () {
  await this.init();
});

After(async function () {
  await this.dispose();
});
