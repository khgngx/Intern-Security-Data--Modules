const mongoose = require('mongoose');
const app = require('./app');
const config = require('./config');

const start = async () => {
  config.apiKey(); // fail fast on missing secret before accepting traffic
  await mongoose.connect(config.mongodbUri(), { serverSelectionTimeoutMS: 5000 });
  const server = app.listen(config.port, () => console.log(`Listening on :${config.port}`));

  let shuttingDown = false;
  const shutdown = () => {
    if (shuttingDown) return;
    shuttingDown = true;
    server.close(() => {
      mongoose
        .disconnect()
        .then(() => process.exit(0))
        .catch((err) => {
          console.error('Error during disconnect:', err.message);
          process.exit(1);
        });
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

start().catch((err) => {
  console.error('Failed to start:', err.message);
  process.exit(1);
});
