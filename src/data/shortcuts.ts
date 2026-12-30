export type ShortcutCategory = 'all' | 'pinned' | 'work' | 'media' | 'comms' | 'tools';

export type ShortcutIconKey =
  | 'globe'
  | 'youtube'
  | 'mail'
  | 'hard-drive'
  | 'file-text'
  | 'table'
  | 'calendar'
  | 'map'
  | 'message-square'
  | 'send'
  | 'music'
  | 'play'
  | 'book-open'
  | 'pen-tool'
  | 'calculator'
  | 'folder'
  | 'settings'
  | 'terminal'
  | 'shield'
  | 'newspaper';

export interface AppShortcut {
  id: string;
  name: string;
  subtitle: string;
  url: string;
  category: Exclude<ShortcutCategory, 'all' | 'pinned'>;
  icon: ShortcutIconKey;
  pinned: boolean;
  aliases: string[];
  isCustom?: boolean;
}

export const SHORTCUT_CATEGORIES: { id: ShortcutCategory; label: string }[] = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'pinned', label: 'ปักหมุด' },
  { id: 'work', label: 'งาน & เรียน' },
  { id: 'media', label: 'สื่อ & อ่าน' },
  { id: 'comms', label: 'สื่อสาร' },
  { id: 'tools', label: 'เครื่องมือ' },
];

export const DEFAULT_SHORTCUTS: AppShortcut[] = [
  {
    id: 'sc-youtube',
    name: 'YouTube',
    subtitle: 'วิดีโอและบทเรียน',
    url: 'https://www.youtube.com',
    category: 'media',
    icon: 'youtube',
    pinned: true,
    aliases: ['yt', 'ยูทูบ', 'วิดีโอ', 'คลิป'],
  },
  {
    id: 'sc-gmail',
    name: 'Gmail',
    subtitle: 'อีเมลหลัก',
    url: 'https://mail.google.com',
    category: 'comms',
    icon: 'mail',
    pinned: true,
    aliases: ['mail', 'เมล', 'จีเมล'],
  },
  {
    id: 'sc-drive',
    name: 'Google Drive',
    subtitle: 'ไฟล์คลาวด์',
    url: 'https://drive.google.com',
    category: 'work',
    icon: 'hard-drive',
    pinned: true,
    aliases: ['drive', 'ไดรฟ์', 'ไฟล์'],
  },
  {
    id: 'sc-docs',
    name: 'Google Docs',
    subtitle: 'เขียนเอกสาร',
    url: 'https://docs.google.com',
    category: 'work',
    icon: 'file-text',
    pinned: true,
    aliases: ['docs', 'word', 'เอกสาร'],
  },
  {
    id: 'sc-calendar',
    name: 'Calendar',
    subtitle: 'ตารางงานประจำวัน',
    url: 'https://calendar.google.com',
    category: 'work',
    icon: 'calendar',
    pinned: true,
    aliases: ['calendar', 'ปฏิทิน', 'นัดหมาย'],
  },
  {
    id: 'sc-maps',
    name: 'Google Maps',
    subtitle: 'แผนที่นำทาง',
    url: 'https://maps.google.com',
    category: 'tools',
    icon: 'map',
    pinned: true,
    aliases: ['map', 'แผนที่', 'gps', 'นำทาง'],
  },
  {
    id: 'sc-sheets',
    name: 'Google Sheets',
    subtitle: 'ตารางคำนวณ',
    url: 'https://sheets.google.com',
    category: 'work',
    icon: 'table',
    pinned: false,
    aliases: ['sheets', 'excel', 'ชีต'],
  },
  {
    id: 'sc-keep',
    name: 'Google Keep',
    subtitle: 'บันทึกสั้นซิงก์คลาวด์',
    url: 'https://keep.google.com',
    category: 'work',
    icon: 'pen-tool',
    pinned: false,
    aliases: ['keep', 'โน้ต', 'จด'],
  },
  {
    id: 'sc-telegram',
    name: 'Telegram Web',
    subtitle: 'แชทและส่งไฟล์',
    url: 'https://web.telegram.org',
    category: 'comms',
    icon: 'send',
    pinned: false,
    aliases: ['tg', 'เทเลแกรม', 'แชท'],
  },
  {
    id: 'sc-discord',
    name: 'Discord',
    subtitle: 'ห้องเสียงและกลุ่ม',
    url: 'https://discord.com/app',
    category: 'comms',
    icon: 'message-square',
    pinned: false,
    aliases: ['dc', 'ดิสคอร์ด'],
  },
  {
    id: 'sc-spotify',
    name: 'Spotify',
    subtitle: 'เพลงและพอดแคสต์',
    url: 'https://open.spotify.com',
    category: 'media',
    icon: 'music',
    pinned: false,
    aliases: ['music', 'เพลง', 'สปอติฟาย'],
  },
  {
    id: 'sc-netflix',
    name: 'Netflix',
    subtitle: 'หนังและซีรีส์',
    url: 'https://www.netflix.com',
    category: 'media',
    icon: 'play',
    pinned: false,
    aliases: ['หนัง', 'ซีรีส์'],
  },
  {
    id: 'sc-reader',
    name: 'Wikipedia',
    subtitle: 'ค้นคว้าและอ่านเร็ว',
    url: 'https://th.wikipedia.org',
    category: 'media',
    icon: 'book-open',
    pinned: false,
    aliases: ['wiki', 'สารานุกรม', 'อ่าน'],
  },
  {
    id: 'sc-news',
    name: 'Google News',
    subtitle: 'สรุปข่าวประจำวัน',
    url: 'https://news.google.com/?hl=th&gl=TH',
    category: 'media',
    icon: 'newspaper',
    pinned: false,
    aliases: ['news', 'ข่าว'],
  },
  {
    id: 'sc-excalidraw',
    name: 'Excalidraw',
    subtitle: 'กระดานวาดแผนผัง',
    url: 'https://excalidraw.com',
    category: 'work',
    icon: 'pen-tool',
    pinned: false,
    aliases: ['draw', 'วาด', 'ไดอะแกรม', 'stylus'],
  },
  {
    id: 'sc-search',
    name: 'ค้นหาเว็บ',
    subtitle: 'Google Search',
    url: 'https://www.google.com',
    category: 'tools',
    icon: 'globe',
    pinned: false,
    aliases: ['google', 'browser', 'ค้นหา'],
  },
  {
    id: 'sc-calculator',
    name: 'เครื่องคิดเลข',
    subtitle: 'คำนวณแบบเร็ว',
    url: 'https://www.google.com/search?q=calculator',
    category: 'tools',
    icon: 'calculator',
    pinned: false,
    aliases: ['calc', 'คิดเลข', 'คำนวณ'],
  },
  {
    id: 'sc-github',
    name: 'GitHub',
    subtitle: 'โปรเจกต์และซอร์สโค้ด',
    url: 'https://github.com',
    category: 'tools',
    icon: 'terminal',
    pinned: false,
    aliases: ['code', 'git', 'dev'],
  },
];
