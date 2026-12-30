import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SHORTCUTS } from '../data/shortcuts';
import { REDMI_PAD_BLOATWARE, TUNING_TWEAKS } from '../data/bloatware';
import {
  calculateSavings,
  filterPackages,
  filterShortcuts,
  formatThaiDateTime,
  formatTimer,
  generateDebloatScript,
  generateTuningScript,
  getPresetPackageIds,
  parseBackupJson,
  validateShortcutInput,
} from './launcherLogic';

test('filterShortcuts matches Thai aliases and categories accurately', () => {
  const mediaMatches = filterShortcuts(DEFAULT_SHORTCUTS, 'ยูทูบ', 'all');
  assert.equal(mediaMatches.length, 1);
  assert.equal(mediaMatches[0].id, 'sc-youtube');

  const pinnedOnly = filterShortcuts(DEFAULT_SHORTCUTS, '', 'pinned');
  assert.ok(pinnedOnly.length >= 4);
  assert.ok(pinnedOnly.every((s) => s.pinned));

  const emptySearch = filterShortcuts(DEFAULT_SHORTCUTS, 'zzznonexistent', 'all');
  assert.equal(emptySearch.length, 0);
});

test('filterPackages filters by category, risk, completion, and search query', () => {
  const adsSafe = filterPackages(REDMI_PAD_BLOATWARE, '', 'ads', 'safe', 'all', []);
  assert.ok(adsSafe.length > 0);
  assert.ok(adsSafe.every((p) => p.category === 'ads' && p.risk === 'safe'));

  const msa = filterPackages(REDMI_PAD_BLOATWARE, 'msa.global', 'all', 'all', 'all', []);
  assert.equal(msa.length, 1);
  assert.equal(msa[0].pkg, 'com.miui.msa.global');

  const doneOnly = filterPackages(REDMI_PAD_BLOATWARE, '', 'all', 'all', 'done', ['bp-msa']);
  assert.equal(doneOnly.length, 1);
  assert.equal(doneOnly[0].id, 'bp-msa');

  const pendingWithoutMsa = filterPackages(REDMI_PAD_BLOATWARE, '', 'all', 'all', 'pending', ['bp-msa']);
  assert.equal(pendingWithoutMsa.some((p) => p.id === 'bp-msa'), false);
});

test('getPresetPackageIds avoids advanced risk items in safe and max presets', () => {
  const adsPreset = getPresetPackageIds(REDMI_PAD_BLOATWARE, 'ads-tracking');
  const safePreset = getPresetPackageIds(REDMI_PAD_BLOATWARE, 'safe-start');
  const maxPreset = getPresetPackageIds(REDMI_PAD_BLOATWARE, 'max-6gb');

  assert.ok(adsPreset.length > 0);
  assert.ok(safePreset.length >= adsPreset.length);
  assert.ok(maxPreset.length >= safePreset.length);

  const byId = new Map(REDMI_PAD_BLOATWARE.map((p) => [p.id, p]));
  assert.ok(maxPreset.every((id) => byId.get(id)?.risk !== 'advanced'));
});

test('calculateSavings computes RAM MB and risk counts correctly', () => {
  const result = calculateSavings(REDMI_PAD_BLOATWARE, ['bp-msa', 'bp-analytics'], ['bp-msa']);
  assert.equal(result.selectedCount, 2);
  assert.equal(result.completedCount, 1);
  assert.equal(result.selectedRamMb, 65 + 55);
  assert.equal(result.completedRamMb, 65);
  assert.equal(result.safeCount, 2);
  assert.equal(result.cautionCount, 0);
  assert.equal(result.advancedCount, 0);
});

test('generateDebloatScript produces valid ADB and Shizuku commands', () => {
  const adbUninstall = generateDebloatScript(REDMI_PAD_BLOATWARE, ['bp-msa'], 'uninstall', 'adb');
  assert.ok(adbUninstall.includes('adb shell pm uninstall -k --user 0 com.miui.msa.global'));
  assert.ok(adbUninstall.includes('adb shell pm trim-caches 999G'));

  const shizukuRestore = generateDebloatScript(REDMI_PAD_BLOATWARE, ['bp-msa'], 'restore', 'shizuku');
  assert.ok(shizukuRestore.includes('cmd package install-existing com.miui.msa.global'));
  assert.equal(shizukuRestore.includes('adb shell '), false);

  assert.equal(generateDebloatScript(REDMI_PAD_BLOATWARE, [], 'uninstall', 'adb'), '');
});

test('generateTuningScript generates apply and revert scripts', () => {
  const apply = generateTuningScript(TUNING_TWEAKS, ['tw-anim-win'], 'apply', 'adb');
  assert.ok(apply.includes('adb shell settings put global window_animation_scale 0.5'));

  const revert = generateTuningScript(TUNING_TWEAKS, ['tw-anim-win'], 'revert', 'shizuku');
  assert.ok(revert.includes('settings put global window_animation_scale 1.0'));
  assert.equal(revert.includes('adb shell '), false);
});

test('validateShortcutInput blocks dangerous schemes and normalizes domains', () => {
  assert.equal(validateShortcutInput('', 'https://example.com').ok, false);
  assert.equal(validateShortcutInput('Evil', 'javascript:alert(1)').ok, false);
  assert.equal(validateShortcutInput('Evil', 'data:text/html,hi').ok, false);

  const normalized = validateShortcutInput('Docs', 'docs.google.com');
  assert.equal(normalized.ok, true);
  assert.equal(normalized.normalizedUrl, 'https://docs.google.com/');

  const intent = validateShortcutInput('Settings', 'intent://settings#Intent;end');
  assert.equal(intent.ok, true);
  assert.equal(intent.normalizedUrl, 'intent://settings#Intent;end');
});

test('formatThaiDateTime and formatTimer produce clean tabular strings', () => {
  const dt = new Date(2026, 0, 5, 9, 4, 7);
  const formatted = formatThaiDateTime(dt);
  assert.equal(formatted.time, '09:04');
  assert.equal(formatted.seconds, '07');
  assert.ok(formatted.date.includes('2569'));

  assert.equal(formatTimer(1500), '25:00');
  assert.equal(formatTimer(65), '01:05');
  assert.equal(formatTimer(-10), '00:00');
});

test('parseBackupJson rejects malformed input and filters unsafe shortcut URLs', () => {
  assert.equal(parseBackupJson('{bad').ok, false);
  assert.equal(parseBackupJson('[]').ok, false);

  const parsed = parseBackupJson(
    JSON.stringify({
      shortcuts: [
        { id: '1', name: 'Safe', subtitle: '', url: 'https://example.com', category: 'tools', icon: 'globe', pinned: true, aliases: [] },
        { id: '2', name: 'Bad', subtitle: '', url: 'javascript:void(0)', category: 'tools', icon: 'globe', pinned: false, aliases: [] },
      ],
      completedBloatIds: ['bp-msa', 123],
      note: 'Test note',
    })
  );

  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.data.shortcuts?.length, 1);
    assert.equal(parsed.data.shortcuts?.[0].name, 'Safe');
    assert.deepEqual(parsed.data.completedBloatIds, ['bp-msa']);
    assert.equal(parsed.data.note, 'Test note');
  }
});
