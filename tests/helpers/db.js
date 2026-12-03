const {neon} = require('@neondatabase/serverless');

const url = process.env.TEST_DATABASE_URL;

if (!url) {
    throw new Error('TEST_DATABASE_URL is missing. Add it to .env.local.');
}

const query = neon(url);

module.exports = {query};