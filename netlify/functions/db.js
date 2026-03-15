const { neon } = require('@neondatabase/serverless');

const sql = neon(process.env.DATABASE_URL);

exports.handler = async (event) => {
  // Allow CORS
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json',
  };

  // Preflight
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  try {
    const { query, params = [] } = JSON.parse(event.body);

    if (!query) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'No query provided' }) };
    }

    // Use tagged template for parameterized queries
    let rows;
    if (params.length === 0) {
      rows = await sql.query(query);
    } else {
      rows = await sql.query(query, params);
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ rows: rows.rows || rows }),
    };
  } catch (err) {
    console.error('DB error:', err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message }),
    };
  }
};
