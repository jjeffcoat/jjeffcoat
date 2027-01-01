import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

function progress(now) {
  // Count calendar days including today, without DST affecting the math.
  const [month, date, year] = now.toLocaleDateString('en-US', {
    timeZone: 'America/New_York'
  }).split('/').map(Number);
  const start = Date.UTC(year, 0, 1);
  const day = 1 + (Date.UTC(year, month - 1, date) - start) / 86400000;
  const total = (Date.UTC(year + 1, 0, 1) - start) / 86400000;
  return {year, day, total};
}

for (const [instant, year, day, total] of [
  ['2027-01-01T04:59:59Z', 2026, 365, 365],
  ['2027-01-01T05:00:00Z', 2027, 1, 365],
  ['2028-02-29T12:00:00Z', 2028, 60, 366],
  ['2028-07-01T04:00:00Z', 2028, 183, 366],
  ['2028-12-31T12:00:00Z', 2028, 366, 366]
]) assert.deepEqual(progress(new Date(instant)), {year, day, total});

const {year, day, total} = progress(new Date());
const percent = (100 * day / total).toFixed(2);
const width = (700 * day / total).toFixed(2);
writeFileSync('assets/year.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="108" viewBox="0 0 760 108" role="img" aria-labelledby="title">
  <title id="title">${year} in progress — day ${day} of ${total} — ${percent}%</title>
  <defs>
    <linearGradient id="fill">
      <stop stop-color="#08edff"/><stop offset=".6" stop-color="#488aff"/><stop offset="1" stop-color="#ff21bf"/>
    </linearGradient>
    <pattern id="grid" width="14" height="24" patternUnits="userSpaceOnUse">
      <path d="M12 0h2v24h-2z" fill="#050625"/>
    </pattern>
  </defs>
  <rect width="760" height="108" fill="#050625"/>
  <rect x="5" y="5" width="750" height="98" stroke="#2176f5" stroke-width="2" fill="none"/>
  <g font-family="monospace" font-weight="bold" font-size="22">
    <text x="30" y="41" fill="#08edff">${year} IN PROGRESS</text>
    <text x="380" y="41" text-anchor="middle" fill="white">DAY ${String(day).padStart(3,'0')} / ${total}</text>
    <text x="730" y="41" text-anchor="end" fill="#ff57cf">${percent}%</text>
  </g>
  <g transform="translate(30 57)">
    <rect width="700" height="24" fill="#212952"/>
    <rect width="${width}" height="24" fill="url(#fill)"/>
    <rect width="700" height="24" fill="url(#grid)"/>
  </g>
</svg>
`);
