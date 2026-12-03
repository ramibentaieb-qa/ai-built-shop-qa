const { neon } = require('@neondatabase/serverless');

let sql;

// Use it like this: await query`SELECT ...`
// The connection is created on the first query, not when the file is loaded.
function query(strings, ...values) {
  if (!sql) {
    const url = process.env.TEST_DATABASE_URL;
    if (!url) {
      throw new Error('TEST_DATABASE_URL is missing. Add it to .env.local.');
    }
    sql = neon(url);
  }
  return sql(strings, ...values);
}

module.exports = { query };