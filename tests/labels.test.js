import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formLocales, countryChoice, monthChoice } from '../src/apps/sheerid/labels.js';

test('formLocales includes Japanese and Vietnamese fallback locales', async () => {
  const page = { evaluate: async () => ['en-US', 'en'] };
  const locales = await formLocales(page, 'en-US');
  assert.ok(locales.includes('en-US'));
  assert.ok(locales.includes('ja'));
  assert.ok(locales.includes('vi'));
});

test('countryChoice matches United States across EN, JA, and VI labels', () => {
  const choice = countryChoice('United States', ['en-US', 'ja', 'vi']);
  assert.equal(choice.value, 'US');
  assert.ok(choice.labels.includes('United States'));
  assert.ok(choice.labels.includes('アメリカ合衆国'));
  assert.ok(choice.labels.includes('Hoa Kỳ'));
});

test('monthChoice matches January and February across EN, JA, VI, and numeric labels', () => {
  const jan = monthChoice('1', ['en-US', 'ja', 'vi']);
  assert.ok(jan.labels.includes('January'));
  assert.ok(jan.labels.includes('Jan'));
  assert.ok(jan.labels.includes('1月'));
  assert.ok(jan.labels.includes('01月'));
  assert.ok(jan.labels.includes('Tháng Một'));
  assert.ok(jan.labels.some(label => /tháng\s*1/i.test(label)));
  const feb = monthChoice('02', ['en-US', 'ja', 'vi']);
  assert.ok(feb.labels.includes('February'));
  assert.ok(feb.labels.includes('Feb'));
  assert.ok(feb.labels.includes('2月'));
  assert.ok(feb.labels.includes('02月'));
  assert.ok(feb.labels.includes('Tháng Hai'));
  assert.ok(feb.labels.includes('2'));
  assert.ok(feb.labels.includes('02'));
});
