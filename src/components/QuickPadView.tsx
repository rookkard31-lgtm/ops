import { FormEvent, useEffect, useState } from 'react';
import {
  Check,
  Download,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { formatTimer } from '../utils/launcherLogic';

export interface QuickTask {
  id: string;
  text: string;
  done: boolean;
}

interface QuickPadViewProps {
  note: string;
  onChangeNote: (next: string) => void;
  tasks: QuickTask[];
  onChangeTasks: (next: QuickTask[]) => void;
}

const TIMER_PRESETS = [
  { label: '15 นาที', seconds: 15 * 60 },
  { label: '25 นาที', seconds: 25 * 60 },
  { label: '45 นาที', seconds: 45 * 60 },
  { label: '60 นาที', seconds: 60 * 60 },
];

export function QuickPadView({
  note,
  onChangeNote,
  tasks,
  onChangeTasks,
}: QuickPadViewProps) {
  const [selectedPreset, setSelectedPreset] = useState(25 * 60);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [newTask, setNewTask] = useState('');
  const [confirmClearNote, setConfirmClearNote] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const selectTimerPreset = (seconds: number) => {
    setSelectedPreset(seconds);
    setRemaining(seconds);
    setRunning(false);
    setFinished(false);
  };

  const resetTimer = () => {
    setRemaining(selectedPreset);
    setRunning(false);
    setFinished(false);
  };

  const downloadNote = () => {
    const blob = new Blob([note], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pad-ops-note-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddTask = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = newTask.trim();
    if (!trimmed) return;
    onChangeTasks([
      { id: `t-${Date.now()}`, text: trimmed, done: false },
      ...tasks,
    ]);
    setNewTask('');
  };

  const toggleTask = (id: string) => {
    onChangeTasks(
      tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const deleteTask = (id: string) => {
    onChangeTasks(tasks.filter((t) => t.id !== id));
  };

  const doneCount = tasks.filter((t) => t.done).length;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 pt-6 pb-24 sm:px-6 md:pb-12">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#171917] sm:text-3xl dark:text-[#EAEBE6]">
          โน้ตเร็วและตัวจับเวลาโฟกัส
        </h1>
        <p className="mt-1 text-sm text-[#5C625B] dark:text-[#A3A9A1]">
          บันทึกข้อมูลทั้งหมดลงในเครื่องอัตโนมัติ ใช้งานได้แม้ออฟไลน์
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Field Scratchpad */}
        <section className="flex flex-col space-y-3 rounded-lg border border-[#D7D5CE] bg-white p-5 lg:col-span-7 dark:border-[#262B27] dark:bg-[#181B19]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[#171917] dark:text-[#EAEBE6]">
                กระดาษทดด่วน
              </h2>
              <p className="font-mono-data text-xs text-[#646A63] dark:text-[#98A096]">
                {note.length} ตัวอักษร · บันทึกอัตโนมัติ
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!note}
                onClick={downloadNote}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-[#CFCDBB] px-3 text-xs font-medium text-[#171917] hover:border-[#B87A14] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#2F3530] dark:text-[#EAEBE6]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                โหลด .txt
              </button>
              {confirmClearNote ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onChangeNote('');
                      setConfirmClearNote(false);
                    }}
                    className="min-h-[38px] cursor-pointer rounded-md bg-[#C95848] px-3 text-xs font-semibold text-white"
                  >
                    ล้าง
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearNote(false)}
                    className="min-h-[38px] cursor-pointer rounded-md border border-[#CFCDBB] px-2.5 text-xs dark:border-[#2F3530]"
                  >
                    ยกเลิก
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!note}
                  onClick={() => setConfirmClearNote(true)}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-[#CFCDBB] px-3 text-xs font-medium text-[#A93C2C] hover:border-[#C95848] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#2F3530] dark:text-[#E27464]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ล้างโน้ต
                </button>
              )}
            </div>
          </div>

          <label htmlFor="field-scratchpad" className="sr-only">
            ช่องพิมพ์โน้ตเร็ว
          </label>
          <textarea
            id="field-scratchpad"
            value={note}
            onChange={(e) => onChangeNote(e.target.value)}
            placeholder="จดลิงก์ รายการที่ต้องทำ หรือข้อมูลสั้นๆ ได้ที่นี่..."
            className="scrollbar-thin min-h-[320px] w-full flex-1 resize-y rounded-md border border-[#CFCDBB] bg-[#F8F7F3] p-4 text-sm leading-relaxed text-[#171917] placeholder:text-[#7F867D] focus:border-[#D99B26] focus:outline-none focus:ring-1 focus:ring-[#D99B26] dark:border-[#2A2F2B] dark:bg-[#111312] dark:text-[#EAEBE6]"
          />
        </section>

        {/* Right Column: Focus Timer & Checklist */}
        <div className="space-y-6 lg:col-span-5">
          {/* Focus Timer */}
          <section className="space-y-4 rounded-lg border border-[#D7D5CE] bg-white p-5 dark:border-[#262B27] dark:bg-[#181B19]">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#171917] dark:text-[#EAEBE6]">
                ตัวจับเวลาโฟกัส
              </h2>
              {finished && (
                <span role="status" className="text-xs font-semibold text-[#2E7D47] dark:text-[#6BBF7E]">
                  ครบเวลาแล้ว
                </span>
              )}
            </div>

            <div className="rounded-md border border-[#2A2F2B] bg-[#111312] py-7 text-center">
              <div
                aria-live="off"
                className="font-display tabular-nums text-6xl font-bold tracking-[0.04em] text-[#EAEBE6]"
              >
                {formatTimer(remaining)}
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {TIMER_PRESETS.map((preset) => (
                <button
                  key={preset.seconds}
                  type="button"
                  onClick={() => selectTimerPreset(preset.seconds)}
                  className={`min-h-[38px] cursor-pointer rounded-md border text-xs font-medium transition-colors ${
                    selectedPreset === preset.seconds
                      ? 'border-[#D99B26] bg-[#D99B26]/15 text-[#B87A14] dark:text-[#D99B26]'
                      : 'border-[#CFCDBB] text-[#5C625B] hover:border-[#B87A14] dark:border-[#2F3530] dark:text-[#A3A9A1]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setFinished(false);
                  if (remaining === 0) setRemaining(selectedPreset);
                  setRunning((r) => !r);
                }}
                className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#D99B26] px-4 text-sm font-semibold text-[#111312] hover:bg-[#E5AA38]"
              >
                {running ? (
                  <>
                    <Pause className="h-4 w-4" aria-hidden="true" />
                    หยุดชั่วคราว
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" aria-hidden="true" />
                    เริ่มจับเวลา
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={resetTimer}
                aria-label="รีเซ็ตตัวจับเวลา"
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[#CFCDBB] px-4 text-sm font-medium text-[#171917] hover:border-[#B87A14] dark:border-[#2F3530] dark:text-[#EAEBE6]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                รีเซ็ต
              </button>
            </div>
          </section>

          {/* Daily Checklist */}
          <section className="space-y-4 rounded-lg border border-[#D7D5CE] bg-white p-5 dark:border-[#262B27] dark:bg-[#181B19]">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#171917] dark:text-[#EAEBE6]">
                เช็กลิสต์งานสั้น
              </h2>
              <span className="font-mono-data text-xs text-[#646A63] dark:text-[#98A096]">
                เสร็จ {doneCount}/{tasks.length}
              </span>
            </div>

            <form onSubmit={handleAddTask} className="flex gap-2">
              <label htmlFor="new-task-input" className="sr-only">
                เพิ่มรายการเช็กลิสต์
              </label>
              <input
                id="new-task-input"
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="เพิ่มสิ่งที่ต้องทำ..."
                className="min-h-[42px] flex-1 rounded-md border border-[#CFCDBB] bg-[#F8F7F3] px-3 text-sm text-[#171917] placeholder:text-[#7F867D] focus:border-[#D99B26] focus:outline-none dark:border-[#2A2F2B] dark:bg-[#111312] dark:text-[#EAEBE6]"
              />
              <button
                type="submit"
                aria-label="เพิ่มรายการ"
                className="inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-md bg-[#D99B26] px-3.5 text-sm font-semibold text-[#111312] hover:bg-[#E5AA38]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            {tasks.length === 0 ? (
              <p className="py-4 text-center text-sm text-[#646A63] dark:text-[#98A096]">
                ยังไม่มีรายการ เพิ่มงานสั้นๆ ที่ต้องการทำวันนี้ได้เลย
              </p>
            ) : (
              <ul className="divide-y divide-[#E2E0D8] dark:divide-[#262B27]">
                {tasks.map((task) => (
                  <li key={task.id} className="flex items-center justify-between gap-2 py-2.5">
                    <button
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      className="flex min-h-[38px] flex-1 cursor-pointer items-center gap-3 text-left"
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                          task.done
                            ? 'border-[#D99B26] bg-[#D99B26] text-[#111312]'
                            : 'border-[#9FA59D] dark:border-[#49504A]'
                        }`}
                      >
                        {task.done && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      </span>
                      <span
                        className={`text-sm ${
                          task.done
                            ? 'line-through text-[#788076]'
                            : 'text-[#171917] dark:text-[#EAEBE6]'
                        }`}
                      >
                        {task.text}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      aria-label={`ลบรายการ ${task.text}`}
                      className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded text-[#8C928A] hover:bg-[#C95848]/15 hover:text-[#C95848]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
