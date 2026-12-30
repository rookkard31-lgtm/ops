import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Copy,
  Download,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  BLOAT_CATEGORIES,
  BloatCategory,
  CACHE_CLEANUP_STEPS,
  PresetId,
  REDMI_PAD_BLOATWARE,
  RISK_META,
  RiskLevel,
} from '../data/bloatware';
import {
  CompletionFilter,
  ScriptMode,
  ShellFormat,
  calculateSavings,
  filterPackages,
  generateDebloatScript,
  getPresetPackageIds,
} from '../utils/launcherLogic';

interface DebloatViewProps {
  selectedIds: string[];
  completedIds: string[];
  onChangeSelectedIds: (ids: string[]) => void;
  onToggleCompleted: (id: string) => void;
  onMarkSelectedCompleted: () => void;
  onClearCompleted: () => void;
}

export function DebloatView({
  selectedIds,
  completedIds,
  onChangeSelectedIds,
  onToggleCompleted,
  onMarkSelectedCompleted,
  onClearCompleted,
}: DebloatViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<BloatCategory>('all');
  const [riskFilter, setRiskFilter] = useState<RiskLevel | 'all'>('all');
  const [completionFilter, setCompletionFilter] = useState<CompletionFilter>('all');
  const [shellFormat, setShellFormat] = useState<ShellFormat>('adb');
  const [scriptMode, setScriptMode] = useState<ScriptMode>('uninstall');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmClearDone, setConfirmClearDone] = useState(false);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);

  const filtered = useMemo(
    () =>
      filterPackages(
        REDMI_PAD_BLOATWARE,
        query,
        category,
        riskFilter,
        completionFilter,
        completedIds
      ),
    [query, category, riskFilter, completionFilter, completedIds]
  );

  const stats = useMemo(
    () => calculateSavings(REDMI_PAD_BLOATWARE, selectedIds, completedIds),
    [selectedIds, completedIds]
  );

  const scriptText = useMemo(
    () => generateDebloatScript(REDMI_PAD_BLOATWARE, selectedIds, scriptMode, shellFormat),
    [selectedIds, scriptMode, shellFormat]
  );

  const toggleSelect = (id: string) => {
    if (selectedSet.has(id)) {
      onChangeSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      onChangeSelectedIds([...selectedIds, id]);
    }
  };

  const applyPreset = (preset: PresetId) => {
    onChangeSelectedIds(getPresetPackageIds(REDMI_PAD_BLOATWARE, preset));
  };

  const copyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const downloadScript = () => {
    if (!scriptText) return;
    const isWinBat = shellFormat === 'adb';
    const content = isWinBat
      ? scriptText
          .split('\n')
          .map((line) => (line.startsWith('#') ? `REM ${line.slice(1).trim()}` : line.replace(/\s+#.*$/, '')))
          .join('\r\n')
      : scriptText;
    const ext = isWinBat ? 'bat' : 'sh';
    const fileName = `redmi-pad2-${scriptMode}-${shellFormat}.${ext}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderRiskLabel = (risk: RiskLevel) => {
    if (risk === 'safe') {
      return (
        <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-[#2E7D47] dark:text-[#6BBF7E]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {RISK_META[risk].label}
        </span>
      );
    }
    if (risk === 'caution') {
      return (
        <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-[#9A630A] dark:text-[#E0A43B]">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {RISK_META[risk].label}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-[#A93C2C] dark:text-[#E27464]">
        <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {RISK_META[risk].label}
      </span>
    );
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 pt-6 pb-24 sm:px-6 md:pb-12">
      {/* Header & Summary */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#171917] sm:text-3xl dark:text-[#EAEBE6]">
              ล้างขยะและถอนแอป HyperOS
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-[#5C625B] dark:text-[#A3A9A1]">
              รายชื่อแพ็กเกจขยะ โฆษณา และบริการเบื้องหลังสำหรับ Redmi Pad 2 รุ่น 6GB RAM
              สร้างคำสั่งจริงสำหรับ ADB หรือ Shizuku/Canta พร้อมคำสั่งกู้คืนทุกตัว
            </p>
          </div>
          {stats.completedCount > 0 && (
            <div>
              {confirmClearDone ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#5C625B] dark:text-[#A3A9A1]">ล้างสถานะทั้งหมด?</span>
                  <button
                    type="button"
                    onClick={() => {
                      onClearCompleted();
                      setConfirmClearDone(false);
                    }}
                    className="min-h-[38px] cursor-pointer rounded-md bg-[#C95848] px-3 text-xs font-semibold text-white"
                  >
                    ยืนยัน
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearDone(false)}
                    className="min-h-[38px] cursor-pointer rounded-md border border-[#CFCDBB] px-3 text-xs font-medium dark:border-[#2F3530]"
                  >
                    ยกเลิก
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearDone(true)}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md border border-[#CFCDBB] px-3 text-xs font-medium text-[#5C625B] hover:border-[#B87A14] hover:text-[#171917] dark:border-[#2F3530] dark:text-[#A3A9A1] dark:hover:text-[#EAEBE6]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  รีเซ็ตสถานะที่ลบแล้ว
                </button>
              )}
            </div>
          )}
        </div>

        {/* Clean Unboxed 4-column Summary Strip */}
        <div className="grid grid-cols-2 divide-x divide-[#D7D5CE] rounded-lg border border-[#D7D5CE] bg-white sm:grid-cols-4 dark:divide-[#262B27] dark:border-[#262B27] dark:bg-[#181B19]">
          <div className="p-4">
            <p className="text-xs text-[#646A63] dark:text-[#98A096]">รายการทั้งหมด</p>
            <p className="font-mono-data mt-1 text-2xl font-semibold text-[#171917] dark:text-[#EAEBE6]">
              {stats.totalPackages}
            </p>
          </div>
          <div className="p-4">
            <p className="text-xs text-[#646A63] dark:text-[#98A096]">เลือกเพื่อสร้างคำสั่ง</p>
            <p className="font-mono-data mt-1 text-2xl font-semibold text-[#B87A14] dark:text-[#D99B26]">
              {stats.selectedCount}
            </p>
          </div>
          <div className="border-t border-[#D7D5CE] p-4 sm:border-t-0 dark:border-[#262B27]">
            <p className="text-xs text-[#646A63] dark:text-[#98A096]">ทำเครื่องหมายลบแล้ว</p>
            <p className="font-mono-data mt-1 text-2xl font-semibold text-[#2E7D47] dark:text-[#6BBF7E]">
              {stats.completedCount}
            </p>
          </div>
          <div className="border-t border-[#D7D5CE] p-4 sm:border-t-0 dark:border-[#262B27]">
            <p className="text-xs text-[#646A63] dark:text-[#98A096]">ประมาณการแรมที่คืนได้</p>
            <p className="font-mono-data mt-1 text-2xl font-semibold text-[#171917] dark:text-[#EAEBE6]">
              {stats.selectedRamMb} <span className="text-xs font-normal text-[#646A63] dark:text-[#98A096]">MB</span>
            </p>
          </div>
        </div>
      </section>

      {/* Main Split: Package Selector + Script Workbench */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Packages */}
        <div className="space-y-4 lg:col-span-7">
          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => applyPreset('ads-tracking')}
              className="min-h-[40px] cursor-pointer whitespace-nowrap rounded-md border border-[#CFCDBB] bg-white px-3.5 text-sm font-medium text-[#171917] transition-colors hover:border-[#B87A14] dark:border-[#2F3530] dark:bg-[#181B19] dark:text-[#EAEBE6] dark:hover:border-[#D99B26]"
            >
              ชุดตัดโฆษณา & ตามรอย
            </button>
            <button
              type="button"
              onClick={() => applyPreset('safe-start')}
              className="min-h-[40px] cursor-pointer whitespace-nowrap rounded-md border border-[#CFCDBB] bg-white px-3.5 text-sm font-medium text-[#171917] transition-colors hover:border-[#B87A14] dark:border-[#2F3530] dark:bg-[#181B19] dark:text-[#EAEBE6] dark:hover:border-[#D99B26]"
            >
              ชุดเริ่มต้นปลอดภัย
            </button>
            <button
              type="button"
              onClick={() => applyPreset('max-6gb')}
              className="min-h-[40px] cursor-pointer whitespace-nowrap rounded-md border border-[#CFCDBB] bg-white px-3.5 text-sm font-medium text-[#171917] transition-colors hover:border-[#B87A14] dark:border-[#2F3530] dark:bg-[#181B19] dark:text-[#EAEBE6] dark:hover:border-[#D99B26]"
            >
              ชุดรีดแรม 6GB สูงสุด
            </button>
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={() => onChangeSelectedIds([])}
                className="min-h-[40px] cursor-pointer whitespace-nowrap rounded-md px-3 text-sm font-medium text-[#646A63] hover:text-[#171917] dark:text-[#98A096] dark:hover:text-[#EAEBE6]"
              >
                ล้างที่เลือก
              </button>
            )}
          </div>

          {/* Search & Filters */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
            <div className="relative sm:col-span-5">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#788076]"
                aria-hidden="true"
              />
              <label htmlFor="bloat-search" className="sr-only">
                ค้นหาชื่อแอปหรือแพ็กเกจ
              </label>
              <input
                id="bloat-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ค้นหาชื่อหรือ com.miui..."
                className="min-h-[44px] w-full rounded-md border border-[#CFCDBB] bg-white pr-9 pl-9 text-sm text-[#171917] placeholder:text-[#788076] focus:border-[#D99B26] focus:outline-none focus:ring-1 focus:ring-[#D99B26] dark:border-[#2A2F2B] dark:bg-[#181B19] dark:text-[#EAEBE6]"
              />
              {query && (
                <button
                  type="button"
                  aria-label="ล้างคำค้นหาแพ็กเกจ"
                  onClick={() => setQuery('')}
                  className="absolute top-1/2 right-1.5 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-[#788076] hover:text-[#171917] dark:hover:text-[#EAEBE6]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="relative sm:col-span-3">
              <label htmlFor="risk-filter" className="sr-only">
                กรองตามระดับความเสี่ยง
              </label>
              <select
                id="risk-filter"
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value as RiskLevel | 'all')}
                className="min-h-[44px] w-full cursor-pointer appearance-none rounded-md border border-[#CFCDBB] bg-white pr-9 pl-3 text-sm text-[#171917] focus:border-[#D99B26] focus:outline-none dark:border-[#2A2F2B] dark:bg-[#181B19] dark:text-[#EAEBE6]"
              >
                <option value="all">ทุกความเสี่ยง</option>
                <option value="safe">ปลอดภัยเท่านั้น</option>
                <option value="caution">ควรระวัง</option>
                <option value="advanced">ขั้นสูง</option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#788076]"
                aria-hidden="true"
              />
            </div>

            <div className="relative sm:col-span-4">
              <label htmlFor="status-filter" className="sr-only">
                กรองตามสถานะการลบ
              </label>
              <select
                id="status-filter"
                value={completionFilter}
                onChange={(e) => setCompletionFilter(e.target.value as CompletionFilter)}
                className="min-h-[44px] w-full cursor-pointer appearance-none rounded-md border border-[#CFCDBB] bg-white pr-9 pl-3 text-sm text-[#171917] focus:border-[#D99B26] focus:outline-none dark:border-[#2A2F2B] dark:bg-[#181B19] dark:text-[#EAEBE6]"
              >
                <option value="all">แสดงทุกสถานะ</option>
                <option value="pending">ยังไม่ลบ</option>
                <option value="done">ลบแล้ว</option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#788076]"
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Category Tabs */}
          <div
            role="tablist"
            aria-label="หมวดหมู่ขยะ"
            className="scrollbar-thin flex items-center gap-1 overflow-x-auto rounded-md border border-[#D7D5CE] bg-[#E8E6DF] p-1 dark:border-[#262B27] dark:bg-[#181B19]"
          >
            {BLOAT_CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat.id)}
                  className={`min-h-[38px] shrink-0 cursor-pointer whitespace-nowrap rounded px-3 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-white text-[#171917] dark:bg-[#272C28] dark:text-[#D99B26]'
                      : 'text-[#555B54] hover:text-[#171917] dark:text-[#A3A9A1] dark:hover:text-[#EAEBE6]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Package List */}
          {filtered.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#CFCDBB] px-6 py-12 text-center dark:border-[#2A2F2B]">
              <p className="text-sm font-medium text-[#171917] dark:text-[#EAEBE6]">
                ไม่พบแพ็กเกจตามเงื่อนไขที่เลือก
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('all');
                  setRiskFilter('all');
                  setCompletionFilter('all');
                }}
                className="mt-3 min-h-[40px] cursor-pointer rounded-md border border-[#CFCDBB] px-4 text-sm font-medium dark:border-[#2F3530]"
              >
                รีเซ็ตตัวกรอง
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E2E0D8] overflow-hidden rounded-lg border border-[#D7D5CE] bg-white dark:divide-[#262B27] dark:border-[#262B27] dark:bg-[#181B19]">
              {filtered.map((item) => {
                const isSelected = selectedSet.has(item.id);
                const isDone = completedSet.has(item.id);
                const singleCmd =
                  shellFormat === 'adb'
                    ? `adb shell pm uninstall -k --user 0 ${item.pkg}`
                    : `pm uninstall -k --user 0 ${item.pkg}`;

                return (
                  <div
                    key={item.id}
                    className={`flex flex-col gap-3 p-4 transition-colors sm:flex-row sm:items-start sm:justify-between ${
                      isDone ? 'opacity-65' : ''
                    } ${isSelected ? 'bg-[#D99B26]/[0.06]' : ''}`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        id={`pkg-${item.id}`}
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(item.id)}
                        aria-label={`เลือก ${item.name}`}
                        className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-[#D99B26]"
                      />
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <label
                            htmlFor={`pkg-${item.id}`}
                            className={`cursor-pointer text-sm font-semibold ${
                              isDone
                                ? 'line-through text-[#646A63] dark:text-[#8E968C]'
                                : 'text-[#171917] dark:text-[#EAEBE6]'
                            }`}
                          >
                            {item.name}
                          </label>
                          <span aria-hidden="true" className="text-[#9FA59D]">·</span>
                          {renderRiskLabel(item.risk)}
                          <span aria-hidden="true" className="text-[#9FA59D]">·</span>
                          <span className="font-mono-data text-xs text-[#646A63] dark:text-[#98A096]">
                            ~{item.estimatedRamMb} MB
                          </span>
                        </div>

                        <p className="font-mono-data break-all text-xs text-[#5C625B] dark:text-[#98A096]">
                          {item.pkg}
                        </p>

                        <p className="text-sm text-[#3F453E] dark:text-[#C5CBC3]">
                          {item.description}
                        </p>
                        <p className="text-xs text-[#646A63] dark:text-[#8E968C]">
                          {item.note}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 pl-8 sm:w-[164px] sm:flex-col sm:items-stretch sm:pl-0">
                      <button
                        type="button"
                        onClick={() => onToggleCompleted(item.id)}
                        aria-pressed={isDone}
                        className={`inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-md border px-3 text-xs font-medium transition-colors ${
                          isDone
                            ? 'border-[#2E7D47] bg-[#2E7D47]/15 text-[#2E7D47] dark:border-[#6BBF7E] dark:text-[#6BBF7E]'
                            : 'border-[#CFCDBB] text-[#4A5049] hover:border-[#B87A14] dark:border-[#2F3530] dark:text-[#B5BBB3]'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {isDone ? 'ลบแล้ว' : 'ทำเครื่องหมายลบแล้ว'}
                      </button>

                      <button
                        type="button"
                        onClick={() => copyText(singleCmd, item.id)}
                        aria-label={`คัดลอกคำสั่ง ${item.name}`}
                        className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-[#CFCDBB] px-3 text-xs font-medium text-[#4A5049] transition-colors hover:border-[#B87A14] dark:border-[#2F3530] dark:text-[#B5BBB3]"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 shrink-0 text-[#6BBF7E]" aria-hidden="true" />
                            <span>คัดลอกแล้ว</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>คัดลอกคำสั่ง</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Sticky ADB / Shizuku Script Workbench */}
        <aside className="lg:col-span-5">
          <div className="sticky top-20 space-y-4 rounded-lg border border-[#D7D5CE] bg-white p-5 dark:border-[#262B27] dark:bg-[#181B19]">
            <div>
              <h2 className="text-lg font-semibold text-[#171917] dark:text-[#EAEBE6]">
                ชุดคำสั่งพร้อมรัน
              </h2>
              <p className="mt-1 text-xs text-[#646A63] dark:text-[#98A096]">
                เลือก {stats.selectedCount} แพ็กเกจ · ปลอดภัย {stats.safeCount} · ควรระวัง {stats.cautionCount} · ขั้นสูง {stats.advancedCount}
              </p>
            </div>

            {/* Shell Format Toggle */}
            <div className="grid grid-cols-2 gap-1 rounded-md border border-[#D7D5CE] bg-[#E8E6DF] p-1 dark:border-[#262B27] dark:bg-[#111312]">
              <button
                type="button"
                onClick={() => setShellFormat('adb')}
                className={`min-h-[38px] cursor-pointer rounded text-xs font-medium transition-colors ${
                  shellFormat === 'adb'
                    ? 'bg-white text-[#171917] dark:bg-[#272C28] dark:text-[#D99B26]'
                    : 'text-[#555B54] dark:text-[#98A096]'
                }`}
              >
                ADB (ผ่านคอม)
              </button>
              <button
                type="button"
                onClick={() => setShellFormat('shizuku')}
                className={`min-h-[38px] cursor-pointer rounded text-xs font-medium transition-colors ${
                  shellFormat === 'shizuku'
                    ? 'bg-white text-[#171917] dark:bg-[#272C28] dark:text-[#D99B26]'
                    : 'text-[#555B54] dark:text-[#98A096]'
                }`}
              >
                Shizuku / Termux
              </button>
            </div>

            {/* Mode Toggle: Uninstall / Restore */}
            <div className="grid grid-cols-2 gap-1 rounded-md border border-[#D7D5CE] bg-[#E8E6DF] p-1 dark:border-[#262B27] dark:bg-[#111312]">
              <button
                type="button"
                onClick={() => setScriptMode('uninstall')}
                className={`min-h-[38px] cursor-pointer rounded text-xs font-medium transition-colors ${
                  scriptMode === 'uninstall'
                    ? 'bg-white text-[#171917] dark:bg-[#272C28] dark:text-[#D99B26]'
                    : 'text-[#555B54] dark:text-[#98A096]'
                }`}
              >
                คำสั่งถอนแอป
              </button>
              <button
                type="button"
                onClick={() => setScriptMode('restore')}
                className={`min-h-[38px] cursor-pointer rounded text-xs font-medium transition-colors ${
                  scriptMode === 'restore'
                    ? 'bg-white text-[#171917] dark:bg-[#272C28] dark:text-[#D99B26]'
                    : 'text-[#555B54] dark:text-[#98A096]'
                }`}
              >
                คำสั่งกู้คืน
              </button>
            </div>

            {scriptText ? (
              <pre className="scrollbar-thin font-mono-data max-h-[340px] overflow-auto whitespace-pre-wrap break-all rounded-md border border-[#2A2F2B] bg-[#111312] p-3.5 text-[11.5px] leading-6 text-[#D8DDD6]">
                {scriptText}
              </pre>
            ) : (
              <div className="rounded-md border border-dashed border-[#CFCDBB] px-4 py-8 text-center text-sm text-[#646A63] dark:border-[#2F3530] dark:text-[#98A096]">
                เลือกแพ็กเกจด้านซ้าย หรือกดปุ่มชุดแนะนำด้านบน เพื่อสร้างสคริปต์
              </div>
            )}

            <div className="flex flex-col gap-2">
              <button
                type="button"
                disabled={!scriptText}
                onClick={() => copyText(scriptText, 'batch')}
                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#D99B26] px-4 text-sm font-semibold text-[#111312] transition-colors hover:bg-[#E5AA38] disabled:cursor-not-allowed disabled:opacity-45"
              >
                {copiedId === 'batch' ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    คัดลอกคำสั่งทั้งหมดแล้ว
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    คัดลอกสคริปต์ทั้งหมด
                  </>
                )}
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={!scriptText}
                  onClick={downloadScript}
                  className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[#CFCDBB] px-3 text-xs font-medium text-[#171917] hover:border-[#B87A14] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#2F3530] dark:text-[#EAEBE6]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  {shellFormat === 'adb' ? 'โหลดไฟล์ .bat' : 'โหลดไฟล์ .sh'}
                </button>
                <button
                  type="button"
                  disabled={selectedIds.length === 0}
                  onClick={onMarkSelectedCompleted}
                  className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[#CFCDBB] px-3 text-xs font-medium text-[#171917] hover:border-[#2E7D47] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#2F3530] dark:text-[#EAEBE6]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  ติ๊กว่าลบแล้ว
                </button>
              </div>
            </div>

            <p className="border-t border-[#E2E0D8] pt-3 text-xs leading-relaxed text-[#646A63] dark:border-[#262B27] dark:text-[#8E968C]">
              ปลอดภัย: คำสั่ง <span className="font-mono-data">pm uninstall -k --user 0</span> ถอนเฉพาะผู้ใช้ปัจจุบัน ไม่แตะพาร์ติชันระบบและไม่ทำให้บูตวน สามารถกู้คืนได้ตลอดเวลา
            </p>
          </div>
        </aside>
      </div>

      {/* Cache & Residual Junk Cleanup Checklist */}
      <section className="space-y-4 border-t border-[#D7D5CE] pt-8 dark:border-[#262B27]">
        <div>
          <h2 className="text-xl font-bold text-[#171917] dark:text-[#EAEBE6]">
            ล้างแคชและเก็บงานปิดท้ายบน HyperOS
          </h2>
          <p className="mt-1 text-sm text-[#5C625B] dark:text-[#A3A9A1]">
            ขั้นตอนเพิ่มเติมที่ช่วยให้ Redmi Pad 2 รุ่น 6GB ลื่นและกินแบตน้อยลงจริงหลังถอน bloatware
          </p>
        </div>

        <div className="divide-y divide-[#E2E0D8] rounded-lg border border-[#D7D5CE] bg-white dark:divide-[#262B27] dark:border-[#262B27] dark:bg-[#181B19]">
          {CACHE_CLEANUP_STEPS.map((step, index) => (
            <div key={step.id} className="flex flex-col gap-3 p-5 md:flex-row md:items-start md:justify-between">
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-[#171917] dark:text-[#EAEBE6]">
                  0{index + 1}. {step.title}
                </h3>
                <p className="max-w-3xl text-sm text-[#4A5049] dark:text-[#B5BBB3]">
                  {step.description}
                </p>
                {step.manualPath && (
                  <p className="text-xs font-medium text-[#B87A14] dark:text-[#D99B26]">
                    เส้นทางเมนู: {step.manualPath}
                  </p>
                )}
                <p className="text-xs text-[#646A63] dark:text-[#8E968C]">
                  ผลที่คาดได้: {step.impact}
                </p>
              </div>

              {step.command && (
                <div className="flex shrink-0 items-center gap-2">
                  <code className="font-mono-data rounded border border-[#2A2F2B] bg-[#111312] px-3 py-2 text-xs text-[#EAEBE6]">
                    {step.command}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyText(step.command!, step.id)}
                    aria-label={`คัดลอกคำสั่ง ${step.title}`}
                    className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#CFCDBB] text-[#4A5049] hover:border-[#B87A14] dark:border-[#2F3530] dark:text-[#B5BBB3]"
                  >
                    {copiedId === step.id ? (
                      <Check className="h-4 w-4 text-[#6BBF7E]" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
