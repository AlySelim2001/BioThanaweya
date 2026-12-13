# 🧬 BioThanaweya — تطبيق الأحياء لطلاب الثانوية العامة المصرية

> **الإصدار:** v1.5.0 (versionCode 120) | **الحالة:** ✅ Production Ready | **المنصة:** Android (Capacitor) + Web (PWA) | **Package:** com.biothanaweya.app

[![CI](https://github.com/AlySelim2001/BioThanaweya/actions/workflows/ci.yml/badge.svg)](https://github.com/AlySelim2001/BioThanaweya/actions/workflows/ci.yml)
[![Android Build](https://github.com/AlySelim2001/BioThanaweya/actions/workflows/android-build.yml/badge.svg)](https://github.com/AlySelim2001/BioThanaweya/actions/workflows/android-build.yml)
[![Security Scan](https://github.com/AlySelim2001/BioThanaweya/actions/workflows/security-scan.yml/badge.svg)](https://github.com/AlySelim2001/BioThanaweya/actions/workflows/security-scan.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 🎯 ما هو BioThanaweya؟

تطبيق تعليمي **يعمل بدون إنترنت** لمادة الأحياء للصف الثالث الثانوي المصري، مبني على:

- منهج وزارة التربية والتعليم الرسمية
- نظام **FSRS** (Free Spaced Repetition Scheduler) للمراجعة الذكية
- **محاكاة الامتحان الوزاري** بآلية تصحيح صارمة مطابقة للمعايير الرسمية
- **مختبر المعادلات** (Formula Lab) لحسابات الأحياء (Sarcomere, Chargaff, Codon)
- **محاكاة ثلاثية الأبعاد** (Three.js) للعمليات الحيوية

---

## 🏗️ معمارية 2027 والهدف النشط

- **الهدف النشط (الجوّال):** Capacitor / Android في `android/`، الحزمة `com.biothanaweya.app`، `versionCode: 120`.
- **الويب/RTL:** React 19 + TypeScript + Vite مع دعم RTL للعربية.
- **البيانات:** Dexie (IndexedDB) لحفظ التقدم والبطاقات، و `ts-fsrs` لجدولة المراجعة.
- **التوافق (Backward Compatibility):** الميزات التعليمية (الحسابات، الفخاخ، مسار المراجعة) تعمل جنباً إلى جنب مع IndexedDB و `ts-fsrs` **بدون تغيير مخططات** البيانات.
- **المسارات المجمدة (Frozen):** `mobile/` و `archive/flutter/` غير نشطة ولا تُعدَّل.
- **الوسوم (Tags) غير قابلة للتغيير:** `v1.1.5`–`v1.1.8` و `v1.5.0`.
- **لا تُنشر إصدارات تلقائياً:** GitHub Releases تُنشأ يدوياً من tags بعد التحقق.

---

## 📥 التحميل والتثبيت

### 📱 Android (APK)

- **Debug APK (latest build):** نزّل أداة `BioThanaweya-Debug-APK` من آخر تشغيل ناجح لسير عمل **Android Build** على `main`:
  https://github.com/AlySelim2001/BioThanaweya/actions/workflows/android-build.yml
- **Signed release APK/AAB:** متاح فقط من GitHub Releases المُوسومة (تُنشأ يدوياً من قبل المشرف؛ لا تُنشر تلقائياً).
- فعّل "التثبيت من مصادر غير معروفة" في إعدادات الهاتف، ثم افتح `app-debug.apk` → تثبيت → فتح.

### 🌐 Web (PWA)

1. افتح [https://alysselim2001.github.io/BioThanaweya/](https://alysselim2001.github.io/BioThanaweya/)
2. انقر "Add to Home Screen" لتثبيته كتطبيق

---

## 🔁 تدفق CI/CD و APK للتصحيح (Debug APK)

- APK للتصحيح (Debug APK) يُبنى **حصرياً عبر GitHub Actions** على `main`.
- **لا تُشغَّل `./gradlew` محلياً** داخل Termux أو على الجهاز.
- سير عمل `android-build.yml` (job `build-debug`) ي performs: typecheck، بناء أصول Capacitor، sync، puis `./gradlew assembleDebug` داخل CI فقط، puis رفع أداة `BioThanaweya-Debug-APK`.
- الـ Debug APK مخصص لـ QA على الأجهزة الفعلية (WebView/RTL/A11y/الأداء) قبل أي إصدار موقّع.

---

## ✅ التحقق من SHA256SUMS.txt

للـ releases الموقّعة، تُولَّد ملفات `SHA256SUMS.txt` داخل أداة `BioThanaweya-Release` (APK/AAB). للتحقق قبل التثبيت:

```bash
# داخل مجلد الملفات المحمّلة
sha256sum -c SHA256SUMS.txt
```

أو مقارنة يدوية:

```bash
sha256sum BioThanaweya-release.apk
# قارن الناتج مع القيمة في SHA256SUMS.txt
```

إذا لم تتطابق القيم، **لا تُثبِّت** الملف وبلّغ عن المشكلة.

---

## ✨ الميزات الرئيسية

| الميزة | الوصف |
|--------|-------|
| 📊 **Dashboard** | لوحة تحكم شاملة مع إحصائيات التقدم |
| 🧪 **Formula Lab** | حسابات Sarcomere, Chargaff, Codon, Transcription |
| 🔁 **FSRS Review** | بطاقات مراجعة ذكية بخوارزمية FSRS |
| 📝 **Simulated Exam** | امتحان وزاري محاكى 45 دقيقة مع تصحيح صارم |
| 🎮 **Practice** | أسئلة تدريبية مصنفة حسب الفصل |
| 🧬 **Simulation Lab** | محاكاة ثلاثية الأبعاد للعمليات الحيوية |
| 💾 **Backup/Restore** | نسخ احتياطي JSON مع لقطات تلقائية |
| 🌙 **Offline-First** | يعمل 100% بدون إنترنت |

---

## 🛠️ التقنيات المستخدمة

- **Frontend:** React 19 + TypeScript 5.7 + Vite 6
- **Mobile:** Capacitor 8 (Android)
- **Database:** Dexie (IndexedDB)
- **Spaced Repetition:** ts-fsrs
- **3D:** Three.js + @react-three/fiber + @react-three/drei
- **Animation:** framer-motion
- **Testing:** Vitest + Playwright + @testing-library/react
- **Accessibility:** @axe-core/playwright (WCAG 2.2 AA)
- **CI/CD:** GitHub Actions (5 workflows)

---

## 📊 حالة الجودة

| المقياس | القيمة |
|---------|--------|
| **Unit Tests** | ✅ 211 passing (24 test files) |
| **TypeScript** | ✅ 0 errors |
| **ESLint** | ✅ 0 errors (47 warnings — pre-existing) |
| **Accessibility** | ✅ WCAG 2.2 AA (0 critical, 0 serious) |
| **Bundle Size** | ✅ 25 MB APK |

---

## 🚀 التطوير المحلي

```bash
# 1. استنساخ المستودع
git clone https://github.com/AlySelim2001/BioThanaweya.git
cd BioThanaweya

# 2. تثبيت الاعتماديات
npm ci

# 3. تشغيل وضع التطوير
npm run dev

# 4. بناء Web
npm run build:web

# 5. بناء أصول Capacitor (بدون Gradle)
npm run build:capacitor
npx cap sync android

# ملاحظة: بناء APK (Gradle) يتم فقط عبر GitHub Actions، وليس محلياً.
```

---

## 📂 هيكل المشروع

```
BioThanaweya/
├── src/
│   ├── screens/          # 11 شاشات رئيسية
│   ├── services/         # FSRS, Calculators, Examiner, Storage
│   ├── components/       # UI Components
│   ├── context/          # React Contexts
│   └── db/               # Dexie schemas & seeds
├── e2e/
│   ├── screens/          # E2E screen tests
│   ├── uiux/             # UI/UX tests
│   └── helpers/          # Navigation helpers
├── docs/
│   └── audit/            # Phase 11-12 audit reports
├── scripts/
├── .github/workflows/    # 5 CI/CD workflows
├── android/              # Capacitor Android project
├── dist/                 # Production build (gitignored)
└── package.json
```

---

## 🔒 الأمان والخصوصية

- ✅ لا بيانات تُرسل لأي خادم خارجي (Offline-First)
- ✅ جميع البيانات محفوظة محلياً في IndexedDB
- ✅ لا توجد مفاتيح API مكشوفة في العميل
- ✅ Security Scan آلي على كل push
- ✅ سير عمل CI/CD بامتيازات دنيا (least-privilege `permissions`, `persist-credentials: false`, concurrency groups معزولة)
- ✅ لا تُنشر إصدارات GitHub تلقائياً؛ إصدارات موقّعة تُنشأ يدوياً من tags

---

## 🛡️ ضمانات عدم التغيير (Guardrails)

- **الهدف النشط (الجوّال):** Capacitor/Android (`android/`, `com.biothanaweya.app`, `versionCode: 120`) فقط.
- **مسارات مجمدة (Frozen):** لا تُعدَّل `mobile/` أو `archive/flutter/`.
- **وسوم غير قابلة للتغيير:** `v1.1.5`–`v1.1.8` و `v1.5.0` (لا إعادة كتابة/حذف/force-push).
- **لا إصدارات تلقائية:** GitHub Release لا يُنشر/يُنشأ تلقائياً.
- **لا Gradle محلي:** `./gradlew` يُشغَّل فقط في GitHub Actions.
- **مخططات البيانات:** IndexedDB و `ts-fsrs` لا تتغير دون خطة ترحيل (migration) ومراجعة.
- **الأسرار:** لا مفاتيح/رموز/كلمات مرور/keystores في الكود أو السجلات.

---

## 🤝 المساهمة

انظر [CONTRIBUTING.md](CONTRIBUTING.md) لقواعد المساهمة و [SECURITY.md](SECURITY.md) لسياسة الأمان.

---

## 📄 الترخيص

MIT License — انظر [LICENSE](LICENSE).

---

## 🇪🇬 صُنع بحب لطلاب الثانوية العامة المصرية

**BioThanaweya** — رفيقك في المذاكرة، حتى بدون إنترنت. 🧬