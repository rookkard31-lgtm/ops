import { useEffect, useMemo, useState } from 'react';
import { AppShortcut, DEFAULT_SHORTCUTS } from './data/shortcuts';
import { REDMI_PAD_BLOATWARE, TUNING_TWEAKS } from './data/bloatware';
import {
  calculateSavings,
  getPresetPackageIds,
  parseBackupJson,
} from './utils/launcherLogic';
import { useLocalStorage } from './hooks/useLocalStorage';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useDeviceInfo } from './hooks/useDeviceInfo';
import { AppView, TopBar } from './components/TopBar';
import { LauncherView } from './components/LauncherView';
import { DebloatView } from './components/DebloatView';
import { TunerView } from './components/TunerView';
import { QuickPadView, QuickTask } from './components/QuickPadView';
import { GuideView } from './components/GuideView';
import { TacticalMapView } from './components/TacticalMapView';
import { ShortcutModal } from './components/ShortcutModal';
import { OfflineBanner } from './components/OfflineBanner';
import { TacticalPlan, createDefaultPlan } from './utils/tacticalMapMath';

const DEFAULT_TASKS: QuickTask[] = [
  { id: 'task-1', text: 'ปิด Memory Extension ในการตั้งค่า HyperOS', done: false },
  { id: 'task-2', text: 'เพิกถอนสิทธิ์ msa และ MiuiDaemon', done: false },
  { id: 'task-3', text: 'รันคำสั่งลบโฆษณาและล้างแคชแท็บเล็ต', done: false },
];

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('launcher');
  const [theme, setTheme] = useLocalStorage<'dark' | 'light'>('padops-theme', 'dark');
  const [perfLite, setPerfLite] = useLocalStorage<boolean>('padops-perf-lite', false);
  const [showTopoWallpaper, setShowTopoWallpaper] = useLocalStorage<boolean>('padops-topo', true);

  const [shortcuts, setShortcuts] = useLocalStorage<AppShortcut[]>(
    'padops-shortcuts',
    DEFAULT_SHORTCUTS
  );
  const [selectedBloatIds, setSelectedBloatIds] = useLocalStorage<string[]>(
    'padops-bloat-selected',
    getPresetPackageIds(REDMI_PAD_BLOATWARE, 'ads-tracking')
  );
  const [completedBloatIds, setCompletedBloatIds] = useLocalStorage<string[]>(
    'padops-bloat-done',
    []
  );
  const [enabledTweakIds, setEnabledTweakIds] = useLocalStorage<string[]>(
    'padops-tweaks-enabled',
    TUNING_TWEAKS.filter((t) => t.defaultEnabled).map((t) => t.id)
  );
  const [note, setNote] = useLocalStorage<string>('padops-note', '');
  const [tasks, setTasks] = useLocalStorage<QuickTask[]>('padops-tasks', DEFAULT_TASKS);
  const [tacticalPlans, setTacticalPlans] = useLocalStorage<TacticalPlan[]>(
    'padops-tactical-plans',
    [createDefaultPlan('แผนซ้อมปฏิบัติการ #1')]
  );
  const [activePlanId, setActivePlanId] = useLocalStorage<string>(
    'padops-active-plan-id',
    tacticalPlans[0]?.id ?? 'plan-default'
  );
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingShortcut, setEditingShortcut] = useState<AppShortcut | null>(null);

  const pwa = usePWAInstall();
  const deviceInfo = useDeviceInfo();

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#111312' : '#F2F1EC');
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-perf', perfLite ? 'lite' : 'normal');
  }, [perfLite]);

  const bloatStats = useMemo(
    () => calculateSavings(REDMI_PAD_BLOATWARE, selectedBloatIds, completedBloatIds),
    [selectedBloatIds, completedBloatIds]
  );

  const handleSaveShortcut = (payload: Omit<AppShortcut, 'id'> & { id?: string }) => {
    if (payload.id) {
      setShortcuts((prev) =>
        prev.map((s) => (s.id === payload.id ? { ...payload, id: s.id } : s))
      );
    } else {
      setShortcuts((prev) => [
        { ...payload, id: `custom-${Date.now()}` },
        ...prev,
      ]);
    }
  };

  const handleTogglePin = (id: string) => {
    setShortcuts((prev) =>
      prev.map((s) => (s.id === id ? { ...s, pinned: !s.pinned } : s))
    );
  };

  const handleDeleteShortcut = (id: string) => {
    setShortcuts((prev) => prev.filter((s) => s.id !== id));
  };

  const handleToggleCompletedBloat = (id: string) => {
    setCompletedBloatIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleMarkSelectedCompleted = () => {
    setCompletedBloatIds((prev) => Array.from(new Set([...prev, ...selectedBloatIds])));
  };

  const handleToggleTweak = (id: string) => {
    setEnabledTweakIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleExportBackup = () => {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      shortcuts,
      selectedBloatIds,
      completedBloatIds,
      enabledTweakIds,
      note,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pad-ops-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (rawJson: string) => {
    const parsed = parseBackupJson(rawJson);
    if (!parsed.ok) {
      return { ok: false, message: parsed.error };
    }
    if (parsed.data.shortcuts && parsed.data.shortcuts.length > 0) {
      setShortcuts(parsed.data.shortcuts);
    }
    if (parsed.data.selectedBloatIds) {
      setSelectedBloatIds(parsed.data.selectedBloatIds);
    }
    if (parsed.data.completedBloatIds) {
      setCompletedBloatIds(parsed.data.completedBloatIds);
    }
    if (parsed.data.enabledTweakIds) {
      setEnabledTweakIds(parsed.data.enabledTweakIds);
    }
    if (typeof parsed.data.note === 'string') {
      setNote(parsed.data.note);
    }
    return { ok: true, message: 'นำเข้าข้อมูลสำรองเรียบร้อยแล้ว' };
  };

  const handleUpdatePlan = (next: TacticalPlan) => {
    setTacticalPlans((prev) => prev.map((p) => (p.id === next.id ? next : p)));
  };

  const handleCreatePlan = (name: string) => {
    const created = createDefaultPlan(name);
    setTacticalPlans((prev) => [created, ...prev]);
    setActivePlanId(created.id);
  };

  const handleDeletePlan = (id: string) => {
    setTacticalPlans((prev) => {
      const remaining = prev.filter((p) => p.id !== id);
      if (remaining.length === 0) {
        const fallback = createDefaultPlan('แผนซ้อมปฏิบัติการ #1');
        setActivePlanId(fallback.id);
        return [fallback];
      }
      if (activePlanId === id) {
        setActivePlanId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleResetAll = () => {
    setShortcuts(DEFAULT_SHORTCUTS);
    setSelectedBloatIds(getPresetPackageIds(REDMI_PAD_BLOATWARE, 'ads-tracking'));
    setCompletedBloatIds([]);
    setEnabledTweakIds(TUNING_TWEAKS.filter((t) => t.defaultEnabled).map((t) => t.id));
    setNote('');
    setTasks(DEFAULT_TASKS);
    const freshPlan = createDefaultPlan('แผนซ้อมปฏิบัติการ #1');
    setTacticalPlans([freshPlan]);
    setActivePlanId(freshPlan.id);
    setTheme('dark');
    setPerfLite(false);
    setShowTopoWallpaper(true);
  };

  return (
    <div className="min-h-screen bg-[#F2F1EC] text-[#171917] dark:bg-[#111312] dark:text-[#EAEBE6]">
      {mapsQuotaExceeded && (
        <div className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900 shadow-sm md:text-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-amber-950 underline hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <TopBar
        activeView={activeView}
        onChangeView={setActiveView}
        canInstall={pwa.isInstallable && !pwa.isInstalled}
        onInstall={() => {
          pwa.install().catch(() => {});
        }}
        onAddShortcut={() => {
          setEditingShortcut(null);
          setModalOpen(true);
        }}
      />

      <main>
        {activeView === 'launcher' && (
          <LauncherView
            shortcuts={shortcuts}
            debloatDoneCount={bloatStats.completedCount}
            debloatTotalCount={bloatStats.totalPackages}
            estimatedReclaimedMb={bloatStats.completedRamMb}
            estimatedSelectedMb={bloatStats.selectedRamMb}
            theme={theme}
            perfLite={perfLite}
            showTopoWallpaper={showTopoWallpaper}
            deviceInfo={deviceInfo}
            onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            onTogglePerfLite={() => setPerfLite((prev) => !prev)}
            onTogglePin={handleTogglePin}
            onEditShortcut={(sc) => {
              setEditingShortcut(sc);
              setModalOpen(true);
            }}
            onDeleteShortcut={handleDeleteShortcut}
            onOpenAddModal={() => {
              setEditingShortcut(null);
              setModalOpen(true);
            }}
            onNavigate={setActiveView}
          />
        )}

        {activeView === 'map' && (
          <TacticalMapView
            plans={tacticalPlans}
            activePlanId={activePlanId}
            onSelectPlan={setActivePlanId}
            onUpdatePlan={handleUpdatePlan}
            onCreatePlan={handleCreatePlan}
            onDeletePlan={handleDeletePlan}
          />
        )}

        {activeView === 'debloat' && (
          <DebloatView
            selectedIds={selectedBloatIds}
            completedIds={completedBloatIds}
            onChangeSelectedIds={setSelectedBloatIds}
            onToggleCompleted={handleToggleCompletedBloat}
            onMarkSelectedCompleted={handleMarkSelectedCompleted}
            onClearCompleted={() => setCompletedBloatIds([])}
          />
        )}

        {activeView === 'tuner' && (
          <TunerView
            enabledTweakIds={enabledTweakIds}
            onToggleTweak={handleToggleTweak}
            theme={theme}
            perfLite={perfLite}
            showTopoWallpaper={showTopoWallpaper}
            onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            onTogglePerfLite={() => setPerfLite((prev) => !prev)}
            onToggleTopoWallpaper={() => setShowTopoWallpaper((prev) => !prev)}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onResetAll={handleResetAll}
          />
        )}

        {activeView === 'notes' && (
          <QuickPadView
            note={note}
            onChangeNote={setNote}
            tasks={tasks}
            onChangeTasks={setTasks}
          />
        )}

        {activeView === 'guide' && <GuideView />}
      </main>

      <ShortcutModal
        isOpen={modalOpen}
        editing={editingShortcut}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveShortcut}
      />

      <OfflineBanner />
    </div>
  );
}
