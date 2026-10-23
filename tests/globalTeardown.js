const fs = require('fs');

module.exports = async () => {
  const { proc, dbPath } = globalThis.__MONGOD__ || {};
  if (proc) {
    await new Promise((resolve) => {
      proc.once('exit', resolve);
      proc.kill('SIGTERM');
    });
  }
  if (dbPath) fs.rmSync(dbPath, { recursive: true, force: true });
};
