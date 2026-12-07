const ALLOWED_EVENTS = new Set([
  'download_setup',
  'download_portable',
  'whatsapp_handoff',
  'copy_link',
  'simulator_used',
  'showcase_tab',
]);

function cleanText(val, maxLen, fallback) {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim().replace(/[\r\n\t]+/g, ' ');
  return trimmed ? trimmed.slice(0, maxLen) : fallback;
}

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch (_err) {
      return res.status(400).json({ ok: false, error: 'Invalid JSON' });
    }
  }
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ ok: false, error: 'Empty payload' });
  }

  const event = cleanText(body.event, 40, '');
  if (!ALLOWED_EVENTS.has(event)) {
    return res.status(400).json({ ok: false, error: 'Unsupported event' });
  }

  const record = {
    event,
    source: cleanText(body.source, 64, 'direct').toLowerCase(),
    device: body.device === 'mobile' ? 'mobile' : 'desktop',
    meta: body.meta ? cleanText(String(body.meta), 80, '') : null,
    version: body.version ? cleanText(String(body.version), 16, '') : null,
  };

  const supabaseUrl = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const supabaseKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    ''
  ).trim();

  if (!supabaseUrl || !supabaseKey) {
    return res.status(202).json({ ok: true, stored: false, reason: 'not_configured' });
  }

  try {
    const resp = await fetch(`${supabaseUrl}/rest/v1/landing_events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(record),
    });

    if (!resp.ok) {
      return res.status(202).json({ ok: true, stored: false, status: resp.status });
    }
    return res.status(200).json({ ok: true, stored: true });
  } catch (_err) {
    return res.status(202).json({ ok: true, stored: false });
  }
};
