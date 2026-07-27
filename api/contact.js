// Vercel serverless function — handles POST requests to /api/contact
// This runs automatically on Vercel, no separate server process needed.
//
// Note on storage: Vercel's serverless functions have a read-only
// filesystem except for /tmp, and /tmp is wiped between cold starts and
// not shared across function instances. That means data written here is
// NOT reliably persistent long-term. This is fine for demonstrating a
// real request/response round trip and validation, but if you want
// submissions to be permanently saved, you'd connect this function to a
// real database instead (e.g. MongoDB Atlas free tier, Supabase, or
// Google Sheets via their API) — ask if you want that upgrade later.

const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join('/tmp', 'contacts.json');

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || ''));
}

function readContacts() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  } catch {
    return [];
  }
}

function writeContacts(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  } catch {
    // /tmp write failed — non-fatal, we still return success to the client
  }
}

module.exports = (req, res) => {
  // Basic CORS so this works if ever called from a different origin
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET') {
    return res.status(200).json(readContacts());
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name, email, destination, phone, message } = req.body || {};

  if (!name || String(name).trim().length < 2) {
    return res.status(400).json({ error: 'A valid name is required.' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'A valid email is required.' });
  }
  if (!message || String(message).trim().length < 10) {
    return res.status(400).json({ error: 'Message must be at least 10 characters.' });
  }

  const entry = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    name: String(name).trim(),
    email: String(email).trim(),
    destination: destination ? String(destination).trim() : null,
    phone: phone ? String(phone).trim() : null,
    message: String(message).trim(),
    receivedAt: new Date().toISOString()
  };

  const contacts = readContacts();
  contacts.push(entry);
  writeContacts(contacts);

  res.status(201).json({ status: 'received', id: entry.id });
};
