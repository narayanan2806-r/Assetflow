const fetch = require('node-fetch');
const pool = require('../config/db');
require('dotenv').config();

// Build a compact snapshot of live data so the AI's answers are grounded
// in the actual database instead of hallucinating.
async function buildContext() {
  const [assets] = await pool.query(
    'SELECT asset_tag, name, category, status, location FROM assets LIMIT 50'
  );
  const [allocations] = await pool.query(
    `SELECT a.asset_tag, e.name AS employee, al.allocated_date
     FROM allocations al JOIN assets a ON a.id = al.asset_id
     JOIN employees e ON e.id = al.employee_id
     WHERE al.status = 'active' LIMIT 50`
  );
  const [bookings] = await pool.query(
    `SELECT a.asset_tag, e.name AS employee, b.start_time, b.end_time
     FROM bookings b JOIN assets a ON a.id = b.asset_id
     JOIN employees e ON e.id = b.employee_id
     WHERE b.status = 'confirmed' AND b.end_time >= NOW() LIMIT 50`
  );
  return { assets, allocations, bookings };
}

// Simple rule-based fallback so the demo works with zero API keys / no internet.
function mockAnswer(message, context) {
  const q = message.toLowerCase();

  if (q.includes('available')) {
    const available = context.assets.filter((a) => a.status === 'available');
    if (!available.length) return 'No assets are currently available — everything is allocated, booked, or in maintenance.';
    return `Available assets (${available.length}): ${available.map((a) => `${a.name} (${a.asset_tag})`).join(', ')}.`;
  }

  if (q.includes('allocat')) {
    if (!context.allocations.length) return 'No assets are currently allocated to anyone.';
    return `Active allocations: ${context.allocations
      .map((a) => `${a.asset_tag} → ${a.employee}`)
      .join(', ')}.`;
  }

  if (q.includes('book')) {
    if (!context.bookings.length) return 'There are no upcoming bookings right now.';
    return `Upcoming bookings: ${context.bookings
      .map((b) => `${b.asset_tag} by ${b.employee} (${b.start_time} → ${b.end_time})`)
      .join('; ')}.`;
  }

  if (q.includes('how many') && q.includes('asset')) {
    return `There are ${context.assets.length} assets in the system.`;
  }

  return (
    `I can help with asset status, allocations, and bookings. Try asking things like ` +
    `"which assets are available?", "what's allocated right now?", or "any bookings today?". ` +
    `(Running in offline mock mode — set AI_PROVIDER=openai or gemini in .env for a full conversational AI.)`
  );
}

async function callOpenAI(message, context) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            'You are AssetFlow Assistant, a helpful chatbot for an internal asset management system. ' +
            'Answer using ONLY the JSON data provided about assets, allocations, and bookings. ' +
            'Be concise. Data: ' + JSON.stringify(context),
        },
        { role: 'user', content: message },
      ],
      max_tokens: 300,
    }),
  });
  const data = await response.json();
  return data.choices?.[0]?.message?.content || 'Sorry, I could not generate a response.';
}

async function callGemini(message, context) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text:
                'You are AssetFlow Assistant. Answer using ONLY this data: ' +
                JSON.stringify(context) +
                `\n\nUser question: ${message}`,
            },
          ],
        },
      ],
    }),
  });
  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I could not generate a response.';
}

exports.chat = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ message: 'message is required' });

    const context = await buildContext();
    const provider = (process.env.AI_PROVIDER || 'mock').toLowerCase();

    let reply;
    try {
      if (provider === 'openai' && process.env.OPENAI_API_KEY) {
        reply = await callOpenAI(message, context);
      } else if (provider === 'gemini' && process.env.GEMINI_API_KEY) {
        reply = await callGemini(message, context);
      } else {
        reply = mockAnswer(message, context);
      }
    } catch (providerErr) {
      // Never let an AI provider outage break the demo — fall back to mock.
      reply = mockAnswer(message, context);
    }

    res.json({ reply, provider: provider === 'mock' ? 'mock' : provider });
  } catch (err) {
    res.status(500).json({ message: 'Chatbot request failed', error: err.message });
  }
};
