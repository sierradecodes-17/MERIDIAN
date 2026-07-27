// Vercel serverless function — handles POST requests to /api/newsletter
// Same storage caveat as api/contact.js: /tmp is not permanent long-term.

const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join('/tmp', 'subscribers.json');

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || ''));
}

function readSubs() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  } catch {
    return [];
  }
}

function writeSubs(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  } catch {
    // non-fatal
  }
}

module.exports = (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { email } = req.body || {};
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'A valid email is required.' });
  }

  const subs = readSubs();
  if (!subs.includes(email)) {
    subs.push(email);
    writeSubs(subs);
  }

  res.status(201).json({ status: 'subscribed' });
};
