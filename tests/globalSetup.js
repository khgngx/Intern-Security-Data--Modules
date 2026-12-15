// Starts a throwaway single-node replica set (transactions need one) using the locally installed mongod.
const { spawn } = require('child_process');
const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');
const { MongoClient } = require('mongoose').mongo;

const freePort = () =>
  new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
    srv.on('error', reject);
  });

module.exports = async () => {
  const dbPath = fs.mkdtempSync(path.join(os.tmpdir(), 'dmm-mongo-'));
  const port = await freePort();
  const proc = spawn(
    'mongod',
    ['--dbpath', dbPath, '--port', String(port), '--bind_ip', '127.0.0.1', '--replSet', 'rs0'],
    { stdio: 'ignore' }
  );

  const uri = `mongodb://127.0.0.1:${port}/?directConnection=true`;
  const deadline = Date.now() + 20000;
  let client;
  try {
    for (;;) {
      try {
        client = await MongoClient.connect(uri, { serverSelectionTimeoutMS: 1000 });
        break;
      } catch (err) {
        if (Date.now() > deadline) throw new Error(`mongod did not start: ${err.message}`);
        await new Promise((r) => setTimeout(r, 200));
      }
    }
    await client.db('admin').command({
      replSetInitiate: { _id: 'rs0', members: [{ _id: 0, host: `127.0.0.1:${port}` }] },
    });
    while (!(await client.db('admin').command({ hello: 1 })).isWritablePrimary) {
      if (Date.now() > deadline) throw new Error('replica set primary not elected');
      await new Promise((r) => setTimeout(r, 200));
    }
  } catch (err) {
    proc.kill('SIGTERM');
    fs.rmSync(dbPath, { recursive: true, force: true });
    throw err;
  } finally {
    if (client) await client.close().catch(() => {});
  }

  process.env.TEST_MONGODB_URI = `mongodb://127.0.0.1:${port}/test?directConnection=true`;
  globalThis.__MONGOD__ = { proc, dbPath };
};
