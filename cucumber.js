module.exports = {
  default: {
    require: ['support/**/*.js', 'features/step_definitions/**/*.js'],
    format: ['progress', 'summary', 'html:reports/report.html'],
  },
};
