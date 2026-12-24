// app.json holds the settings. The web version lives under /app on the site, which only its export needs to know.
module.exports = ({ config }) => (process.env.WEB_BASE ? { ...config, experiments: { ...config.experiments, baseUrl: process.env.WEB_BASE } } : config);
