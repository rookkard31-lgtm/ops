import { ChangeEvent, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { TUNING_TWEAKS } from '../data/bloatware';
import { ShellFormat, generateTuningScript } from '../utils/launcherLogic';

interface TunerViewProps {
  enabledTweakIds: string[];
  onToggleTweak: (id: string) => void;
  theme: 'dark' | 'light';
  perfLite: boolean;
  showTopoWallpaper: boolean;
  onToggleTheme: () => void;
  onTogglePerfLite: () => void;
  onToggleTopoWallpaper: () => void;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => { ok: boolean; message: string };
  onResetAll: () => void;
}

const CATEGORY_LABEL: Record<'speed' | 'ram' | 'battery', string> = {
  speed: 'ความเร็ว',
  ram: 'แรม 6GB',
  battery: 'แบตเตอรี่',
};

export function TunerView({
  enabledTweakIds,
  onToggleTweak,
  theme,
  perfLite,
  showTopoWallpaper,
  onToggleTheme,
  onTogglePerfLite,
  onToggleTopoWallpaper,
  onExportBackup,
  onImportBackup,
  onResetAll,
}: TunerViewProps) {
  const [shellFormat, setShellFormat] = useState<ShellFormat>('adb');
  const [mode, setMode] = useState<'apply' | 'revert'>('apply');
  const [copied, setCopied] = useState(false);
  const [importFeedback, setImportFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const enabledSet = useMemo(() => new Set(enabledTweakIds), [enabledTweakIds]);

  const scriptText = useMemo(
    () => generateTuningScript(TUNING_TWEAKS, enabledTweakIds, mode, shellFormat),
    [enabledTweakIds, mode, shellFormat]
  );

  const handleCopy = async () => {
    if (!scriptText) return;
    try {
      await navigator.clipboard.writeText(scriptText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = onImportBackup(String(reader.result ?? ''));
      setImportFeedback(result);
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 pt-6 pb-24 sm:px-6 md:pb-12">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#171917] sm:text-3xl dark:text-[#EAEBE6]">
          จูนระบบ Redmi Pad 2 (6GB) และตั้งค่าลันเชอร์
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-[#5C625B] dark:text-[#A3A9A1]">
          ปรับค่าความเร็วแอนิเมชันและบริการเบื้องหลังผ่าน ADB หรือ Shizuku โดยไม่ต้องรูทเครื่อง
          พร้อมปรับโหมดเบาพิเศษของตัวลันเชอร์นี้
        </p>
      </div>

      {/* HyperOS / Android Tweaks */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="divide-y divide-[#E2E0D8] rounded-lg border border-[#D7D5CE] bg-white lg:col-span-7 dark:divide-[#262B27] dark:border-[#262B27] dark:bg-[#181B19]">
          {TUNING_TWEAKS.map((tweak) => {
            const enabled = enabledSet.has(tweak.id);
            return (
              <label
                key={tweak.id}
                className="flex min-h-[76px] cursor-pointer items-start justify-between gap-4 p-4 transition-colors hover:bg-[#F7F6F1] dark:hover:bg-[#1E221F]"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#171917] dark:text-[#EAEBE6]">
                      {tweak.title}
                    </span>
                    <span aria-hidden="true" className="text-[#9FA59D]">·</span>
                    <span className="text-xs font-medium text-[#B87A14] dark:text-[#D99B26]">
                      {CATEGORY_LABEL[tweak.category]}
                    </span>
                  </div>
                  <p className="text-sm text-[#5C625B] dark:text-[#A3A9A1]">
                    {tweak.description}
                  </p>
                  <code className="font-mono-data block text-xs text-[#6F766E] dark:text-[#8E968C]">
                    {mode === 'apply' ? tweak.applyCmd : tweak.revertCmd}
                  </code>
                </div>
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={() => onToggleTweak(tweak.id)}
                  className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-[#D99B26]"
                />
              </label>
            );
          })}
        </div>

        <aside className="lg:col-span-5">
          <div className="sticky top-20 space-y-4 rounded-lg border border-[#D7D5CE] bg-white p-5 dark:border-[#262B27] dark:bg-[#181B19]">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#171917] dark:text-[#EAEBE6]">
                สคริปต์จูนระบบ
              </h2>
              <span className="font-mono-data text-xs text-[#646A63] dark:text-[#98A096]">
                เลือก {enabledTweakIds.length}/{TUNING_TWEAKS.length}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1 rounded-md border border-[#D7D5CE] bg-[#E8E6DF] p-1 dark:border-[#262B27] dark:bg-[#111312]">
              <button
                type="button"
                onClick={() => setShellFormat('adb')}
                className={`min-h-[38px] cursor-pointer rounded text-xs font-medium ${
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
                className={`min-h-[38px] cursor-pointer rounded text-xs font-medium ${
                  shellFormat === 'shizuku'
                    ? 'bg-white text-[#171917] dark:bg-[#272C28] dark:text-[#D99B26]'
                    : 'text-[#555B54] dark:text-[#98A096]'
                }`}
              >
                Shizuku / Termux
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1 rounded-md border border-[#D7D5CE] bg-[#E8E6DF] p-1 dark:border-[#262B27] dark:bg-[#111312]">
              <button
                type="button"
                onClick={() => setMode('apply')}
                className={`min-h-[38px] cursor-pointer rounded text-xs font-medium ${
                  mode === 'apply'
                    ? 'bg-white text-[#171917] dark:bg-[#272C28] dark:text-[#D99B26]'
                    : 'text-[#555B54] dark:text-[#98A096]'
                }`}
              >
                คำสั่งปรับแต่ง
              </button>
              <button
                type="button"
                onClick={() => setMode('revert')}
                className={`min-h-[38px] cursor-pointer rounded text-xs font-medium ${
                  mode === 'revert'
                    ? 'bg-white text-[#171917] dark:bg-[#272C28] dark:text-[#D99B26]'
                    : 'text-[#555B54] dark:text-[#98A096]'
                }`}
              >
                คำสั่งคืนค่าเดิม
              </button>
            </div>

            {scriptText ? (
              <pre className="scrollbar-thin font-mono-data max-h-[260px] overflow-auto rounded-md border border-[#2A2F2B] bg-[#111312] p-3.5 text-xs leading-relaxed text-[#D8DDD6]">
                {scriptText}
              </pre>
            ) : (
              <div className="rounded-md border border-dashed border-[#CFCDBB] px-4 py-8 text-center text-sm text-[#646A63] dark:border-[#2F3530] dark:text-[#98A096]">
                ติ๊กเลือกรายการจูนด้านซ้ายเพื่อสร้างคำสั่ง
              </div>
            )}

            <button
              type="button"
              disabled={!scriptText}
              onClick={handleCopy}
              className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#D99B26] px-4 text-sm font-semibold text-[#111312] hover:bg-[#E5AA38] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  คัดลอกแล้ว
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  คัดลอกคำสั่งจูนระบบ
                </>
              )}
            </button>
          </div>
        </aside>
      </div>

      {/* Local Launcher Settings & Backup */}
      <section className="space-y-4 border-t border-[#D7D5CE] pt-8 dark:border-[#262B27]">
        <h2 className="text-xl font-bold text-[#171917] dark:text-[#EAEBE6]">
          ตั้งค่าตัวลันเชอร์และสำรองข้อมูล
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <button
            type="button"
            onClick={onTogglePerfLite}
            aria-pressed={perfLite}
            className={`flex min-h-[96px] cursor-pointer flex-col justify-between rounded-lg border p-4 text-left transition-colors ${
              perfLite
                ? 'border-[#D99B26] bg-[#D99B26]/10'
                : 'border-[#D7D5CE] bg-white hover:border-[#B87A14] dark:border-[#262B27] dark:bg-[#181B19]'
            }`}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#171917] dark:text-[#EAEBE6]">
                โหมดเบาพิเศษ (Lite)
              </span>
              <span className="text-xs font-medium text-[#B87A14] dark:text-[#D99B26]">
                {perfLite ? 'เปิดอยู่' : 'ปิดอยู่'}
              </span>
            </div>
            <p className="text-xs text-[#5C625B] dark:text-[#A3A9A1]">
              ปิดเบลอพื้นหลังและแอนิเมชันทั้งหมดเพื่อให้ตอบสนองไวสุดบนแท็บเล็ตแรม 6GB
            </p>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="flex min-h-[96px] cursor-pointer flex-col justify-between rounded-lg border border-[#D7D5CE] bg-white p-4 text-left transition-colors hover:border-[#B87A14] dark:border-[#262B27] dark:bg-[#181B19]"
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#171917] dark:text-[#EAEBE6]">
                โหมดสีหน้าจอ
              </span>
              <span className="text-xs font-medium text-[#B87A14] dark:text-[#D99B26]">
                {theme === 'dark' ? 'กลางคืน' : 'กลางวัน'}
              </span>
            </div>
            <p className="text-xs text-[#5C625B] dark:text-[#A3A9A1]">
              สลับระหว่างโทนถ่านด้านลดแสงแยงตากับโทนกระดาษด้านสำหรับอ่านกลางแจ้ง
            </p>
          </button>

          <button
            type="button"
            onClick={onToggleTopoWallpaper}
            aria-pressed={showTopoWallpaper}
            className="flex min-h-[96px] cursor-pointer flex-col justify-between rounded-lg border border-[#D7D5CE] bg-white p-4 text-left transition-colors hover:border-[#B87A14] dark:border-[#262B27] dark:bg-[#181B19]"
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#171917] dark:text-[#EAEBE6]">
                พื้นหลังแผนที่คอนทัวร์
              </span>
              <span className="text-xs font-medium text-[#B87A14] dark:text-[#D99B26]">
                {showTopoWallpaper ? 'แสดง' : 'ซ่อน'}
              </span>
            </div>
            <p className="text-xs text-[#5C625B] dark:text-[#A3A9A1]">
              ปิดพื้นหลังลายแผนที่หากต้องการหน้าจอเรียบสุดๆ และประหยัดพลังงาน
            </p>
          </button>
        </div>

        {/* Backup / Import / Reset */}
        <div className="flex flex-col gap-3 rounded-lg border border-[#D7D5CE] bg-white p-5 sm:flex-row sm:items-center sm:justify-between dark:border-[#262B27] dark:bg-[#181B19]">
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-[#171917] dark:text-[#EAEBE6]">
              สำรองข้อมูลและกู้คืน (JSON)
            </h3>
            <p className="text-sm text-[#5C625B] dark:text-[#A3A9A1]">
              เก็บทางลัด สถานะล้างขยะ และโน้ตไว้ย้ายเครื่องหรือกู้คืนหลังล้างแคชเบราว์เซอร์
            </p>
            {importFeedback && (
              <p
                role="status"
                className={`text-xs font-medium ${
                  importFeedback.ok
                    ? 'text-[#2E7D47] dark:text-[#6BBF7E]'
                    : 'text-[#A93C2C] dark:text-[#E27464]'
                }`}
              >
                {importFeedback.message}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onExportBackup}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-md border border-[#CFCDBB] px-3.5 text-sm font-medium text-[#171917] hover:border-[#B87A14] dark:border-[#2F3530] dark:text-[#EAEBE6]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              ส่งออกไฟล์
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-md border border-[#CFCDBB] px-3.5 text-sm font-medium text-[#171917] hover:border-[#B87A14] dark:border-[#2F3530] dark:text-[#EAEBE6]"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              นำเข้าไฟล์
            </button>

            {confirmReset ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setConfirmReset(false);
                  }}
                  className="min-h-[42px] cursor-pointer rounded-md bg-[#C95848] px-3.5 text-sm font-semibold text-white"
                >
                  ยืนยันรีเซ็ต
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[42px] cursor-pointer rounded-md border border-[#CFCDBB] px-3 text-sm dark:border-[#2F3530]"
                >
                  ยกเลิก
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-md border border-[#CFCDBB] px-3.5 text-sm font-medium text-[#A93C2C] hover:border-[#C95848] dark:border-[#2F3530] dark:text-[#E27464]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                คืนค่าเริ่มต้น
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
