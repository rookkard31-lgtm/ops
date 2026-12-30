import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Moon,
  NotebookPen,
  Pencil,
  Pin,
  Plus,
  Search,
  Sun,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { AppShortcut, SHORTCUT_CATEGORIES, ShortcutCategory } from '../data/shortcuts';
import { filterShortcuts, formatThaiDateTime } from '../utils/launcherLogic';
import { RealDeviceInfo } from '../hooks/useDeviceInfo';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { IconGlyph } from './IconGlyph';
import { AppView } from './TopBar';

const TOPO_BG_PATH = '/src/assets/images/tactical_topo_bg_1798626329029.jpg';

interface LauncherViewProps {
  shortcuts: AppShortcut[];
  debloatDoneCount: number;
  debloatTotalCount: number;
  estimatedReclaimedMb: number;
  estimatedSelectedMb: number;
  theme: 'dark' | 'light';
  perfLite: boolean;
  showTopoWallpaper: boolean;
  deviceInfo: RealDeviceInfo;
  onToggleTheme: () => void;
  onTogglePerfLite: () => void;
  onTogglePin: (id: string) => void;
  onEditShortcut: (shortcut: AppShortcut) => void;
  onDeleteShortcut: (id: string) => void;
  onOpenAddModal: () => void;
  onNavigate: (view: AppView) => void;
}

export function LauncherView({
  shortcuts,
  debloatDoneCount,
  debloatTotalCount,
  estimatedReclaimedMb,
  estimatedSelectedMb,
  theme,
  perfLite,
  showTopoWallpaper,
  deviceInfo,
  onToggleTheme,
  onTogglePerfLite,
  onTogglePin,
  onEditShortcut,
  onDeleteShortcut,
  onOpenAddModal,
  onNavigate,
}: LauncherViewProps) {
  const [now, setNow] = useState(() => new Date());
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ShortcutCategory>('all');
  const [topoFailed, setTopoFailed] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const isOnline = useOnlineStatus();

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const dt = useMemo(() => formatThaiDateTime(now), [now]);

  const filtered = useMemo(
    () => filterShortcuts(shortcuts, query, category),
    [shortcuts, query, category]
  );

  const pinnedCount = useMemo(
    () => shortcuts.filter((s) => s.pinned).length,
    [shortcuts]
  );

  const openShortcut = (url: string) => {
    if (url.startsWith('intent://')) {
      window.location.href = url;
      return;
    }
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.click();
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 pt-5 pb-24 sm:px-6 md:pb-12">
      {/* Tactical Hero Deck */}
      <section className="relative overflow-hidden rounded-lg border border-[#D7D5CE] bg-[#181B19] text-[#EAEBE6] dark:border-[#2A2F2B] dark:bg-[#151816]">
        {showTopoWallpaper && !topoFailed && (
          <img
            src={TOPO_BG_PATH}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setTopoFailed(true)}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#111312]/95 via-[#111312]/80 to-[#111312]/55"
        />

        <div className="relative flex flex-col justify-between gap-6 p-5 sm:p-7 lg:flex-row lg:items-end">
          {/* Clock & Real Device Metadata */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 className="font-display tabular-nums text-[clamp(3.25rem,7vw,5.25rem)] leading-none font-bold tracking-[0.02em] text-[#EAEBE6]">
                {dt.time}
              </h1>
              <span className="font-mono-data text-xl text-[#D99B26]">
                :{dt.seconds}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#C4C9C1]">
              <span>{dt.date}</span>
              <span aria-hidden="true" className="text-[#697067]">·</span>
              <span>Redmi Pad 2 (6GB)</span>
              <span aria-hidden="true" className="text-[#697067]">·</span>
              <span>{isOnline ? 'ออนไลน์' : 'ออฟไลน์'}</span>
              {deviceInfo.batteryPercent !== null && (
                <>
                  <span aria-hidden="true" className="text-[#697067]">·</span>
                  <span className="tabular-nums">
                    แบต {deviceInfo.batteryPercent}%{deviceInfo.charging ? ' (กำลังชาร์จ)' : ''}
                  </span>
                </>
              )}
              {deviceInfo.deviceMemoryGb !== null && (
                <>
                  <span aria-hidden="true" className="text-[#697067]">·</span>
                  <span className="tabular-nums">แรมที่รายงาน {deviceInfo.deviceMemoryGb}GB</span>
                </>
              )}
            </div>
          </div>

          {/* Utility Controls & Quick Jump */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onTogglePerfLite}
              aria-pressed={perfLite}
              className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B26] ${
                perfLite
                  ? 'border-[#D99B26] bg-[#D99B26] text-[#111312]'
                  : 'border-[#383F39] bg-[#1D211E]/90 text-[#EAEBE6] hover:border-[#555E56]'
              }`}
            >
              <Zap className="h-4 w-4" aria-hidden="true" />
              {perfLite ? 'โหมดเบา: เปิด' : 'โหมดเบา'}
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'สลับเป็นโหมดกลางวัน' : 'สลับเป็นโหมดกลางคืน'}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border border-[#383F39] bg-[#1D211E]/90 px-3.5 text-sm font-medium text-[#EAEBE6] transition-colors hover:border-[#555E56] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B26]"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4 text-[#D99B26]" aria-hidden="true" />
                  <span>กลางวัน</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-[#D99B26]" aria-hidden="true" />
                  <span>กลางคืน</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={deviceInfo.toggleFullscreen}
              aria-label={deviceInfo.isFullscreen ? 'ออกจากเต็มจอ' : 'เปิดโหมดเต็มจอ'}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border border-[#383F39] bg-[#1D211E]/90 px-3.5 text-sm font-medium text-[#EAEBE6] transition-colors hover:border-[#555E56] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B26]"
            >
              {deviceInfo.isFullscreen ? (
                <>
                  <Minimize2 className="h-4 w-4" aria-hidden="true" />
                  <span>ย่อจอ</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-4 w-4" aria-hidden="true" />
                  <span>เต็มจอ</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Clean Unboxed Status Strip inside Hero Footer */}
        <div className="relative grid grid-cols-2 divide-x divide-[#2A2F2B] border-t border-[#2A2F2B] bg-[#121513]/90 sm:grid-cols-4">
          <div className="px-5 py-3">
            <p className="text-xs text-[#9AA198]">ทางลัดทั้งหมด</p>
            <p className="font-mono-data mt-0.5 text-lg font-medium text-[#EAEBE6]">
              {shortcuts.length} <span className="text-xs font-normal text-[#9AA198]">รายการ</span>
            </p>
          </div>
          <div className="px-5 py-3">
            <p className="text-xs text-[#9AA198]">ปักหมุดใช้งานบ่อย</p>
            <p className="font-mono-data mt-0.5 text-lg font-medium text-[#EAEBE6]">
              {pinnedCount} <span className="text-xs font-normal text-[#9AA198]">แอป</span>
            </p>
          </div>
          <div className="border-t border-[#2A2F2B] px-5 py-3 sm:border-t-0">
            <p className="text-xs text-[#9AA198]">ความคืบหน้าล้างขยะ</p>
            <p className="font-mono-data mt-0.5 text-lg font-medium text-[#EAEBE6]">
              {debloatDoneCount}/{debloatTotalCount}{' '}
              <span className="text-xs font-normal text-[#9AA198]">แพ็กเกจ</span>
            </p>
          </div>
          <div className="border-t border-[#2A2F2B] px-5 py-3 sm:border-t-0">
            <p className="text-xs text-[#9AA198]">
              {debloatDoneCount > 0 ? 'ประมาณการแรมที่คืนแล้ว' : 'แรมที่เลือกคืน (โดยประมาณ)'}
            </p>
            <p className="font-mono-data mt-0.5 text-lg font-medium text-[#D99B26]">
              {debloatDoneCount > 0 ? estimatedReclaimedMb : estimatedSelectedMb}{' '}
              <span className="text-xs font-normal text-[#9AA198]">MB</span>
            </p>
          </div>
        </div>
      </section>

      {/* Quick Action Bar: Tactical Map, Debloat & Notes */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('map')}
          className="group flex min-h-[72px] cursor-pointer items-center justify-between gap-4 rounded-lg border border-[#D99B26]/60 bg-white px-5 py-4 text-left transition-colors hover:border-[#D99B26] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B26] dark:border-[#D99B26]/40 dark:bg-[#181B19] dark:hover:border-[#D99B26]"
        >
          <div className="flex items-center gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#D99B26]/15 text-[#B87A14] dark:text-[#D99B26]">
              <MapIcon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[#171917] dark:text-[#EAEBE6]">
                แผนที่ยุทธวิธี (SWAT)
              </h2>
              <p className="mt-0.5 text-sm text-[#5C625B] dark:text-[#A3A9A1]">
                วางหมุดทีม แนวเข้าตี โซนควบคุม บนภาพดาวเทียมจริง
              </p>
            </div>
          </div>
          <ArrowUpRight className="h-5 w-5 shrink-0 text-[#7A8078] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#D99B26]" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('debloat')}
          className="group flex min-h-[72px] cursor-pointer items-center justify-between gap-4 rounded-lg border border-[#D7D5CE] bg-white px-5 py-4 text-left transition-colors hover:border-[#B87A14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B26] dark:border-[#262B27] dark:bg-[#181B19] dark:hover:border-[#D99B26]"
        >
          <div className="flex items-center gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#D99B26]/15 text-[#B87A14] dark:text-[#D99B26]">
              <Trash2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[#171917] dark:text-[#EAEBE6]">
                ล้างขยะและถอนแอป HyperOS
              </h2>
              <p className="mt-0.5 text-sm text-[#5C625B] dark:text-[#A3A9A1]">
                สร้างคำสั่ง ADB / Shizuku ลบโฆษณา MSA และบริการกินแรม
              </p>
            </div>
          </div>
          <ArrowUpRight className="h-5 w-5 shrink-0 text-[#7A8078] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#D99B26]" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('notes')}
          className="group flex min-h-[72px] cursor-pointer items-center justify-between gap-4 rounded-lg border border-[#D7D5CE] bg-white px-5 py-4 text-left transition-colors hover:border-[#B87A14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B26] dark:border-[#262B27] dark:bg-[#181B19] dark:hover:border-[#D99B26]"
        >
          <div className="flex items-center gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#D99B26]/15 text-[#B87A14] dark:text-[#D99B26]">
              <NotebookPen className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[#171917] dark:text-[#EAEBE6]">
                โน้ตเร็วและตัวจับเวลาโฟกัส
              </h2>
              <p className="mt-0.5 text-sm text-[#5C625B] dark:text-[#A3A9A1]">
                จดข้อความออฟไลน์บันทึกอัตโนมัติ พร้อมจับเวลาทำงาน
              </p>
            </div>
          </div>
          <ArrowUpRight className="h-5 w-5 shrink-0 text-[#7A8078] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#D99B26]" aria-hidden="true" />
        </button>
      </section>

      {/* Search & Filter Toolbar */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#788076]"
              aria-hidden="true"
            />
            <label htmlFor="launcher-search" className="sr-only">
              ค้นหาแอปหรือทางลัด
            </label>
            <input
              ref={searchInputRef}
              id="launcher-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาทางลัด (กด / เพื่อค้นหาไว)..."
              className="min-h-[46px] w-full rounded-md border border-[#CFCDBB] bg-white pr-10 pl-10 text-sm text-[#171917] placeholder:text-[#788076] focus:border-[#D99B26] focus:outline-none focus:ring-1 focus:ring-[#D99B26] dark:border-[#2A2F2B] dark:bg-[#181B19] dark:text-[#EAEBE6]"
            />
            {query && (
              <button
                type="button"
                aria-label="ล้างคำค้นหา"
                onClick={() => setQuery('')}
                className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-[#788076] hover:text-[#171917] dark:hover:text-[#EAEBE6]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label="หมวดหมู่ทางลัด"
            className="scrollbar-thin flex items-center gap-1 overflow-x-auto rounded-md border border-[#D7D5CE] bg-[#E8E6DF] p-1 dark:border-[#262B27] dark:bg-[#181B19]"
          >
            {SHORTCUT_CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat.id)}
                  className={`min-h-[38px] shrink-0 cursor-pointer whitespace-nowrap rounded px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B26] ${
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
        </div>

        {/* Shortcut Grid */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#CFCDBB] bg-white/60 px-6 py-14 text-center dark:border-[#2A2F2B] dark:bg-[#181B19]/60">
            <p className="text-base font-medium text-[#171917] dark:text-[#EAEBE6]">
              ไม่พบทางลัดที่ตรงกับคำค้นหา
            </p>
            <p className="mt-1 text-sm text-[#5C625B] dark:text-[#A3A9A1]">
              ลองเปลี่ยนหมวดหมู่หรือเพิ่มทางลัดใหม่ด้วยตัวเอง
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              {(query || category !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setCategory('all');
                  }}
                  className="min-h-[44px] cursor-pointer rounded-md border border-[#CFCDBB] px-4 text-sm font-medium text-[#171917] hover:bg-[#E7E5DD] dark:border-[#2F3530] dark:text-[#EAEBE6] dark:hover:bg-[#232824]"
                >
                  ล้างตัวกรอง
                </button>
              )}
              <button
                type="button"
                onClick={onOpenAddModal}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md bg-[#D99B26] px-4 text-sm font-semibold text-[#111312] hover:bg-[#E5AA38]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                เพิ่มทางลัดใหม่
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="group relative flex min-h-[124px] flex-col justify-between rounded-lg border border-[#D7D5CE] bg-white p-4 transition-colors hover:border-[#B87A14] dark:border-[#262B27] dark:bg-[#181B19] dark:hover:border-[#D99B26]"
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => openShortcut(item.url)}
                    aria-label={`เปิด ${item.name}`}
                    className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-md bg-[#F2F1EC] text-[#171917] transition-colors group-hover:bg-[#D99B26] group-hover:text-[#111312] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B26] dark:bg-[#222723] dark:text-[#EAEBE6]"
                  >
                    <IconGlyph name={item.icon} className="h-5 w-5" />
                  </button>

                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => onTogglePin(item.id)}
                      aria-label={item.pinned ? `เลิกปักหมุด ${item.name}` : `ปักหมุด ${item.name}`}
                      aria-pressed={item.pinned}
                      className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B26] ${
                        item.pinned
                          ? 'text-[#B87A14] dark:text-[#D99B26]'
                          : 'text-[#8C928A] hover:bg-[#F2F1EC] hover:text-[#171917] dark:hover:bg-[#252A26] dark:hover:text-[#EAEBE6]'
                      }`}
                    >
                      <Pin
                        className={`h-3.5 w-3.5 ${item.pinned ? '' : 'opacity-35 group-hover:opacity-80'}`}
                        aria-hidden="true"
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => onEditShortcut(item)}
                      aria-label={`แก้ไข ${item.name}`}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded text-[#8C928A] transition-colors hover:bg-[#F2F1EC] hover:text-[#171917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B26] dark:hover:bg-[#252A26] dark:hover:text-[#EAEBE6]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    {item.isCustom && (
                      <button
                        type="button"
                        onClick={() => onDeleteShortcut(item.id)}
                        aria-label={`ลบ ${item.name}`}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded text-[#8C928A] transition-colors hover:bg-[#C95848]/15 hover:text-[#C95848] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C95848]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openShortcut(item.url)}
                  className="mt-3 block w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B26]"
                >
                  <div className="truncate text-sm font-semibold text-[#171917] dark:text-[#EAEBE6]">
                    {item.name}
                  </div>
                  <div className="mt-0.5 truncate text-xs text-[#646A63] dark:text-[#98A096]">
                    {item.subtitle}
                  </div>
                </button>
              </div>
            ))}

            {/* Quick Add Tile */}
            <button
              type="button"
              onClick={onOpenAddModal}
              className="flex min-h-[124px] cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[#CFCDBB] bg-transparent p-4 text-sm font-medium text-[#5C625B] transition-colors hover:border-[#B87A14] hover:text-[#B87A14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B26] dark:border-[#323833] dark:text-[#A3A9A1] dark:hover:border-[#D99B26] dark:hover:text-[#D99B26]"
            >
              <Plus className="h-6 w-6" aria-hidden="true" />
              <span>เพิ่มทางลัด</span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
