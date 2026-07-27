/**
 * MERIDIAN Travel — minimal backend
 * -----------------------------------------------------------------
 * Handles the contact form and newsletter signups from the front end.
 * The front-end works fine on its own (it falls back to a simulated
 * success message), but running this gives you a real full-stack
 * setup: requests are received here and appended to a local JSON file
 * so you can see them land somewhere real.
 *
 * Run:
 *   cd server
 *   npm install
 *   npm start
 *   -> Server listens on http://localhost:4000
 *
 * Then open index.html (e.g. with the VS Code "Live Server" extension)
 * and submit the contact form — check server/data/contacts.json.
 */

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;
const DATA_DIR = path.join(__dirname, 'data');
const CONTACTS_FILE = path.join(DATA_DIR, 'contacts.json');
const SUBSCRIBERS_FILE = path.join(DATA_DIR, 'subscribers.json');

app.use(cors());
app.use(express.json());

function ensureDataFiles() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
  if (!fs.existsSync(CONTACTS_FILE)) fs.writeFileSync(CONTACTS_FILE, '[]');
  if (!fs.existsSync(SUBSCRIBERS_FILE)) fs.writeFileSync(SUBSCRIBERS_FILE, '[]');
}
ensureDataFiles();

function readJSON(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf-8')); } catch { return []; }
}
function writeJSON(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || ''));
}

/* ---------------------------- Routes ---------------------------- */

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'meridian-travel-api', time: new Date().toISOString() });
});

// Contact form submission
app.post('/api/contact', (req, res) => {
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

  const contacts = readJSON(CONTACTS_FILE);
  contacts.push(entry);
  writeJSON(CONTACTS_FILE, contacts);

  res.status(201).json({ status: 'received', id: entry.id });
});

// List submitted contact requests (simple admin/debug view)
app.get('/api/contact', (req, res) => {
  res.json(readJSON(CONTACTS_FILE));
});

// Newsletter subscription
app.post('/api/newsletter', (req, res) => {
  const { email } = req.body || {};
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'A valid email is required.' });
  }
  const subscribers = readJSON(SUBSCRIBERS_FILE);
  if (!subscribers.includes(email)) {
    subscribers.push(email);
    writeJSON(SUBSCRIBERS_FILE, subscribers);
  }
  res.status(201).json({ status: 'subscribed' });
});

app.listen(PORT, () => {
  console.log(`MERIDIAN Travel API running at http://localhost:${PORT}`);
});
