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


## 📥 التحميل والتثبيت

### 📱 Android (APK)

- **Debug APK (latest build):** download the `BioThanaweya-Debug-APK` artifact from the latest successful **Android Build** workflow run on `main`:
  https://github.com/AlySelim2001/BioThanaweya/actions/workflows/android-build.yml
- **Signed release APK/AAB:** available only from tagged GitHub Releases (created manually by the maintainer; not auto-published).
- Enable "Install from unknown sources" in phone settings, then open `app-debug.apk` → install → open.

### 🌐 Web (PWA)

1. افتح [https://alysselim2001.github.io/BioThanaweya/](https://alysselim2001.github.io/BioThanaweya/)
2. انقر "Add to Home Screen" لتثبيته كتطبيق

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
| **Unit Tests** | ✅ 46 passing (10 test files) |
| **E2E Tests** | ✅ 8 شاشات × 8 حالات × 3 مقاسات |
| **TypeScript** | ✅ 0 errors |
| **ESLint** | ✅ 0 errors (47 warnings — pre-existing) |
| **npm audit** | ✅ 0 vulnerabilities |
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

# 5. بناء Capacitor
npm run build:capacitor
npx cap sync android

# 6. بناء APK
cd android && ./gradlew assembleDebug
```

---


## 📂 هيكل المشروع

```
BioThanaweya/
├── src/
│   ├── screens/          # 8 شاشات رئيسية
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
│   ├── ci/               # CI scripts
│   └── analysis/         # APK/Bundle/WSOD analysis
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
- ✅ Dependabot محصّن ضد ترقيات TypeScript غير المتوافقة
- ✅ Security Scan آلي على كل push
- ✅ سير عمل CI/CD بامتيازات دنيا (least-privilege `permissions`, `persist-credentials: false`, concurrency groups معزولة)
- ✅ لا تُنشر إصدارات GitHub تلقائياً؛ إصدارات موقّعة تُنشأ يدوياً من tags

---


## 🤝 المساهمة

انظر [CONTRIBUTING.md](CONTRIBUTING.md) لقواعد المساهمة.

---


## 📄 الترخيص

MIT License — انظر [LICENSE](LICENSE).

---


## 🇪🇬 صُنع بحب لطلاب الثانوية العامة المصرية

**BioThanaweya** — رفيقك في المذاكرة، حتى بدون إنترنت. 🧬