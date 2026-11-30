=== Router Check ===
NO_URL_ROUTER

=== State-based Screens ===
34:  const [currentScreen, setCurrentScreen] = useState<string>('dashboard');
77:    const prevDepth = SCREEN_DEPTH[currentScreen] ?? 0;
158:            key={currentScreen}
166:            {currentScreen === 'dashboard' && (
179:            {currentScreen === 'simulations' && <SimulationLabScreen />}
181:            {currentScreen === 'formula_lab' && (
185:            {currentScreen === 'fsrs' && (
193:            {currentScreen === 'simulated_exam' && (
200:            {currentScreen === 'topic_detail' && (
208:            {currentScreen === 'practice' && (
216:            {currentScreen === 'settings' && (

=== Screens Inventory ===
DashboardScreen.tsx
FormulaLabScreen.tsx
FsrsReviewScreen.tsx
PracticeScreen.tsx
SettingsScreen.tsx
SimulatedExamScreen.tsx
SimulationLabScreen.tsx
TopicDetailScreen.tsx

=== data-testid per screen ===
src/screens/DashboardScreen.tsx: 6
src/screens/FormulaLabScreen.tsx: 2
src/screens/FsrsReviewScreen.tsx: 0
src/screens/PracticeScreen.tsx: 0
src/screens/SettingsScreen.tsx: 0
src/screens/SimulatedExamScreen.tsx: 0
src/screens/SimulationLabScreen.tsx: 0
src/screens/TopicDetailScreen.tsx: 0

=== HTML lang/dir ===
index.html:2:<html lang="ar" dir="rtl">
landing.html:2:<html lang="ar" dir="rtl">

=== Vite PWA Config ===

=== Manifest ===
NO_MANIFEST

=== CONCLUSIONS ===
NAVIGATION_MECHANISM = STATE_SCREENS (useState<string> currentScreen in src/App.tsx; no react-router)
SCREENS_COUNT = 8 (Dashboard, FormulaLab, FsrsReview, Practice, Settings, SimulatedExam, SimulationLab, TopicDetail)
DATA_TESTID_TOTAL = 8
DATA_TESTID_PER_SCREEN_AVG = 1.0 (Dashboard=6, FormulaLab=2, other 6 screens=0) -> BELOW TARGET (>=5)
HTML_LANG_DIR = correct (index.html + landing.html: lang="ar" dir="rtl")
PWA_ENABLED = no (no vite-plugin-pwa in package.json, no manifest.webmanifest; static icons exist in public/)

=== CURRENT DATA-TESTID COUNTS ===
DashboardScreen.tsx: 6
FormulaLabScreen.tsx: 10
FsrsReviewScreen.tsx: 11
PracticeScreen.tsx: 9
SettingsScreen.tsx: 8
SimulatedExamScreen.tsx: 12
SimulationLabScreen.tsx: 5
TopicDetailScreen.tsx: 11
TOTAL: 72
PER_SCREEN_AVG: 9.0
All 8 screens meet ≥5 requirement ✓
