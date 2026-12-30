export type BloatCategory = 'all' | 'ads' | 'xiaomi' | 'background' | 'partner' | 'google';
export type RiskLevel = 'safe' | 'caution' | 'advanced';
export type PresetId = 'safe-start' | 'ads-tracking' | 'max-6gb';

export interface BloatPackage {
  id: string;
  pkg: string;
  name: string;
  description: string;
  category: Exclude<BloatCategory, 'all'>;
  risk: RiskLevel;
  estimatedRamMb: number;
  note: string;
}

export interface CacheCleanupStep {
  id: string;
  title: string;
  description: string;
  command?: string;
  manualPath?: string;
  impact: string;
}

export interface TuningTweak {
  id: string;
  title: string;
  description: string;
  category: 'speed' | 'ram' | 'battery';
  applyCmd: string;
  revertCmd: string;
  defaultEnabled: boolean;
}

export const BLOAT_CATEGORIES: { id: BloatCategory; label: string }[] = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'ads', label: 'โฆษณา & ตามรอย' },
  { id: 'xiaomi', label: 'แอปซ้ำซ้อน Xiaomi' },
  { id: 'background', label: 'บริการเบื้องหลัง' },
  { id: 'partner', label: 'พาร์ตเนอร์ & เกม' },
  { id: 'google', label: 'Google เสริม' },
];

export const RISK_META: Record<RiskLevel, { label: string; hint: string }> = {
  safe: { label: 'ปลอดภัย', hint: 'ถอนได้ทันที ไม่กระทบระบบหลัก' },
  caution: { label: 'ควรระวัง', hint: 'ตรวจก่อนว่าไม่ได้ใช้ฟีเจอร์นี้' },
  advanced: { label: 'ขั้นสูง', hint: 'เหมาะกับผู้ใช้ที่ตั้งค่าทดแทนแล้ว' },
};

export const REDMI_PAD_BLOATWARE: BloatPackage[] = [
  // โฆษณา & ตามรอย
  {
    id: 'bp-msa',
    pkg: 'com.miui.msa.global',
    name: 'MSA (MIUI System Ads)',
    description: 'ตัวป้อนโฆษณาหลักในแอปของ Xiaomi และหน้าตั้งค่า',
    category: 'ads',
    risk: 'safe',
    estimatedRamMb: 65,
    note: 'ควรลบเป็นอันดับแรก ลดโฆษณาและแรมเบื้องหลังชัดเจน',
  },
  {
    id: 'bp-analytics',
    pkg: 'com.miui.analytics',
    name: 'MIUI Analytics',
    description: 'บริการเก็บข้อมูลการใช้งานและส่งรายงานโฆษณากลับเซิร์ฟเวอร์',
    category: 'ads',
    risk: 'safe',
    estimatedRamMb: 55,
    note: 'ช่วยประหยัดแบตเตอรี่และลดการเชื่อมต่อเบื้องหลัง',
  },
  {
    id: 'bp-daemon',
    pkg: 'com.miui.daemon',
    name: 'MIUI Daemon',
    description: 'เซอร์วิสติดตามสถิติการทำงานของระบบและส่งข้อมูลวินิจฉัย',
    category: 'ads',
    risk: 'safe',
    estimatedRamMb: 48,
    note: 'ลบได้อย่างปลอดภัยบน HyperOS แท็บเล็ต',
  },
  {
    id: 'bp-hybrid',
    pkg: 'com.miui.hybrid',
    name: 'Quick Apps Service Framework',
    description: 'ระบบรันแอปย่อยแบบโฆษณาแฝง (Quick Apps) ที่ไม่ค่อยได้ใช้',
    category: 'ads',
    risk: 'safe',
    estimatedRamMb: 42,
    note: 'ลดการเด้งเปิดโฆษณาข้ามแอป',
  },
  {
    id: 'bp-hybrid-acc',
    pkg: 'com.miui.hybrid.accessory',
    name: 'Quick Apps Accessory',
    description: 'ส่วนเสริมของระบบ Quick Apps',
    category: 'ads',
    risk: 'safe',
    estimatedRamMb: 20,
    note: 'ลบทิ้งคู่กับ Quick Apps Framework ได้เลย',
  },
  {
    id: 'bp-bugreport',
    pkg: 'com.miui.bugreport',
    name: 'Mi Feedback & Bug Report',
    description: 'เครื่องมือส่งรายงานบั๊กอัตโนมัติของ Xiaomi',
    category: 'ads',
    risk: 'safe',
    estimatedRamMb: 28,
    note: 'หากไม่ได้ส่งบั๊กให้ Xiaomi ลบทิ้งได้',
  },
  {
    id: 'bp-fashion',
    pkg: 'com.miui.android.fashiongallery',
    name: 'Wallpaper Carousel (Glance)',
    description: 'ภาพหน้าจอล็อกหมุนเวียนที่แสดงข่าวและโฆษณา',
    category: 'ads',
    risk: 'safe',
    estimatedRamMb: 75,
    note: 'กินแรมและโหลดภาพผ่านเน็ตตลอดเวลา แนะนำให้ลบ',
  },

  // แอปซ้ำซ้อน Xiaomi
  {
    id: 'bp-browser',
    pkg: 'com.mi.globalbrowser',
    name: 'Mi Browser',
    description: 'เบราว์เซอร์ติดเครื่องที่มีแจ้งเตือนข่าวและโฆษณาเยอะ',
    category: 'xiaomi',
    risk: 'safe',
    estimatedRamMb: 90,
    note: 'ใช้ Chrome หรือ Brave แทนจะไวและสะอาดกว่า',
  },
  {
    id: 'bp-mipicks',
    pkg: 'com.xiaomi.mipicks',
    name: 'GetApps (Mi App Store)',
    description: 'ร้านค้าแอปซ้ำซ้อนกับ Play Store ชอบส่งแจ้งเตือนอัปเดต',
    category: 'xiaomi',
    risk: 'safe',
    estimatedRamMb: 70,
    note: 'ลบออกแล้วใช้ Google Play Store ตามปกติ',
  },
  {
    id: 'bp-video',
    pkg: 'com.miui.videoplayer',
    name: 'Mi Video',
    description: 'เครื่องเล่นวิดีโอติดเครื่องที่มีแท็บคลิปแนะนำและโฆษณา',
    category: 'xiaomi',
    risk: 'safe',
    estimatedRamMb: 60,
    note: 'แนะนำใช้ VLC หรือ MPV แทน (เบากว่ามาก)',
  },
  {
    id: 'bp-music',
    pkg: 'com.miui.player',
    name: 'Mi Music',
    description: 'แอปฟังเพลงติดเครื่องที่มีหน้าฟีดสตรีมมิงซ้ำซ้อน',
    category: 'xiaomi',
    risk: 'safe',
    estimatedRamMb: 55,
    note: 'ลบได้ถ้าใช้ Spotify, YouTube Music หรือไฟล์ออฟไลน์',
  },
  {
    id: 'bp-yellowpage',
    pkg: 'com.miui.yellowpage',
    name: 'Yellow Pages',
    description: 'สมุดหน้าเหลืองและค้นหาเบอร์โทร ซึ่งแท็บเล็ตไม่ได้ใช้',
    category: 'xiaomi',
    risk: 'safe',
    estimatedRamMb: 25,
    note: 'ไม่จำเป็นบนแท็บเล็ต Wi-Fi',
  },
  {
    id: 'bp-mishare',
    pkg: 'com.miui.mishare.connectivity',
    name: 'Mi Share',
    description: 'บริการแชร์ไฟล์ระหว่างมือถือ Xiaomi',
    category: 'xiaomi',
    risk: 'caution',
    estimatedRamMb: 35,
    note: 'เก็บไว้หากคุณส่งไฟล์กับมือถือ Xiaomi/Redmi บ่อย',
  },
  {
    id: 'bp-cleaner',
    pkg: 'com.miui.cleaner',
    name: 'Cleaner (ตัวล้างขยะติดเครื่อง)',
    description: 'แอปทำความสะอาดที่มีโฆษณาและเด้งเตือนให้กดสแกน',
    category: 'xiaomi',
    risk: 'caution',
    estimatedRamMb: 45,
    note: 'บนบางรุ่นปุ่มล้างขยะใน Settings อาจหายไป ลบได้ถ้าใช้คำสั่ง trim-caches หรือ SD Maid',
  },

  // บริการเบื้องหลัง
  {
    id: 'bp-joyose',
    pkg: 'com.xiaomi.joyose',
    name: 'Joyose',
    description: 'บริการเบื้องหลังสำหรับเกมของ Xiaomi (จำกัดเฟรม/เก็บสถิติเกม)',
    category: 'background',
    risk: 'caution',
    estimatedRamMb: 52,
    note: 'ผู้ใช้สายทำงานลบได้ สายเล่นเกมควรทดสอบความเสถียรของเฟรมเรตหลังลบ',
  },
  {
    id: 'bp-payment',
    pkg: 'com.xiaomi.payment',
    name: 'Mi Coin / Xiaomi Payment',
    description: 'ระบบชำระเงินและเหรียญของ Xiaomi',
    category: 'background',
    risk: 'safe',
    estimatedRamMb: 24,
    note: 'ไม่จำเป็นสำหรับแท็บเล็ตทั่วไป',
  },
  {
    id: 'bp-mipay',
    pkg: 'com.mipay.wallet.id',
    name: 'Mi Pay Wallet',
    description: 'กระเป๋าเงินภูมิภาคเอเชียตะวันออกเฉียงใต้',
    category: 'background',
    risk: 'safe',
    estimatedRamMb: 30,
    note: 'ลบออกได้ทันทีหากไม่ได้ใช้',
  },
  {
    id: 'bp-print-rec',
    pkg: 'com.google.android.printservice.recommendation',
    name: 'Print Service Recommendation',
    description: 'บริการค้นหาเครื่องพิมพ์อัตโนมัติเบื้องหลัง',
    category: 'background',
    risk: 'safe',
    estimatedRamMb: 18,
    note: 'ลบได้ถ้าไม่สั่งพิมพ์ตรงจากแท็บเล็ต',
  },
  {
    id: 'bp-dreams',
    pkg: 'com.android.dreams.basic',
    name: 'Basic Daydreams',
    description: 'โปรแกรมรักษาหน้าจอพื้นฐานระหว่างชาร์จ',
    category: 'background',
    risk: 'safe',
    estimatedRamMb: 14,
    note: 'ลดเซอร์วิสที่ไม่ได้ใช้งาน',
  },
  {
    id: 'bp-security-add',
    pkg: 'com.miui.securityadd',
    name: 'Security Core Add-on',
    description: 'ส่วนเสริมเกมบูสต์/ฟีเจอร์โปรโมชันในแอปความปลอดภัย',
    category: 'background',
    risk: 'advanced',
    estimatedRamMb: 38,
    note: 'อย่าลบ com.miui.securitycenter เด็ดขาด (ทำให้บูตวน) ตัวนี้คือ add-on เสริมเท่านั้น',
  },

  // พาร์ตเนอร์ & เกม
  {
    id: 'bp-fb-services',
    pkg: 'com.facebook.services',
    name: 'Facebook Services',
    description: 'บริการพื้นหลัง Facebook ที่ฝังมากับรอม แม้ไม่ได้ลงแอป',
    category: 'partner',
    risk: 'safe',
    estimatedRamMb: 44,
    note: 'แอบตื่นทำงานเบื้องหลังตลอด ลบได้อย่างปลอดภัย',
  },
  {
    id: 'bp-fb-system',
    pkg: 'com.facebook.system',
    name: 'Facebook App Installer',
    description: 'ตัวติดตั้งและอัปเดต Facebook แฝงระดับระบบ',
    category: 'partner',
    risk: 'safe',
    estimatedRamMb: 28,
    note: 'ไม่กระทบการเล่น Facebook ผ่านเบราว์เซอร์หรือ Play Store',
  },
  {
    id: 'bp-fb-appmgr',
    pkg: 'com.facebook.appmanager',
    name: 'Facebook App Manager',
    description: 'ตัวจัดการอัปเดตเบื้องหลังของแอปตระกูล Meta',
    category: 'partner',
    risk: 'safe',
    estimatedRamMb: 32,
    note: 'Play Store จัดการอัปเดตได้เองอยู่แล้ว',
  },
  {
    id: 'bp-glgm',
    pkg: 'com.xiaomi.glgm',
    name: 'Game Center (Xiaomi)',
    description: 'ศูนย์รวมเกมและโฆษณาเกมของ Xiaomi',
    category: 'partner',
    risk: 'safe',
    estimatedRamMb: 58,
    note: 'ลดการแจ้งเตือนและโฆษณาเกม',
  },

  // Google เสริม
  {
    id: 'bp-g-feedback',
    pkg: 'com.google.android.feedback',
    name: 'Market Feedback Agent',
    description: 'ตัวส่งข้อมูลข้อผิดพลาดแอปกลับให้ Google',
    category: 'google',
    risk: 'safe',
    estimatedRamMb: 20,
    note: 'ลบได้อย่างปลอดภัย',
  },
  {
    id: 'bp-g-videos',
    pkg: 'com.google.android.videos',
    name: 'Google TV',
    description: 'แอปเช่าหนังและรวมสตรีมมิงของ Google',
    category: 'google',
    risk: 'safe',
    estimatedRamMb: 50,
    note: 'ลบได้หากไม่เคยเช่าหรือซื้อหนังผ่าน Google TV',
  },
  {
    id: 'bp-g-ytmusic',
    pkg: 'com.google.android.apps.youtube.music',
    name: 'YouTube Music',
    description: 'แอปฟังเพลงติดเครื่อง (ถ้าใช้ Spotify หรือเว็บแทน)',
    category: 'google',
    risk: 'caution',
    estimatedRamMb: 68,
    note: 'เลือกติ๊กเฉพาะกรณีไม่ได้ฟังเพลงผ่าน YT Music',
  },
  {
    id: 'bp-g-assistant',
    pkg: 'com.google.android.googlequicksearchbox',
    name: 'Google App (Discover)',
    description: 'หน้าฟีดข่าว Google Discover และบริการค้นหาเสียงเบื้องหลัง',
    category: 'google',
    risk: 'advanced',
    estimatedRamMb: 120,
    note: 'คืนแรมได้เยอะมาก แต่จะใช้ Google Lens/Assistant หรือวิดเจ็ตค้นหาไม่ได้',
  },
];

export const CACHE_CLEANUP_STEPS: CacheCleanupStep[] = [
  {
    id: 'cc-trim',
    title: 'ล้างแคชทุกแอปพร้อมกันในคำสั่งเดียว',
    description: 'สั่งให้ Android เคลียร์ไฟล์แคชชั่วคราวที่ค้างสะสมจากแอปต่างๆ โดยไม่ลบข้อมูลล็อกอินหรือรูปภาพ',
    command: 'adb shell pm trim-caches 999G',
    impact: 'คืนพื้นที่ได้ทันที 500MB–4GB ขึ้นกับอายุการใช้งาน',
  },
  {
    id: 'cc-dex',
    title: 'จัดระเบียบไฟล์คอมไพล์แอป (ART Speed Profile)',
    description: 'ช่วยให้เปิดแอปซ้ำๆ ไวขึ้นและลดอาการกระตุกหลังอัปเดต HyperOS (รอทำงาน 2–5 นาทีจนเสร็จ)',
    command: 'adb shell cmd package bg-dexopt-job',
    impact: 'เปิดแอปเสถียรขึ้นหลังล้างขยะ',
  },
  {
    id: 'cc-mem-ext',
    title: 'ปิด Memory Extension (ขยายแรมเสมือน)',
    description: 'Redmi Pad 2 รุ่น 6GB ทำงานไวขึ้นเมื่อปิดฟีเจอร์นี้ เพราะหน่วยความจำถาวร (UFS) ช้ากว่าแรมจริงมาก ทำให้หน่วงและเปลืองรอบเขียนชิป',
    manualPath: 'การตั้งค่า > การตั้งค่าเพิ่มเติม > ส่วนขยายหน่วยความจำ > ปิด',
    impact: 'ลดอาการค้าง/สลับแอปหน่วงชัดเจน',
  },
  {
    id: 'cc-msa-auth',
    title: 'เพิกถอนสิทธิ์ msa และ Daemon ในระบบ',
    description: 'ตัดสิทธิ์การทำงานเบื้องหลังของตัวส่งโฆษณาอีกชั้นหนึ่งจากหน้าตั้งค่า HyperOS',
    manualPath: 'การตั้งค่า > ลายนิ้วมือและข้อมูลความปลอดภัย > การให้สิทธิ์และเพิกถอน > ปิด msa & MiuiDaemon',
    impact: 'กันโฆษณาเด้งกลับมาหลังรีบูต',
  },
  {
    id: 'cc-autostart',
    title: 'ปิดเริ่มทำงานอัตโนมัติ (Autostart)',
    description: 'อนุญาตเฉพาะแอปแชทสำคัญ (เช่น LINE / Telegram) ให้รันเบื้องหลัง เพื่อประหยัดแรม 6GB',
    manualPath: 'การตั้งค่า > แอป > สิทธิ์ > การเริ่มทำงานอัตโนมัติเบื้องหลัง',
    impact: 'เหลือแรมว่างเพิ่มเฉลี่ย 400–800MB',
  },
];

export const TUNING_TWEAKS: TuningTweak[] = [
  {
    id: 'tw-anim-win',
    title: 'แอนิเมชันหน้าต่าง 0.5x',
    description: 'ทำให้หน้าต่างแอปและป็อปอัปเด้งขึ้นเร็วขึ้น 2 เท่า โดยยังดูนุ่มตา',
    category: 'speed',
    applyCmd: 'settings put global window_animation_scale 0.5',
    revertCmd: 'settings put global window_animation_scale 1.0',
    defaultEnabled: true,
  },
  {
    id: 'tw-anim-trans',
    title: 'แอนิเมชันเปลี่ยนหน้า 0.5x',
    description: 'ลดจังหวะหน่วงเวลาสลับไปมาระหว่างแอปและหน้าเมนู',
    category: 'speed',
    applyCmd: 'settings put global transition_animation_scale 0.5',
    revertCmd: 'settings put global transition_animation_scale 1.0',
    defaultEnabled: true,
  },
  {
    id: 'tw-anim-dur',
    title: 'ระยะเวลาแอนิเมชันระบบ 0.5x',
    description: 'เพิ่มความคล่องตัวเวลาดึงแถบแจ้งเตือนหรือหมุนหน้าจอแท็บเล็ต',
    category: 'speed',
    applyCmd: 'settings put global animator_duration_scale 0.5',
    revertCmd: 'settings put global animator_duration_scale 1.0',
    defaultEnabled: true,
  },
  {
    id: 'tw-phantom',
    title: 'ลดการกวนจาก Background Process (ปิดขีดจำกัดที่ล็อกไว้)',
    description: 'ป้องกัน HyperOS ปิดแอปที่จำเป็นขณะสลับหน้าจอทำงาน 2 แอป (Split Screen)',
    category: 'ram',
    applyCmd: 'settings put global device_config_sync_disabled 1',
    revertCmd: 'settings put global device_config_sync_disabled 0',
    defaultEnabled: false,
  },
  {
    id: 'tw-wifi-scan',
    title: 'ปิดสแกน Wi-Fi เบื้องหลังตลอดเวลา',
    description: 'ลดการปลุกชิปไร้สายเวลาไม่ได้เปิดหน้าเลือก Wi-Fi ประหยัดแบตสแตนด์บาย',
    category: 'battery',
    applyCmd: 'settings put global wifi_scan_always_enabled 0',
    revertCmd: 'settings put global wifi_scan_always_enabled 1',
    defaultEnabled: true,
  },
  {
    id: 'tw-ble-scan',
    title: 'ปิดสแกน Bluetooth เบื้องหลังตลอดเวลา',
    description: 'ลดการแอบสแกนอุปกรณ์รอบตัวเมื่อปิดบลูทูธไปแล้ว',
    category: 'battery',
    applyCmd: 'settings put global ble_scan_always_enabled 0',
    revertCmd: 'settings put global ble_scan_always_enabled 1',
    defaultEnabled: true,
  },
  {
    id: 'tw-send-usage',
    title: 'ปิดการส่งข้อมูลการใช้งานวินิจฉัย',
    description: 'ลดบริการเก็บสถิติและรายงานเบื้องหลังที่กิน CPU และแรม',
    category: 'battery',
    applyCmd: 'settings put secure send_action_app_error 0',
    revertCmd: 'settings put secure send_action_app_error 1',
    defaultEnabled: true,
  },
];
