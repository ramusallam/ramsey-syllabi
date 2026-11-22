const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

assert.match(html, /<link rel="icon" href="data:image\/svg\+xml,/);

assert.match(html, /<div><dt>Assessments<\/dt><dd>80%<\/dd><\/div>\s*<div><dt>Workbook Checks<\/dt><dd>10%<\/dd><\/div>\s*<div><dt>Homework and Presentations<\/dt><dd>10%<\/dd><\/div>/);
assert.doesNotMatch(html, /Workbook Checks<\/dt><dd>20%/);
assert.doesNotMatch(html, /80-point assessment|80 points each/);

const gradingCard = html.match(/<h3 class="syllabus-section-title">How Grading Works<\/h3>([\s\S]*?)<\/section>/);
assert.ok(gradingCard, 'How Grading Works card is present');
assert.equal((gradingCard[1].match(/<p>/g) || []).length, 1, 'How Grading Works stays one paragraph');
assert.doesNotMatch(gradingCard[1], /Together they make up the last 10%/, 'percentage is not restated');

assert.match(html, /Each \$\{courseLabel\.toLowerCase\(\)\} names what you will be able to do\./);
assert.doesNotMatch(html, /Each \$\{courseLabel\.toLowerCase\(\)\} will name .*standards/);

// Privacy 2026-11-22: the public question wall is removed.
assert.doesNotMatch(html, /data-ask-question|firebasejs|data-qa/);
assert.match(html, /\.ask-question, \.qa \{ display: none !important; \}/);

const moduleScript = html.match(/<script type="module">([\s\S]*?)<\/script>/);
assert.ok(moduleScript, 'module script is present');
const withoutImports = moduleScript[1].replace(/import\s+[\s\S]*?\s+from\s+'https:\/\/[^']+';/g, '');
assert.doesNotThrow(() => new Function(withoutImports), 'module JavaScript parses');

console.log('syllabus-audit: all checks passed');
