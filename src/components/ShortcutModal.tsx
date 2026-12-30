import { useEffect, useState, FormEvent } from 'react';
import { X } from 'lucide-react';
import { AppShortcut, ShortcutCategory, ShortcutIconKey } from '../data/shortcuts';
import { validateShortcutInput } from '../utils/launcherLogic';
import { ICON_OPTIONS, IconGlyph } from './IconGlyph';

interface ShortcutModalProps {
  isOpen: boolean;
  editing: AppShortcut | null;
  onClose: () => void;
  onSave: (shortcut: Omit<AppShortcut, 'id'> & { id?: string }) => void;
}

const CATEGORY_OPTIONS: { id: Exclude<ShortcutCategory, 'all' | 'pinned'>; label: string }[] = [
  { id: 'work', label: 'งาน & เรียน' },
  { id: 'media', label: 'สื่อ & อ่าน' },
  { id: 'comms', label: 'สื่อสาร' },
  { id: 'tools', label: 'เครื่องมือ' },
];

export function ShortcutModal({ isOpen, editing, onClose, onSave }: ShortcutModalProps) {
  const [name, setName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<Exclude<ShortcutCategory, 'all' | 'pinned'>>('tools');
  const [icon, setIcon] = useState<ShortcutIconKey>('globe');
  const [pinned, setPinned] = useState(true);
  const [aliasesText, setAliasesText] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editing) {
      setName(editing.name);
      setSubtitle(editing.subtitle);
      setUrl(editing.url);
      setCategory(editing.category);
      setIcon(editing.icon);
      setPinned(editing.pinned);
      setAliasesText(editing.aliases.join(', '));
    } else {
      setName('');
      setSubtitle('');
      setUrl('');
      setCategory('tools');
      setIcon('globe');
      setPinned(true);
      setAliasesText('');
    }
    setError(null);
  }, [isOpen, editing]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const check = validateShortcutInput(name, url);
    if (!check.ok || !check.normalizedUrl) {
      setError(check.error ?? 'ข้อมูลไม่ถูกต้อง');
      return;
    }

    const aliases = aliasesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onSave({
      id: editing?.id,
      name: name.trim(),
      subtitle: subtitle.trim() || 'ทางลัดกำหนดเอง',
      url: check.normalizedUrl,
      category,
      icon,
      pinned,
      aliases,
      isCustom: true,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcut-modal-title"
    >
      <div className="w-full max-w-lg rounded-t-xl border border-[#D7D5CE] bg-[#F8F7F3] p-5 text-[#171917] sm:rounded-lg dark:border-[#2C312D] dark:bg-[#181B19] dark:text-[#EAEBE6]">
        <div className="mb-4 flex items-center justify-between gap-4 border-b border-[#E2E0D8] pb-3 dark:border-[#262B27]">
          <h2 id="shortcut-modal-title" className="text-lg font-semibold">
            {editing ? 'แก้ไขทางลัดแอป' : 'เพิ่มทางลัดแอปใหม่'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-md text-[#555B54] transition-colors hover:bg-[#E7E5DD] hover:text-[#171917] dark:text-[#A3A9A1] dark:hover:bg-[#232824] dark:hover:text-[#EAEBE6]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <p
              role="alert"
              className="rounded-md border border-[#C95848] bg-[#C95848]/10 px-3 py-2 text-sm text-[#A53C2D] dark:text-[#F09A8D]"
            >
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sc-name" className="mb-1.5 block text-sm font-medium text-[#3F453E] dark:text-[#C5CBC3]">
                ชื่อทางลัด
              </label>
              <input
                id="sc-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="เช่น Notion, Line, Canva"
                className="min-h-[44px] w-full rounded-md border border-[#CFCDBB] bg-white px-3 text-sm text-[#171917] placeholder:text-[#7F867D] focus:border-[#D99B26] focus:outline-none focus:ring-1 focus:ring-[#D99B26] dark:border-[#2F3530] dark:bg-[#111312] dark:text-[#EAEBE6]"
              />
            </div>

            <div>
              <label htmlFor="sc-category" className="mb-1.5 block text-sm font-medium text-[#3F453E] dark:text-[#C5CBC3]">
                หมวดหมู่
              </label>
              <select
                id="sc-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as Exclude<ShortcutCategory, 'all' | 'pinned'>)}
                className="min-h-[44px] w-full rounded-md border border-[#CFCDBB] bg-white px-3 text-sm text-[#171917] focus:border-[#D99B26] focus:outline-none focus:ring-1 focus:ring-[#D99B26] dark:border-[#2F3530] dark:bg-[#111312] dark:text-[#EAEBE6]"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="sc-url" className="mb-1.5 block text-sm font-medium text-[#3F453E] dark:text-[#C5CBC3]">
              ลิงก์เว็บไซต์ หรือ Android intent://
            </label>
            <input
              id="sc-url"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://notion.so"
              className="font-mono-data min-h-[44px] w-full rounded-md border border-[#CFCDBB] bg-white px-3 text-sm text-[#171917] placeholder:text-[#7F867D] focus:border-[#D99B26] focus:outline-none focus:ring-1 focus:ring-[#D99B26] dark:border-[#2F3530] dark:bg-[#111312] dark:text-[#EAEBE6]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sc-subtitle" className="mb-1.5 block text-sm font-medium text-[#3F453E] dark:text-[#C5CBC3]">
                คำอธิบายสั้น (ไม่บังคับ)
              </label>
              <input
                id="sc-subtitle"
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="เช่น จดเลคเชอร์"
                className="min-h-[44px] w-full rounded-md border border-[#CFCDBB] bg-white px-3 text-sm text-[#171917] placeholder:text-[#7F867D] focus:border-[#D99B26] focus:outline-none focus:ring-1 focus:ring-[#D99B26] dark:border-[#2F3530] dark:bg-[#111312] dark:text-[#EAEBE6]"
              />
            </div>

            <div>
              <label htmlFor="sc-aliases" className="mb-1.5 block text-sm font-medium text-[#3F453E] dark:text-[#C5CBC3]">
                คำค้นหาเสริม (คั่นด้วย ,)
              </label>
              <input
                id="sc-aliases"
                type="text"
                value={aliasesText}
                onChange={(e) => setAliasesText(e.target.value)}
                placeholder="เช่น note, งาน"
                className="min-h-[44px] w-full rounded-md border border-[#CFCDBB] bg-white px-3 text-sm text-[#171917] placeholder:text-[#7F867D] focus:border-[#D99B26] focus:outline-none focus:ring-1 focus:ring-[#D99B26] dark:border-[#2F3530] dark:bg-[#111312] dark:text-[#EAEBE6]"
              />
            </div>
          </div>

          <div>
            <span className="mb-2 block text-sm font-medium text-[#3F453E] dark:text-[#C5CBC3]">
              เลือกไอคอน
            </span>
            <div className="grid grid-cols-6 gap-2">
              {ICON_OPTIONS.map((opt) => {
                const selected = icon === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setIcon(opt.key)}
                    aria-label={`ไอคอน${opt.label}`}
                    aria-pressed={selected}
                    className={`flex min-h-[44px] cursor-pointer items-center justify-center rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B26] ${
                      selected
                        ? 'border-[#D99B26] bg-[#D99B26]/15 text-[#B87A14] dark:text-[#D99B26]'
                        : 'border-[#E2E0D8] bg-white text-[#555B54] hover:border-[#B9B6A8] dark:border-[#262B27] dark:bg-[#111312] dark:text-[#A3A9A1] dark:hover:border-[#3D443E]'
                    }`}
                  >
                    <IconGlyph name={opt.key} className="h-5 w-5" />
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-sm text-[#3F453E] dark:text-[#C5CBC3]">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
              className="h-5 w-5 accent-[#D99B26]"
            />
            <span>ปักหมุดไว้ในหมวดปักหมุดบนหน้าหลัก</span>
          </label>

          <div className="flex items-center justify-end gap-3 border-t border-[#E2E0D8] pt-4 dark:border-[#262B27]">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] cursor-pointer rounded-md border border-[#CFCDBB] px-4 text-sm font-medium text-[#3F453E] transition-colors hover:bg-[#E7E5DD] dark:border-[#2F3530] dark:text-[#C5CBC3] dark:hover:bg-[#232824]"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="min-h-[44px] cursor-pointer rounded-md bg-[#D99B26] px-5 text-sm font-semibold text-[#111312] transition-colors hover:bg-[#E5AA38]"
            >
              {editing ? 'บันทึกการแก้ไข' : 'เพิ่มทางลัด'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
