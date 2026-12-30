import {
  BookOpen,
  Download,
  LayoutGrid,
  Map as MapIcon,
  NotebookPen,
  Plus,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';

export type AppView = 'launcher' | 'map' | 'debloat' | 'tuner' | 'notes' | 'guide';

interface TopBarProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  canInstall: boolean;
  onInstall: () => void;
  onAddShortcut: () => void;
}

const NAV_ITEMS: { id: AppView; label: string; shortLabel: string; icon: typeof LayoutGrid }[] = [
  { id: 'launcher', label: 'หน้าหลัก', shortLabel: 'หลัก', icon: LayoutGrid },
  { id: 'map', label: 'แผนที่', shortLabel: 'แผนที่', icon: MapIcon },
  { id: 'debloat', label: 'ล้างขยะ', shortLabel: 'ล้างขยะ', icon: Trash2 },
  { id: 'tuner', label: 'จูนระบบ', shortLabel: 'จูน', icon: SlidersHorizontal },
  { id: 'notes', label: 'โน้ตเร็ว', shortLabel: 'โน้ต', icon: NotebookPen },
  { id: 'guide', label: 'คู่มือ', shortLabel: 'คู่มือ', icon: BookOpen },
];

export function TopBar({
  activeView,
  onChangeView,
  canInstall,
  onInstall,
  onAddShortcut,
}: TopBarProps) {
  return (
    <>
      {/* Desktop / Tablet Top Bar (strict 3-zone contract) */}
      <header className="sticky top-0 z-30 border-b border-[#D7D5CE] bg-[#F2F1EC]/95 backdrop-blur-sm dark:border-[#262B27] dark:bg-[#111312]/95">
        <div className="mx-auto flex h-13 max-w-7xl items-center justify-between gap-8 px-4 sm:h-14 sm:px-6">
          {/* Zone 1: Single wordmark */}
          <button
            type="button"
            onClick={() => onChangeView('launcher')}
            className="font-display shrink-0 cursor-pointer whitespace-nowrap text-2xl font-bold tracking-[0.06em] text-[#171917] transition-colors hover:text-[#B87A14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B26] dark:text-[#EAEBE6] dark:hover:text-[#D99B26]"
          >
            PAD OPS
          </button>

          {/* Zone 2: Clean single-line text nav links */}
          <nav
            aria-label="เมนูหลัก"
            className="hidden items-center gap-6 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => onChangeView(item.id)}
                  className={`relative shrink-0 cursor-pointer whitespace-nowrap py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B26] ${
                    isActive
                      ? 'text-[#B87A14] dark:text-[#D99B26]'
                      : 'text-[#555B54] hover:text-[#171917] dark:text-[#A3A9A1] dark:hover:text-[#EAEBE6]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute right-0 -bottom-[15px] left-0 h-[2px] bg-[#B87A14] dark:bg-[#D99B26]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex shrink-0 items-center">
            {canInstall ? (
              <button
                type="button"
                onClick={onInstall}
                className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-md bg-[#D99B26] px-3.5 py-1.5 text-sm font-semibold text-[#111312] transition-colors hover:bg-[#E5AA38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B26] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F2F1EC] sm:min-h-[40px] sm:px-4 dark:focus-visible:ring-offset-[#111312]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                ติดตั้งแอป
              </button>
            ) : (
              <button
                type="button"
                onClick={onAddShortcut}
                className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md bg-[#D99B26] px-3.5 py-1.5 text-sm font-semibold text-[#111312] transition-colors hover:bg-[#E5AA38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B26] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F2F1EC] sm:min-h-[40px] sm:px-4 dark:focus-visible:ring-offset-[#111312]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                เพิ่มทางลัด
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar (thumb-zone, compact height) */}
      <nav
        aria-label="เมนูด้านล่าง"
        className="pb-safe fixed right-0 bottom-0 left-0 z-40 grid grid-cols-6 border-t border-[#D7D5CE] bg-[#F2F1EC]/95 backdrop-blur-sm md:hidden dark:border-[#262B27] dark:bg-[#111312]/95"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onChangeView(item.id)}
              className={`flex min-h-[54px] cursor-pointer flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D99B26] ${
                isActive
                  ? 'text-[#B87A14] dark:text-[#D99B26]'
                  : 'text-[#555B54] dark:text-[#A3A9A1]'
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="whitespace-nowrap">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
