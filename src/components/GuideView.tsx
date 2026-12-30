import { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';

type GuideTab = 'shizuku' | 'adb' | 'launcher' | 'restore';

const TABS: { id: GuideTab; label: string }[] = [
  { id: 'shizuku', label: 'ไม่ใช้คอม (Shizuku + Canta)' },
  { id: 'adb', label: 'ผ่านคอม (ADB USB)' },
  { id: 'launcher', label: 'ลันเชอร์ & ติดตั้ง PWA' },
  { id: 'restore', label: 'กู้คืนฉุกเฉิน' },
];

const NATIVE_LAUNCHERS = [
  {
    name: 'Olauncher',
    style: 'มินิมอลตัวหนังสือล้วน',
    ram: 'เบามาก (~20MB)',
    url: 'https://play.google.com/store/apps/details?id=app.olauncher',
    note: 'ไม่มีไอคอนรก ไม่มีแอนิเมชันหนัก เข้ากับแนวแทคติคอลและประหยัดแรม 6GB ที่สุด',
  },
  {
    name: 'KISS Launcher',
    style: 'ค้นหาไวแบบโอเพนซอร์ส',
    ram: 'เบามาก (~15MB)',
    url: 'https://play.google.com/store/apps/details?id=fr.neamar.kiss',
    note: 'ไฟล์เล็กจิ๋ว พิมพ์ชื่อแอป 2 ตัวอักษรก็เปิดได้ทันที ไม่มีโฆษณา',
  },
  {
    name: 'Niagara Launcher',
    style: 'รายการแนวตั้งมือเดียว',
    ram: 'เบา (~40MB)',
    url: 'https://play.google.com/store/apps/details?id=bitpit.launcher',
    note: 'หน้าตาคลีน เสถียรสูง ลื่นมากบนหน้าจอ 11 นิ้ว',
  },
  {
    name: 'Lawnchair',
    style: 'คล้าย Pixel Launcher',
    ram: 'ปานกลาง (~60MB)',
    url: 'https://lawnchair.app/',
    note: 'ปรับกริดและไอคอนแท็บเล็ตได้ละเอียด โอเพนซอร์สไม่มีโฆษณา',
  },
];

export function GuideView() {
  const [tab, setTab] = useState<GuideTab>('shizuku');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyCmd = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 px-4 pt-6 pb-24 sm:px-6 md:pb-12">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#171917] sm:text-3xl dark:text-[#EAEBE6]">
          คู่มือติดตั้งและล้างขยะอย่างปลอดภัย
        </h1>
        <p className="mt-1 text-sm text-[#5C625B] dark:text-[#A3A9A1]">
          ทำได้จริงบน Redmi Pad 2 (HyperOS) ทั้งแบบไม่ใช้คอมพิวเตอร์และผ่านสาย USB
        </p>
      </div>

      {/* Tab Switcher */}
      <div
        role="tablist"
        aria-label="หมวดคู่มือ"
        className="scrollbar-thin flex items-center gap-1 overflow-x-auto rounded-md border border-[#D7D5CE] bg-[#E8E6DF] p-1 dark:border-[#262B27] dark:bg-[#181B19]"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap rounded px-3.5 text-sm font-medium transition-colors ${
              tab === t.id
                ? 'bg-white text-[#171917] dark:bg-[#272C28] dark:text-[#D99B26]'
                : 'text-[#555B54] hover:text-[#171917] dark:text-[#A3A9A1] dark:hover:text-[#EAEBE6]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'shizuku' && (
        <div className="divide-y divide-[#E2E0D8] rounded-lg border border-[#D7D5CE] bg-white dark:divide-[#262B27] dark:border-[#262B27] dark:bg-[#181B19]">
          <div className="space-y-2 p-5">
            <h2 className="text-base font-semibold text-[#171917] dark:text-[#EAEBE6]">
              01. เปิดโหมดนักพัฒนาบน Redmi Pad 2
            </h2>
            <p className="text-sm text-[#4A5049] dark:text-[#B5BBB3]">
              ไปที่ การตั้งค่า → เกี่ยวกับแท็บเล็ต → แตะคำว่า <strong>OS Version / เวอร์ชัน HyperOS</strong> ซ้ำๆ 7 ครั้งจนขึ้นว่าเปิดโหมดนักพัฒนาแล้ว
            </p>
          </div>
          <div className="space-y-2 p-5">
            <h2 className="text-base font-semibold text-[#171917] dark:text-[#EAEBE6]">
              02. เปิด Wireless Debugging และจับคู่ Shizuku
            </h2>
            <p className="text-sm text-[#4A5049] dark:text-[#B5BBB3]">
              ติดตั้งแอป <strong>Shizuku</strong> (ฟรีบน Play Store) จากนั้นเปิด Wi-Fi แล้วไปที่ การตั้งค่า → การตั้งค่าเพิ่มเติม → ตัวเลือกนักพัฒนา → เปิด <strong>การดีบักแบบไร้สาย (Wireless Debugging)</strong> และเปิด <strong>USB Debugging (Security settings)</strong> หากต้องการให้คำสั่งแก้ไขระบบทำงานได้
            </p>
          </div>
          <div className="space-y-2 p-5">
            <h2 className="text-base font-semibold text-[#171917] dark:text-[#EAEBE6]">
              03. ถอนขยะด้วย Canta หรือ Termux (ไม่ต้องใช้คอม)
            </h2>
            <p className="text-sm text-[#4A5049] dark:text-[#B5BBB3]">
              ลงแอปโอเพนซอร์ส <strong>Canta</strong> (เชื่อมต่อผ่าน Shizuku) แล้วนำชื่อแพ็กเกจจากแท็บ &ldquo;ล้างขยะ&rdquo; มาค้นหาและกดถอนได้ทันที หรือสลับตัวเลือกสคริปต์เป็น <strong>Shizuku / Termux</strong> แล้ววางรันได้เลย
            </p>
          </div>
        </div>
      )}

      {tab === 'adb' && (
        <div className="divide-y divide-[#E2E0D8] rounded-lg border border-[#D7D5CE] bg-white dark:divide-[#262B27] dark:border-[#262B27] dark:bg-[#181B19]">
          <div className="space-y-2 p-5">
            <h2 className="text-base font-semibold text-[#171917] dark:text-[#EAEBE6]">
              01. เตรียม Platform Tools บนคอมพิวเตอร์
            </h2>
            <p className="text-sm text-[#4A5049] dark:text-[#B5BBB3]">
              ดาวน์โหลด Android Platform Tools (ADB) จาก Google หรือใช้โปรแกรมเปิดฟรีอย่าง Universal Android Debloater Next Generation (UAD-ng)
            </p>
          </div>
          <div className="space-y-3 p-5">
            <h2 className="text-base font-semibold text-[#171917] dark:text-[#EAEBE6]">
              02. เสียบสาย USB และเช็กการเชื่อมต่อ
            </h2>
            <p className="text-sm text-[#4A5049] dark:text-[#B5BBB3]">
              เปิด USB Debugging บนแท็บเล็ต เสียบสายเข้าคอม แล้วพิมพ์คำสั่งนี้เพื่อยืนยันสิทธิ์ (กด Allow บนหน้าจอแท็บเล็ต)
            </p>
            <div className="flex items-center gap-2">
              <code className="font-mono-data flex-1 rounded-md border border-[#2A2F2B] bg-[#111312] px-3.5 py-2.5 text-sm text-[#EAEBE6]">
                adb devices
              </code>
              <button
                type="button"
                onClick={() => copyCmd('adb devices', 'adb-dev')}
                aria-label="คัดลอก adb devices"
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#CFCDBB] hover:border-[#B87A14] dark:border-[#2F3530]"
              >
                {copiedId === 'adb-dev' ? <Check className="h-4 w-4 text-[#6BBF7E]" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div className="space-y-2 p-5">
            <h2 className="text-base font-semibold text-[#171917] dark:text-[#EAEBE6]">
              03. รันไฟล์สคริปต์ .bat จากแท็บ &ldquo;ล้างขยะ&rdquo;
            </h2>
            <p className="text-sm text-[#4A5049] dark:text-[#B5BBB3]">
              เลือกชุดที่ต้องการในหน้าล้างขยะ กด <strong>โหลดไฟล์ .bat</strong> หรือคัดลอกทีละบรรทัดไปวางใน Command Prompt / Terminal จากนั้นรีสตาร์ทแท็บเล็ต 1 ครั้งจะเห็นความลื่นขึ้นชัดเจน
            </p>
          </div>
        </div>
      )}

      {tab === 'launcher' && (
        <div className="space-y-6">
          <div className="rounded-lg border border-[#D7D5CE] bg-white p-5 dark:border-[#262B27] dark:bg-[#181B19]">
            <h2 className="text-base font-semibold text-[#171917] dark:text-[#EAEBE6]">
              ติดตั้ง PAD OPS เป็นแอปหน้าจอหลัก (PWA เต็มจอ)
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4A5049] dark:text-[#B5BBB3]">
              เปิดลิงก์นี้ด้วย Chrome บน Redmi Pad 2 → แตะเมนูมุมขวาบน <strong>⋮</strong> → เลือก <strong>ติดตั้งแอป (Install app)</strong> หรือ <strong>เพิ่มลงในหน้าจอหลัก</strong> ตัวแอปจะทำงานเต็มจอแบบไม่มีแถบเบราว์เซอร์และเปิดได้แม้ไม่มีเน็ต
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-bold text-[#171917] dark:text-[#EAEBE6]">
              ลันเชอร์ Android ที่แนะนำใช้คู่กัน (ลื่นบนแรม 6GB)
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {NATIVE_LAUNCHERS.map((item) => (
                <a
                  key={item.name}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between gap-3 rounded-lg border border-[#D7D5CE] bg-white p-4 transition-colors hover:border-[#B87A14] dark:border-[#262B27] dark:bg-[#181B19] dark:hover:border-[#D99B26]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-semibold text-[#171917] dark:text-[#EAEBE6]">
                        {item.name}
                      </h3>
                      <ExternalLink className="h-4 w-4 text-[#788076] group-hover:text-[#D99B26]" aria-hidden="true" />
                    </div>
                    <p className="mt-0.5 text-xs text-[#646A63] dark:text-[#98A096]">
                      {item.style} · {item.ram}
                    </p>
                    <p className="mt-2 text-sm text-[#4A5049] dark:text-[#B5BBB3]">
                      {item.note}
                    </p>
                  </div>
                </a>
              ))}
            </div>
            <p className="text-xs text-[#646A63] dark:text-[#8E968C]">
              ข้อควรรู้ของ HyperOS: หากเปลี่ยนไปใช้ลันเชอร์อื่น Gesture ปัดหน้าจอแบบเต็มจออาจถูกปิดและกลับไปใช้ปุ่มนำทาง 3 ปุ่มแทน ซึ่งเป็นข้อจำกัดของ Xiaomi เอง (ใช้ Edge Gestures หรือปุ่ม 3 ปุ่มที่ไวและเสถียรกว่าได้)
            </p>
          </div>
        </div>
      )}

      {tab === 'restore' && (
        <div className="divide-y divide-[#E2E0D8] rounded-lg border border-[#D7D5CE] bg-white dark:divide-[#262B27] dark:border-[#262B27] dark:bg-[#181B19]">
          <div className="space-y-3 p-5">
            <h2 className="text-base font-semibold text-[#171917] dark:text-[#EAEBE6]">
              กู้คืนแอปใดแอปหนึ่งกลับมาทันที
            </h2>
            <p className="text-sm text-[#4A5049] dark:text-[#B5BBB3]">
              เพราะคำสั่งถอนแอปไม่ได้ลบไฟล์ APK ออกจากรอมระบบ เพียงเปลี่ยนชื่อแพ็กเกจด้านท้ายแล้วรัน:
            </p>
            <div className="flex items-center gap-2">
              <code className="font-mono-data flex-1 overflow-x-auto rounded-md border border-[#2A2F2B] bg-[#111312] px-3.5 py-2.5 text-xs text-[#EAEBE6]">
                adb shell cmd package install-existing com.miui.cleaner
              </code>
              <button
                type="button"
                onClick={() => copyCmd('adb shell cmd package install-existing com.miui.cleaner', 'res-one')}
                aria-label="คัดลอกคำสั่งกู้คืน"
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#CFCDBB] hover:border-[#B87A14] dark:border-[#2F3530]"
              >
                {copiedId === 'res-one' ? <Check className="h-4 w-4 text-[#6BBF7E]" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div className="space-y-2 p-5">
            <h2 className="text-base font-semibold text-[#171917] dark:text-[#EAEBE6]">
              แพ็กเกจต้องห้าม (ห้ามลบเด็ดขาด)
            </h2>
            <p className="text-sm text-[#4A5049] dark:text-[#B5BBB3]">
              หลีกเลี่ยงการลบ <code className="font-mono-data text-xs">com.miui.securitycenter</code>, <code className="font-mono-data text-xs">com.xiaomi.finddevice</code>, <code className="font-mono-data text-xs">com.miui.powerkeeper</code> และ <code className="font-mono-data text-xs">com.android.systemui</code> เพราะอาจทำให้เครื่องค้างที่หน้าโลโก้ HyperOS (รายการทั้งหมดในหน้าล้างขยะคัดกรองตัวต้องห้ามออกให้แล้ว)
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
