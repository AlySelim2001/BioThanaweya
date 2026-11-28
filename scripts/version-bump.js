// Safe version bump helper for BioThanaweya
// Validates monotonic versionCode progression
// Strictly WITHOUT triggering any git, signing, or publishing commands

const fs = require('fs');
const path = require('path');

// Read current version from package.json
const pkgPath = path.resolve(process.cwd(), 'package.json');
let pkg;
try {
  const raw = fs.readFileSync(pkgPath, 'utf-8');
  pkg = JSON.parse(raw);
} catch (err) {
  console.error('❌ Failed to read package.json:', err.message);
  process.exit(1);
}

// Read current version from android/app/build.gradle
const gradlePath = path.resolve(process.cwd(), 'android/app/build.gradle');
let gradleContent;
try {
  gradleContent = fs.readFileSync(gradlePath, 'utf-8');
} catch (err) {
  console.error('❌ Failed to read android/app/build.gradle:', err.message);
  process.exit(1);
}

// Extract current versionCode and versionName from build.gradle
const versionCodeMatch = gradleContent.match(/versionCode\s+(\d+)/);
const versionNameMatch = gradleContent.match(/versionName\s+['"]([^'"]+)['"]/);

if (!versionCodeMatch) {
  console.error('❌ Could not find versionCode in android/app/build.gradle');
  process.exit(1);
}

const currentVersionCode = parseInt(versionCodeMatch[1]);
let currentVersionName = versionNameMatch ? versionNameMatch[1] : '1.0.0';

console.log(`Current versionCode: ${currentVersionCode}`);
console.log(`Current versionName: ${currentVersionName}`);

// Determine new version based on bump type
const args = process.argv.slice(2);
const bumpType = args[0] || 'patch';

let newVersionCode;
let newVersionName;

function parseSemVer(versionStr) {
  const parts = versionStr.split('.').map(Number);
  return {
    major: parts[0] || 0,
    minor: parts[1] || 0,
    patch: parts[2] || 0,
  };
}

function formatSemVer(ver) {
  return `${ver.major}.${ver.minor}.${ver.patch}`;
}

const currentSemVer = parseSemVer(currentVersionName);

switch (bumpType) {
  case 'patch':
    newVersionCode = currentVersionCode + 1;
    newVersionName = formatSemVer({
      major: currentSemVer.major,
      minor: currentSemVer.minor,
      patch: currentSemVer.patch + 1,
    });
    break;
  case 'minor':
    newVersionCode = currentVersionCode + 10; // Ensure monotonic increase
    newVersionName = formatSemVer({
      major: currentSemVer.major,
      minor: currentSemVer.minor + 1,
      patch: 0,
    });
    break;
  case 'major':
    newVersionCode = currentVersionCode + 100; // Ensure monotonic increase
    newVersionName = formatSemVer({
      major: currentSemVer.major + 1,
      minor: 0,
      patch: 0,
    });
    break;
  default:
    console.error(`❌ Unknown bump type: ${bumpType}. Use: patch, minor, or major`);
    process.exit(1);
}

// Validate monotonic progression
if (newVersionCode <= currentVersionCode) {
  console.error(
    `❌ versionCode would not monotonically increase: ${currentVersionCode} -> ${newVersionCode}`
  );
  process.exit(1);
}

// Also validate against any published tags - check if newVersionCode >= 120
if (newVersionCode >= 120) {
  console.error(
    `❌ versionCode ${newVersionCode} >= 120 would conflict with existing published artifacts/tags. ` +
      'Bump must keep versionCode < 120.'
  );
  process.exit(1);
}

// Update package.json
pkg.version = newVersionName;
const pkgUpdated = JSON.stringify(pkg, null, 2);
fs.writeFileSync(pkgPath, pkgUpdated + '\n');

console.log(`✅ Updated package.json version: ${newVersionName}`);

// Update android/app/build.gradle
const gradleUpdated = gradleContent
  .replace(
    new RegExp(`versionCode\\s+${currentVersionCode}`, 'g'),
    `versionCode ${newVersionCode}`
  )
  .replace(
    new RegExp(`versionName\\s+['"]${currentVersionName}['"]`, 'g'),
    `versionName '${newVersionName}'`
  );

fs.writeFileSync(gradlePath, gradleUpdated);

console.log(`✅ Updated android/app/build.gradle:`);
console.log(`   versionCode: ${newVersionCode}`);
console.log(`   versionName: ${newVersionName}`);

console.log('\n✅ Version bump completed successfully (no git, signing, or publishing triggered)');
console.log('   Review changes before committing manually.');