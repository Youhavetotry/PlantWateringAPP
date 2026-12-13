// app.json 不放金鑰，改由 .env（不進 git）提供
module.exports = ({ config }) => ({
  ...config,
  extra: {
    ...config.extra,
    firebase: {
      ...config.extra.firebase,
      apiKey: process.env.FIREBASE_API_KEY,
    },
  },
});
