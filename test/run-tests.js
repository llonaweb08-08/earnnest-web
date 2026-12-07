const assert = require('assert');

// 1. Test Fragment Parsing Logic
function parseHashParams(hashString) {
  const hash = hashString.startsWith('#') ? hashString.substring(1) : hashString;
  const params = {};
  if (!hash) return params;

  const pairs = hash.split('&');
  for (const pair of pairs) {
    if (!pair) continue;
    const eqIndex = pair.indexOf('=');
    if (eqIndex === -1) {
      params[decodeURIComponent(pair.trim())] = '';
    } else {
      const key = decodeURIComponent(pair.slice(0, eqIndex).trim());
      const val = decodeURIComponent(pair.slice(eqIndex + 1).trim());
      params[key] = val;
    }
  }
  return params;
}

console.log('Testing Fragment Parser...');
const p1 = parseHashParams('#session_id=abc123&token=xyz789');
assert.strictEqual(p1.session_id, 'abc123');
assert.strictEqual(p1.token, 'xyz789');

const p2 = parseHashParams('#session_id=my-session-id-456&token=my-secret-token-789');
assert.strictEqual(p2.session_id, 'my-session-id-456');
assert.strictEqual(p2.token, 'my-secret-token-789');

const p3 = parseHashParams('#invalid_params_only=true');
assert.strictEqual(p3.session_id, undefined);
assert.strictEqual(p3.token, undefined);

const p4 = parseHashParams('');
assert.strictEqual(p4.session_id, undefined);
assert.strictEqual(p4.token, undefined);

console.log('Fragment Parser passed!');

// 2. Test Paragraph Splitting Logic
function getParagraphs(bodyText) {
  return (bodyText || '')
    .split(/\r?\n+/)
    .map(p => p.trim())
    .filter(p => p.length > 0);
}

console.log('Testing Paragraph Splitting...');
const sampleBody = "Paragraph 1 line.\n\nParagraph 2 line.\r\n\r\nParagraph 3 line.";
const paragraphs = getParagraphs(sampleBody);
assert.strictEqual(paragraphs.length, 3);
assert.strictEqual(paragraphs[0], 'Paragraph 1 line.');
assert.strictEqual(paragraphs[1], 'Paragraph 2 line.');
assert.strictEqual(paragraphs[2], 'Paragraph 3 line.');
console.log('Paragraph Splitting passed!');

// 3. Test Scroll Threshold logic
console.log('Testing Scroll Thresholds...');
const scrollThresholds = [
  { percent: 25, type: 'SCROLL_25', fired: false },
  { percent: 50, type: 'SCROLL_50', fired: false },
  { percent: 75, type: 'SCROLL_75', fired: false },
  { percent: 100, type: 'SCROLL_100', fired: false }
];

function simulateScroll(currentPercent, firedList) {
  scrollThresholds.forEach(t => {
    if (!t.fired && currentPercent >= t.percent) {
      t.fired = true;
      firedList.push(t.type);
    }
  });
}

const fired = [];
simulateScroll(30, fired);
assert.deepStrictEqual(fired, ['SCROLL_25']);

simulateScroll(60, fired);
assert.deepStrictEqual(fired, ['SCROLL_25', 'SCROLL_50']);

simulateScroll(100, fired);
assert.deepStrictEqual(fired, ['SCROLL_25', 'SCROLL_50', 'SCROLL_75', 'SCROLL_100']);

// Test no duplicate firing
simulateScroll(100, fired);
assert.deepStrictEqual(fired, ['SCROLL_25', 'SCROLL_50', 'SCROLL_75', 'SCROLL_100']);

console.log('Scroll Thresholds passed!');
console.log('\nAll unit tests passed successfully!');
