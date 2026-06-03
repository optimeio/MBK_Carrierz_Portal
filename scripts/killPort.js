// scripts/killPort.js
// Utility to kill any process listening on the frontend port (Windows only).
// Used by the dev:clean npm script.

import { execSync } from 'child_process';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load root .env
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.resolve(__dirname, '..', '.env');
dotenv.config({ path: envPath });

const port = process.env.FRONTEND_PORT || '3000';
console.log(`🔧 Killing any process on port ${port}...`);

try {
  // netstat -ano on Windows lists PID at the end of each line.
  const result = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
  const lines = result.split(/\r?\n/).filter(Boolean);
  const pids = new Set();
  for (const line of lines) {
    const parts = line.trim().split(/\s+/);
    const pid = parts[parts.length - 1];
    if (pid && pid !== '0') pids.add(pid);
  }
  if (pids.size === 0) {
    console.log('✅ No process found on the port.');
  } else {
    for (const pid of pids) {
      console.log(`🛑 Killing PID ${pid}`);
      try {
        execSync(`taskkill /PID ${pid} /F`, { stdio: 'inherit' });
      } catch (e) {
        console.warn(`⚠️ Failed to kill PID ${pid}: ${e.message}`);
      }
    }
    console.log('✅ Kill step completed.');
  }
} catch (e) {
  // netstat returns non‑zero exit code when nothing matches – treat as no process.
  console.log('✅ No process listening on the port (netstat returned no matches).');
}
