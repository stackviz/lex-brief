// Vercel serverless function — Kenya Law proxy
const https = require('https');
const http  = require('http');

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
    excerpt:  'On the scope of the DPP\'s discretion to discontinue criminal proceedings under Article 157(6), the court found that such discretion is not absolute and is subject to constitutional review where exercised in bad faith.',
    url:      'https://kenyalaw.org/caselaw/cases/',
  },
  {
    title:    'Kenya Bankers Association v. Cabinet Secretary, National Treasury',
    court:    'Court of Appeal · Civil Division',
    citation: 'Civil Appeal No. 47 of 2024',
    date:     '14 Feb 2026',
    excerpt:  'The Court of Appeal affirmed that interest rate capping provisions in the Banking (Amendment) Act 2016 were unconstitutional to the extent they interfered with contractual freedom without a proportionate regulatory objective.',
    url:      'https://kenyalaw.org/caselaw/cases/',
  },
  {
    title:    'Mwangi & 14 Others v. National Land Commission',
    court:    'Environment & Land Court · Nairobi',
    citation: 'ELC Petition No. 3 of 2025',
    date:     '11 Feb 2026',
    excerpt:  'The court granted a conservatory order restraining compulsory acquisition of ancestral land in Kiambu County, finding the Commission had failed to comply with fair hearing requirements under the Land Act 2012.',
    url:      'https://kenyalaw.org/caselaw/cases/',
  },
  {
    title:    'In the Matter of the Estate of Wanjiku (Succession Cause)',
    court:    'High Court · Family Division',
    citation: 'Succession Cause No. 221 of 2023',
    date:     '7 Feb 2026',
    excerpt:  'The court held that a female child has an equal right to inherit parental property under the Law of Succession Act notwithstanding customary norms to the contrary, affirming constitutional equality provisions.',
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

function fetchURL(reqUrl, timeoutMs) {
  return new Promise((resolve, reject) => {
    const lib = reqUrl.startsWith('https') ? https : http;
    let done = false;

    const req = lib.get(reqUrl, {
      headers: { 'User-Agent': 'LexBrief/1.0', 'Accept': 'application/json, */*' }
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        if (!done) { done = true; fetchURL(res.headers.location, timeoutMs).then(resolve).catch(reject); }
        return;
      }
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => { if (!done) { done = true; resolve({ status: res.statusCode, body: data }); } });
    });

    req.setTimeout(timeoutMs, () => { if (!done) { done = true; req.destroy(); reject(new Error('timeout')); } });
    req.on('error', e => { if (!done) { done = true; reject(e); } });
  });
}

function parseKenyaLawJSON(raw) {
  const data = JSON.parse(raw);
  const items = data.objects || data.results || (Array.isArray(data) ? data : null);
  if (!items || !items.length) return null;
  return items.slice(0, 6).map(c => ({
    title:    c.title || c.case_title || c.name || 'Untitled',
    court:    c.court || c.court_name || '',
    citation: c.citation || c.case_number || '',
    date:     c.date_of_judgment || c.date || c.doc_date || '',
    excerpt:  (c.summary || c.headnote || c.description || '').slice(0, 260),
    url:      c.url ? (c.url.startsWith('http') ? c.url : 'https://kenyalaw.org' + c.url) : 'https://kenyalaw.org/caselaw/cases/',
  }));
}

function parseRSS(raw) {
  const items = [];
  const itemRx = /<item>([\s\S]*?)<\/item>/g;
  let m;
  while ((m = itemRx.exec(raw)) !== null && items.length < 6) {
    const block = m[1];
    const get = tag => {
      const r = new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>|<${tag}[^>]*>([^<]*)<\\/${tag}>`);
      const tm = r.exec(block);
      return tm ? (tm[1] || tm[2] || '').trim() : '';
    };
    const title = get('title');
    if (title) items.push({
      title, court: 'Kenya Law', citation: '',
      date: get('pubDate'),
      excerpt: get('description').replace(/<[^>]+>/g, '').slice(0, 260),
      url: get('link') || 'https://kenyalaw.org/caselaw/cases/',
    });
  }
  return items.length ? items : null;
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');

  const query = (req.query && req.query.q) || '';

  const apiURL = query
    ? `https://kenyalaw.org/search/?q=${encodeURIComponent(query)}&doctypes=JUDGMENT&format=json`
    : `https://kenyalaw.org/caselaw/cases/?format=json&limit=6`;

  // Try JSON API
  try {
    const { status, body } = await fetchURL(apiURL, 7000);
    if (status === 200) {
      const cases = parseKenyaLawJSON(body);
      if (cases) return res.json({ cases, source: 'live' });
    }
  } catch (_) {}

  // Try RSS
  try {
    const { status, body } = await fetchURL('https://kenyalaw.org/caselaw/cases/?format=rss', 7000);
    if (status === 200) {
      const cases = parseRSS(body);
      if (cases) return res.json({ cases, source: 'live-rss' });
    }
  } catch (_) {}

  // Fallback
  return res.json({ cases: FALLBACK_CASES, source: 'sample' });
};
