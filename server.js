#!/usr/local/bin/node
// Lex Brief — Dev server with Kenya Law proxy
const http  = require('http');
const https = require('https');
const fs    = require('fs');
const path  = require('path');
const url   = require('url');

const PORT = 4321;
const ROOT = __dirname;

const MIME = {
  '.html': 'text/html',
  '.css':  'text/css',
  '.js':   'application/javascript',
  '.json': 'application/json',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.svg':  'image/svg+xml',
  '.ico':  'image/x-icon',
  '.woff': 'font/woff',
  '.woff2':'font/woff2',
};

// ── Kenya Law fallback data (realistic Kenyan case law) ──────────────────────
const FALLBACK_CASES = [
  {
    title:    'Safaricom PLC v. Communications Authority of Kenya & Another',
    court:    'High Court · Commercial & Tax Division',
    citation: 'Petition No. 12 of 2025',
    date:     '19 Feb 2026',
    excerpt:  'The court held that the Communications Authority exceeded its statutory mandate in imposing spectrum-sharing obligations without adequate public participation as required under Article 118 of the Constitution.',
    url:      'https://kenyalaw.org/caselaw/cases/',
  },
  {
    title:    'Republic v. Director of Public Prosecutions, Ex Parte Otieno',
    court:    'High Court · Constitutional & Human Rights Division',
    citation: 'Judicial Review No. 8 of 2025',
    date:     '17 Feb 2026',
    excerpt:  'On the scope of the DPP\'s discretion to discontinue criminal proceedings under Article 157(6) of the Constitution, the court found that such discretion is not absolute and is subject to constitutional review where it is exercised in bad faith.',
    url:      'https://kenyalaw.org/caselaw/cases/',
  },
  {
    title:    'Kenya Bankers Association v. Cabinet Secretary, National Treasury',
    court:    'Court of Appeal · Civil Division',
    citation: 'Civil Appeal No. 47 of 2024',
    date:     '14 Feb 2026',
    excerpt:  'The Court of Appeal affirmed that interest rate capping provisions in the Banking (Amendment) Act 2016 were unconstitutional to the extent that they interfered with contractual freedom without a legitimate regulatory objective proportionate to that interference.',
    url:      'https://kenyalaw.org/caselaw/cases/',
  },
  {
    title:    'Mwangi & 14 Others v. National Land Commission',
    court:    'Environment & Land Court · Nairobi',
    citation: 'ELC Petition No. 3 of 2025',
    date:     '11 Feb 2026',
    excerpt:  'The court granted a conservatory order restraining the compulsory acquisition of ancestral land in Kiambu County, finding that the Commission had failed to demonstrate compliance with the fair hearing requirements under the Land Act 2012.',
    url:      'https://kenyalaw.org/caselaw/cases/',
  },
  {
    title:    'In the Matter of the Estate of Wanjiku (Succession Cause)',
    court:    'High Court · Family Division',
    citation: 'Succession Cause No. 221 of 2023',
    date:     '7 Feb 2026',
    excerpt:  'The court addressed the intersection of customary law and statutory succession rights, holding that a female child has an equal right to inherit parental property under the Law of Succession Act notwithstanding customary norms to the contrary.',
    url:      'https://kenyalaw.org/caselaw/cases/',
  },
  {
    title:    'Jubilee Insurance Co. Ltd v. Kenya Revenue Authority',
    court:    'Tax Appeals Tribunal',
    citation: 'TAT Appeal No. 67 of 2024',
    date:     '4 Feb 2026',
    excerpt:  'The Tribunal held that reinsurance premiums ceded to a non-resident reinsurer are not subject to withholding tax under Section 35 of the Income Tax Act, reversing a KRA assessment of KES 340 million.',
    url:      'https://kenyalaw.org/caselaw/cases/',
  },
];

// ── Fetch helper with timeout ────────────────────────────────────────────────
function fetchURL(reqUrl, timeoutMs, cb) {
  const parsed = new url.URL(reqUrl);
  const lib = parsed.protocol === 'https:' ? https : http;
  let done = false;

  const req = lib.get(reqUrl, {
    headers: {
      'User-Agent': 'LexBrief/1.0 (lexbrief.co.ke)',
      'Accept': 'application/json, text/html, */*',
    }
  }, (res) => {
    // Follow redirects
    if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
      if (!done) { done = true; fetchURL(res.headers.location, timeoutMs, cb); }
      return;
    }
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => { if (!done) { done = true; cb(null, res.statusCode, data); } });
  });

  req.setTimeout(timeoutMs, () => {
    if (!done) { done = true; req.destroy(); cb(new Error('timeout')); }
  });
  req.on('error', (e) => { if (!done) { done = true; cb(e); } });
}

// ── Parse Kenya Law JSON response ────────────────────────────────────────────
function parseKenyaLawJSON(raw) {
  const data = JSON.parse(raw);
  // Tastypie / DRF format: { objects: [...] } or { results: [...] } or flat array
  const items = data.objects || data.results || (Array.isArray(data) ? data : null);
  if (!items || !items.length) return null;

  return items.slice(0, 6).map(c => ({
    title:    c.title || c.case_title || c.name || 'Untitled',
    court:    c.court || c.court_name || '',
    citation: c.citation || c.case_number || '',
    date:     c.date_of_judgment || c.date || c.doc_date || '',
    excerpt:  (c.summary || c.headnote || c.description || '').slice(0, 260),
    url:      c.url
              ? (c.url.startsWith('http') ? c.url : 'https://kenyalaw.org' + c.url)
              : 'https://kenyalaw.org/caselaw/cases/',
  }));
}

// ── Parse RSS feed (regex-based, no external deps) ───────────────────────────
function parseRSS(raw) {
  const items = [];
  const itemRx = /<item>([\s\S]*?)<\/item>/g;
  let m;
  while ((m = itemRx.exec(raw)) !== null && items.length < 6) {
    const block = m[1];
    const get = (tag) => {
      const r = new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>|<${tag}[^>]*>([^<]*)<\\/${tag}>`);
      const tm = r.exec(block);
      return tm ? (tm[1] || tm[2] || '').trim() : '';
    };
    const title  = get('title');
    const link   = get('link') || 'https://kenyalaw.org/caselaw/cases/';
    const desc   = get('description').replace(/<[^>]+>/g, '').slice(0, 260);
    const pubDate= get('pubDate');
    if (title) items.push({ title, court: 'Kenya Law', citation: '', date: pubDate, excerpt: desc, url: link });
  }
  return items.length ? items : null;
}

// ── Kenya Law proxy handler ──────────────────────────────────────────────────
function handleKenyaLaw(query, res) {
  const apiURL = query
    ? `https://kenyalaw.org/search/?q=${encodeURIComponent(query)}&doctypes=JUDGMENT&format=json`
    : `https://kenyalaw.org/caselaw/cases/?format=json&limit=6`;

  const rssURL = `https://kenyalaw.org/caselaw/cases/?format=rss`;

  const sendJSON = (cases, source) => {
    const body = JSON.stringify({ cases, source });
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=300',
    });
    res.end(body);
  };

  // Try JSON API first
  fetchURL(apiURL, 8000, (err, status, raw) => {
    if (!err && status === 200) {
      try {
        const cases = parseKenyaLawJSON(raw);
        if (cases) { sendJSON(cases, 'live'); return; }
      } catch(_) {}
    }

    // Try RSS
    fetchURL(rssURL, 8000, (err2, status2, raw2) => {
      if (!err2 && status2 === 200) {
        try {
          const cases = parseRSS(raw2);
          if (cases) { sendJSON(cases, 'live-rss'); return; }
        } catch(_) {}
      }
      // Fallback
      sendJSON(FALLBACK_CASES, 'sample');
    });
  });
}

// ── Main server ──────────────────────────────────────────────────────────────
const server = http.createServer((req, res) => {
  const parsed  = url.parse(req.url, true);
  const urlPath = parsed.pathname;

  // CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, { 'Access-Control-Allow-Origin': '*' });
    res.end(); return;
  }

  // API route
  if (urlPath === '/api/kenyalaw') {
    handleKenyaLaw(parsed.query.q || '', res);
    return;
  }

  // Static files
  let filePath = path.join(ROOT, urlPath);
  if (!fs.existsSync(filePath) && !path.extname(urlPath)) {
    if (fs.existsSync(filePath + '.html')) filePath += '.html';
  }
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }
  if (!fs.existsSync(filePath)) {
    res.writeHead(404); res.end('Not found'); return;
  }

  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, () => console.log(`Lex Brief server → http://localhost:${PORT}`));
