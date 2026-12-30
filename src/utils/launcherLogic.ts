import { AppShortcut, ShortcutCategory } from '../data/shortcuts';
import {
  BloatCategory,
  BloatPackage,
  PresetId,
  RiskLevel,
  TuningTweak,
} from '../data/bloatware';

export type CompletionFilter = 'all' | 'pending' | 'done';
export type ShellFormat = 'adb' | 'shizuku';
export type ScriptMode = 'uninstall' | 'restore';

export function filterShortcuts(
  shortcuts: AppShortcut[],
  query: string,
  category: ShortcutCategory
): AppShortcut[] {
  const normalized = query.trim().toLowerCase();
  return shortcuts.filter((item) => {
    if (category === 'pinned' && !item.pinned) return false;
    if (category !== 'all' && category !== 'pinned' && item.category !== category) {
      return false;
    }
    if (!normalized) return true;
    const haystack = [
      item.name,
      item.subtitle,
      item.url,
      ...item.aliases,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalized);
  });
}

export function filterPackages(
  packages: BloatPackage[],
  query: string,
  category: BloatCategory,
  risk: RiskLevel | 'all',
  completionFilter: CompletionFilter,
  completedIds: string[]
): BloatPackage[] {
  const normalized = query.trim().toLowerCase();
  const completedSet = new Set(completedIds);

  return packages.filter((item) => {
    if (category !== 'all' && item.category !== category) return false;
    if (risk !== 'all' && item.risk !== risk) return false;
    const isDone = completedSet.has(item.id);
    if (completionFilter === 'pending' && isDone) return false;
    if (completionFilter === 'done' && !isDone) return false;
    if (!normalized) return true;
    return (
      item.name.toLowerCase().includes(normalized) ||
      item.pkg.toLowerCase().includes(normalized) ||
      item.description.toLowerCase().includes(normalized)
    );
  });
}

export function getPresetPackageIds(
  packages: BloatPackage[],
  preset: PresetId
): string[] {
  if (preset === 'ads-tracking') {
    return packages
      .filter((p) => (p.category === 'ads' || p.category === 'partner') && p.risk === 'safe')
      .map((p) => p.id);
  }
  if (preset === 'safe-start') {
    return packages.filter((p) => p.risk === 'safe').map((p) => p.id);
  }
  // max-6gb: safe + caution packages (avoids advanced system items by default for stability)
  return packages
    .filter((p) => p.risk === 'safe' || p.risk === 'caution')
    .map((p) => p.id);
}

export function calculateSavings(
  packages: BloatPackage[],
  selectedIds: string[],
  completedIds: string[]
) {
  const selectedSet = new Set(selectedIds);
  const completedSet = new Set(completedIds);

  let selectedRamMb = 0;
  let completedRamMb = 0;
  let safeCount = 0;
  let cautionCount = 0;
  let advancedCount = 0;

  for (const pkg of packages) {
    if (selectedSet.has(pkg.id)) {
      selectedRamMb += pkg.estimatedRamMb;
      if (pkg.risk === 'safe') safeCount += 1;
      else if (pkg.risk === 'caution') cautionCount += 1;
      else advancedCount += 1;
    }
    if (completedSet.has(pkg.id)) {
      completedRamMb += pkg.estimatedRamMb;
    }
  }

  return {
    totalPackages: packages.length,
    selectedCount: selectedSet.size,
    completedCount: completedSet.size,
    selectedRamMb,
    completedRamMb,
    safeCount,
    cautionCount,
    advancedCount,
  };
}

export function generateDebloatScript(
  packages: BloatPackage[],
  selectedIds: string[],
  mode: ScriptMode,
  shellFormat: ShellFormat
): string {
  const selectedSet = new Set(selectedIds);
  const chosen = packages.filter((p) => selectedSet.has(p.id));
  if (chosen.length === 0) return '';

  const prefix = shellFormat === 'adb' ? 'adb shell ' : '';
  const header =
    mode === 'uninstall'
      ? `# PAD OPS — Redmi Pad 2 (6GB) HyperOS Debloat (${chosen.length} แพ็กเกจ)`
      : `# PAD OPS — กู้คืนแพ็กเกจ Redmi Pad 2 (${chosen.length} แพ็กเกจ)`;

  const lines = chosen.map((item) => {
    const cmd =
      mode === 'uninstall'
        ? `${prefix}pm uninstall -k --user 0 ${item.pkg}`
        : `${prefix}cmd package install-existing ${item.pkg}`;
    return cmd;
  });

  if (mode === 'uninstall') {
    lines.push(`${prefix}pm trim-caches 999G`);
  }

  return [header, ...lines].join('\n');
}

export function generateTuningScript(
  tweaks: TuningTweak[],
  enabledIds: string[],
  mode: 'apply' | 'revert',
  shellFormat: ShellFormat
): string {
  const enabledSet = new Set(enabledIds);
  const chosen = tweaks.filter((t) => enabledSet.has(t.id));
  if (chosen.length === 0) return '';

  const prefix = shellFormat === 'adb' ? 'adb shell ' : '';
  const header =
    mode === 'apply'
      ? `# PAD OPS — จูนความไวและประหยัดแรม Redmi Pad 2 (${chosen.length} รายการ)`
      : `# PAD OPS — คืนค่ามาตรฐานระบบ (${chosen.length} รายการ)`;

  const lines = chosen.map((item) => {
    const raw = mode === 'apply' ? item.applyCmd : item.revertCmd;
    return `${prefix}${raw}`;
  });

  return [header, ...lines].join('\n');
}

export interface ShortcutValidationResult {
  ok: boolean;
  error?: string;
  normalizedUrl?: string;
}

export function validateShortcutInput(
  name: string,
  url: string
): ShortcutValidationResult {
  const trimmedName = name.trim();
  if (!trimmedName) {
    return { ok: false, error: 'กรุณาระบุชื่อทางลัด' };
  }
  if (trimmedName.length > 36) {
    return { ok: false, error: 'ชื่อทางลัดต้องไม่เกิน 36 ตัวอักษร' };
  }

  let rawUrl = url.trim();
  if (!rawUrl) {
    return { ok: false, error: 'กรุณาระบุลิงก์ URL หรือ intent://' };
  }

  // Block dangerous schemes explicitly
  if (/^(javascript|data|vbscript|file):/i.test(rawUrl)) {
    return { ok: false, error: 'ไม่อนุญาตลิงก์รูปแบบนี้เพื่อความปลอดภัย' };
  }

  if (!/^(https?:\/\/|intent:\/\/)/i.test(rawUrl)) {
    if (rawUrl.includes('.') && !rawUrl.includes(' ')) {
      rawUrl = `https://${rawUrl}`;
    } else {
      return {
        ok: false,
        error: 'ลิงก์ต้องขึ้นต้นด้วย https://, http:// หรือ intent://',
      };
    }
  }

  if (/^intent:\/\//i.test(rawUrl)) {
    return { ok: true, normalizedUrl: rawUrl };
  }

  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { ok: false, error: 'รองรับเฉพาะลิงก์ https://, http:// และ intent://' };
    }
    return { ok: true, normalizedUrl: parsed.toString() };
  } catch {
    return { ok: false, error: 'รูปแบบลิงก์ URL ไม่ถูกต้อง' };
  }
}

export function formatThaiDateTime(date: Date) {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');

  const dayNames = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
  const monthNames = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.',
  ];

  const dayName = dayNames[date.getDay()];
  const day = date.getDate();
  const month = monthNames[date.getMonth()];
  const yearBE = date.getFullYear() + 543;

  return {
    time: `${hh}:${mm}`,
    seconds: ss,
    date: `วัน${dayName}ที่ ${day} ${month} ${yearBE}`,
  };
}

export function formatTimer(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface BackupPayload {
  version: number;
  shortcuts?: AppShortcut[];
  completedBloatIds?: string[];
  selectedBloatIds?: string[];
  enabledTweakIds?: string[];
  note?: string;
}

export function parseBackupJson(raw: string): { ok: true; data: BackupPayload } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'โครงสร้างไฟล์สำรองไม่ถูกต้อง' };
    }
    const obj = parsed as Record<string, unknown>;
    const payload: BackupPayload = { version: 1 };

    if (Array.isArray(obj.shortcuts)) {
      const validShortcuts = obj.shortcuts.filter(
        (s): s is AppShortcut =>
          typeof s === 'object' &&
          s !== null &&
          typeof (s as AppShortcut).id === 'string' &&
          typeof (s as AppShortcut).name === 'string' &&
          typeof (s as AppShortcut).url === 'string' &&
          validateShortcutInput((s as AppShortcut).name, (s as AppShortcut).url).ok
      );
      payload.shortcuts = validShortcuts;
    }

    if (Array.isArray(obj.completedBloatIds)) {
      payload.completedBloatIds = obj.completedBloatIds.filter(
        (id): id is string => typeof id === 'string'
      );
    }

    if (Array.isArray(obj.selectedBloatIds)) {
      payload.selectedBloatIds = obj.selectedBloatIds.filter(
        (id): id is string => typeof id === 'string'
      );
    }

    if (Array.isArray(obj.enabledTweakIds)) {
      payload.enabledTweakIds = obj.enabledTweakIds.filter(
        (id): id is string => typeof id === 'string'
      );
    }

    if (typeof obj.note === 'string') {
      payload.note = obj.note;
    }

    return { ok: true, data: payload };
  } catch {
    return { ok: false, error: 'ไม่สามารถอ่านไฟล์ JSON ได้' };
  }
}
