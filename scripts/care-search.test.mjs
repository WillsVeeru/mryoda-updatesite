import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import api from '../public/care-flows/care-search.js';
const index = JSON.parse(await readFile(new URL('../public/care-flows/care-search-index.json', import.meta.url), 'utf8'));
const search = query => api.searchCare(query, index);

test('specialties and their aliases remain explicit choices', () => {
  for (const q of ['Cardiology', 'cardiologist', 'CARDIOLOGY!']) assert.equal(search(q).matches[0].specialty, 'Cardiology');
  assert.equal(search('pediatrician').matches[0].specialty, 'Paediatrics');
});
test('a doctor name resolves to that doctor, including partial names and punctuation', () => {
  for (const q of ['Dr. Meera Iqbal', 'meera', 'Iqbal', ' DR MEERA ']) assert.equal(search(q).matches[0].doctorId, 3);
  assert.equal(search('Isha Rao').matches[0].doctorId, 9);
});
test('test names, markers, medicine brands and generic ingredients are searchable', () => {
  assert.equal(search('Lipid Profile').matches[0].label, 'Lipid Profile');
  for (const q of ['Lipid Profile', 'HbA1c', 'Complete Blood Count']) assert.ok(search(q).matches.some(entry => entry.kind === 'test'), q);
  for (const q of ['Glycomet', 'metformin', 'Telma', 'Telmisartan']) assert.ok(search(q).matches.some(entry => entry.kind === 'medicine'), q);
});
test('symptoms, conditions and unknown queries cannot select an unapproved specialty', () => {
  for (const q of ['fever', 'headache', 'diabetes', 'rash', 'nonsense abcxyz', '<script>alert(1)</script>']) assert.deepEqual(search(q).specialties, ['General Physician'], q);
  assert.equal(search('abcxyz').kind, 'fallback');
  assert.equal(search('   ').kind, 'empty');
});
test('emergency terms take precedence over every booking match', () => {
  for (const q of ['chest pain', 'pain in my chest', 'breathlessness', 'shortness of breath', "can't breathe", 'cant breathe', 'slurred speech', 'face drooping', 'my face is drooping', 'sudden weakness', 'stroke', 'arm weakness', 'difficulty speaking', "cannot lift my left arm", 'chest pain cardiologist', 'chest pain Dr Meera']) {
    assert.equal(search(q).kind, 'emergency', q);
    assert.deepEqual(search(q).matches, []);
    assert.deepEqual(search(q).specialties, []);
  }
});
