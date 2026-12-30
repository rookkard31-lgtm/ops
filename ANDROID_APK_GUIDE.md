# คู่มือแปลง PAD OPS เป็นไฟล์ Android `.apk` สำหรับ Redmi Pad 2

ระบบนี้ไม่มี Java / Android SDK / Gradle ติดตั้งอยู่จึงไม่สามารถคอมไพล์ไฟล์ `.apk` โดยตรงในหน้าต่างนี้ได้ แต่ได้เตรียมไฟล์พร้อมใช้งานสำหรับสร้าง `.apk` ไว้ให้ครบแล้ว ได้แก่:
- `capacitor.config.json` (ตั้งค่า Android app id: `com.padops.launcher`, ชื่อแอป: `PAD OPS`)
- `.github/workflows/build-android-apk.yml` (สร้าง `.apk` อัตโนมัติบนคลาวด์ด้วย GitHub Actions โดยไม่ต้องลง Android Studio)
- PWA Manifest และไอคอนความละเอียดสูง (`public/pwa-192x192.png`, `public/pwa-512x512.png`, `public/pwa-maskable-512x512.png`)

---

## วิธีที่ 1: สร้างไฟล์ `.apk` ฟรีบนคลาวด์ผ่าน GitHub Actions (แนะนำ — ไม่ต้องลง Android Studio)
1. ซิงค์/อัปโหลดโปรเจกต์นี้ขึ้น GitHub Repository ของคุณ
2. เข้าไปที่ **Settings → Secrets and variables → Actions → New repository secret**
   - เพิ่มชื่อ `VITE_GOOGLE_MAPS_API_KEY` (ใส่ API Key ของ Google Maps เพื่อให้หน้าแผนที่ยุทธวิธีทำงานใน `.apk`)
3. เข้าแท็บ **Actions → Build Android APK → Run workflow**
4. รอประมาณ 3–5 นาที แล้วกดดาวน์โหลด artifact ชื่อ **`PAD-OPS-debug-apk`**
5. แตกไฟล์ zip จะได้ `app-debug.apk` → โอนเข้า **Redmi Pad 2** แล้วกดติดตั้ง (เปิดอนุญาต *Install unknown apps*)

---

## วิธีที่ 2: แปลงจาก PWA เป็น `.apk` ด้วย PWABuilder (เร็วสุด 2 นาที)
1. Deploy / Publish แอปให้ได้ URL แบบ `https://...`
2. เปิดเว็บไซต์ [PWABuilder](https://www.pwabuilder.com/) แล้ววาง URL ของแอป
3. เลือก **Package for stores → Android → Generate Package**
4. ดาวน์โหลดไฟล์ `.apk` / `.aab` (TWA) มาติดตั้งบนแท็บเล็ตได้เลย

> หมายเหตุ: หากไม่ต้องการไฟล์ `.apk` สามารถเปิด URL แอปด้วย Chrome บน Redmi Pad 2 แล้วกด **⋮ → ติดตั้งแอป / เพิ่มลงในหน้าจอหลัก** แอปจะทำงานเต็มจอแบบออฟไลน์ได้เช่นกัน

---

## วิธีที่ 3: บิลด์ `.apk` ในเครื่องคอมพิวเตอร์ (Capacitor + Android Studio)
ต้องติดตั้ง **Node.js 22+**, **Java 21**, และ **Android Studio** ก่อน จากนั้นรันในโฟลเดอร์โปรเจกต์:

```bash
npm install
VITE_GOOGLE_MAPS_API_KEY="YOUR_KEY" npm run build
npm install --no-save @capacitor/core@^7 @capacitor/cli@^7 @capacitor/android@^7
npx cap add android
npx cap sync android
npx cap open android
```

ใน Android Studio ให้ไปที่ **Build → Build Bundle(s) / APK(s) → Build APK(s)** จะได้ไฟล์ที่:
`android/app/build/outputs/apk/debug/app-debug.apk`

---

## ข้อควรระวังสำคัญ
- แอปนี้เป็น **WebView / TWA wrapper** จึงติดตั้งเป็นแอปบน Redmi Pad 2 เปิดเต็มจอและเก็บข้อมูลในเครื่องได้จริง แต่การตั้งเป็น *Default Home Launcher* ของ HyperOS โดยสมบูรณ์และการลบแพ็กเกจระบบอัตโนมัติในแอปต้องใช้ **ADB / Shizuku** (หรือสร้างเนทีฟ Kotlin `HOME` Intent แยกต่างหาก)
- หากมีการจำกัดสิทธิ์ (HTTP Referrer Restriction) บน Google Maps API Key สำหรับไฟล์ `.apk` ที่รันผ่าน Capacitor ให้เพิ่ม `https://localhost/*` และจำกัดเฉพาะ API ที่ใช้จริง (Maps JavaScript API, Places API (New))
