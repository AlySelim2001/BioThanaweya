=== OS ===
Linux localhost 6.17.0-PRoot-Distro #1 SMP PREEMPT_DYNAMIC Fri, 10 Oct 2025 00:00:00 +0000 aarch64 aarch64 aarch64 GNU/Linux
aarch64
PRETTY_NAME="Ubuntu 25.10"
NAME="Ubuntu"
VERSION_ID="25.10"
=== Resources ===
2
               total        used        free      shared  buff/cache   available
Mem:            7664        4776         180          21        3234        2888
Swap:           8191        2679        5512
/dev/block/dm-64  224G  218G  5.5G  98% /
=== Node ===
v22.23.3
10.9.9
=== Package Manager ===
/usr/bin/apt
APT_OK
/data/data/com.termux/files/usr/bin/pkg
PKG_OK
=== Browsers ===
NO_SYSTEM_CHROMIUM
chromium-1243
chromium-1255
chromium_headless_shell-1243
chromium_headless_shell-1255
ffmpeg-1011
ffmpeg-1013
firefox-1543
firefox-1572
webkit-2359
chromium-1243
chromium-1255
chromium_headless_shell-1243
chromium_headless_shell-1255
ffmpeg-1011
ffmpeg-1013
firefox-1543
firefox-1572
webkit-2359
=== Git ===
8212d004
 D e2e/app.spec.ts
 M package-lock.json
 M package.json
 M playwright.config.ts
 M src/screens/DashboardScreen.tsx
 M src/screens/FormulaLabScreen.tsx
?? docs/audit/
?? e2e/helpers/
?? e2e/screens/
?? e2e/uiux/
?? test-results/
node:internal/modules/package_json_reader:314
  throw new ERR_MODULE_NOT_FOUND(packageName, fileURLToPath(base), null);
        ^

Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'playwright' imported from /tmp/browser-probe.mjs
    at Object.getPackageJSONURL (node:internal/modules/package_json_reader:314:9)
    at packageResolve (node:internal/modules/esm/resolve:772:81)
    at moduleResolve (node:internal/modules/esm/resolve:859:18)
    at defaultResolve (node:internal/modules/esm/resolve:989:11)
    at #cachedDefaultResolve (node:internal/modules/esm/loader:747:20)
    at ModuleLoader.resolve (node:internal/modules/esm/loader:724:38)
    at ModuleLoader.getModuleJobForImport (node:internal/modules/esm/loader:320:38)
    at ModuleJob._link (node:internal/modules/esm/module_job:182:49) {
  code: 'ERR_MODULE_NOT_FOUND'
}

Node.js v22.23.3
PROBE_OK
BROWSER_VERSION: 159.0.8154.6
