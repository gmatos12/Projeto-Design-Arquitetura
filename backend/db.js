const fs = require('node:fs');
const path = require('node:path');

let databasePromise;

const getDatabase = async () => {
  if (!databasePromise) {
    const { PGlite } = await import('@electric-sql/pglite');
    const dataDirectory = process.env.APP_DATA_DIR || path.join(__dirname, 'data');
    fs.mkdirSync(dataDirectory, { recursive: true });
    databasePromise = PGlite.create(path.join(dataDirectory, 'database'));
  }

  return databasePromise;
};

const normalizeResult = (result) => ({
  ...result,
  rowCount: result.affectedRows ?? result.rows?.length ?? 0
});

const query = async (text, params) => {
  const database = await getDatabase();
  return normalizeResult(await database.query(text, params));
};

const transaction = async (callback) => {
  const database = await getDatabase();
  return database.transaction(async (tx) => callback({
    query: async (text, params) => normalizeResult(await tx.query(text, params))
  }));
};

const init = async () => {
  const database = await getDatabase();
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await database.exec(schema);
};

const close = async () => {
  if (databasePromise) {
    const database = await databasePromise;
    await database.close();
    databasePromise = null;
  }
};

module.exports = { query, transaction, init, close };