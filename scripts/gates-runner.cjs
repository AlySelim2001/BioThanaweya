// Runs the Python-driven quality gate + audit logs + telemetry for this environment.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const python = process.env.PYTHON || 'python3';
const VERIFY = path.join(root, 'src', 'llm_platform', 'core', 'verify_settings.py');

function runPython(script) {
  const args = [script];
  return execFileSync(python, args, {
    cwd: root,
    encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'pipe'],
  });
}

function main() {
  console.log('🚦 BioThanaweya AI Platform Gates — M1/M3/M4');
  try {
    const out = runPython(VERIFY);
    console.log(out.trim());
  } catch (err) {
    console.error('❌ gate script failed:', err.message);
    process.exit(1);
  }
}

main();
