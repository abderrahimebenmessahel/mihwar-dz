import test from 'node:test';
import assert from 'node:assert/strict';
import { APPS } from '../data/apps';
import { WILAYAS } from '../data/wilayas';
import {
  countAppsByWilaya,
  filterApps,
  filterWilayasList,
  isAppAvailableInWilaya,
  sortWilayaApps,
} from './directory';

test('wilayas dataset contains all 69 unique Algerian wilayas', () => {
  assert.equal(WILAYAS.length, 69);
  const codes = new Set(WILAYAS.map((w) => w.code));
  assert.equal(codes.size, 69);
  assert.equal(WILAYAS[0].code, 1);
  assert.equal(WILAYAS[68].code, 69);
});

test('countAppsByWilaya counts national plus regional apps accurately', () => {
  const counts = countAppsByWilaya(APPS, WILAYAS);
  // Oran (31) has national apps + Yassir + SETRAM + SEOR + Heetch + SNTF + Air Algerie
  // Tipaza (42) has national + Yassir + SEAAL
  assert.ok(counts[31] > counts[1], 'Oran should have more apps than Adrar');
  assert.ok(counts[16] >= counts[31], 'Algiers should have at least as many apps as Oran');
});

test('isAppAvailableInWilaya respects local coverage arrays', () => {
  const seor = APPS.find((a) => a.id === 'seor-oran')!;
  assert.equal(isAppAvailableInWilaya(seor, 31), true);
  assert.equal(isAppAvailableInWilaya(seor, 16), false);
});

test('filterApps filters by category, free cost, Arabic support, and wilaya', () => {
  const oranFreeTransport = filterApps(APPS, {
    query: '',
    filters: {
      category: 'transport',
      freeOnly: true,
      arabicOnly: true,
      wilayaOnly: true,
    },
    selectedWilaya: 31,
    wilayas: WILAYAS,
  });
  assert.ok(oranFreeTransport.some((a) => a.id === 'setram-oran'));
  assert.equal(
    oranFreeTransport.some((a) => a.id === 'yassir'),
    false,
    'freemium app should be excluded when freeOnly is true'
  );
});

test('filterApps matches wilaya name queries like وهران', () => {
  const results = filterApps(APPS, {
    query: 'وهران',
    filters: {
      category: null,
      freeOnly: false,
      arabicOnly: false,
      wilayaOnly: false,
    },
    selectedWilaya: null,
    wilayas: WILAYAS,
  });
  assert.ok(results.some((a) => a.id === 'seor-oran'));
});

test('sortWilayaApps places regional wilaya apps before national ones', () => {
  const oranApps = filterApps(APPS, {
    query: '',
    filters: { category: null, freeOnly: false, arabicOnly: false, wilayaOnly: true },
    selectedWilaya: 31,
  });
  const sorted = sortWilayaApps(oranApps, 31);
  assert.notEqual(sorted[0].coverage, 'national');
});

test('filterWilayasList finds wilayas by code, Arabic, or French name', () => {
  assert.equal(filterWilayasList(WILAYAS, '31')[0].code, 31);
  assert.equal(filterWilayasList(WILAYAS, 'وهران')[0].code, 31);
  assert.equal(filterWilayasList(WILAYAS, 'Oran')[0].code, 31);
});
