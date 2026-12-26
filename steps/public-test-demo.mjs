import { mkdtempSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const directory = mkdtempSync(join(tmpdir(), 'factory-test-demo-'));
try {
  copyFileSync(join(root, 'target/projection.test.mjs'), join(directory, 'projection.test.mjs'));
  copyFileSync(join(root, 'runs/check/broken-demo.mjs'), join(directory, 'projection.mjs'));
  const result = spawnSync(process.execPath, ['--test', 'projection.test.mjs'], { cwd: directory, encoding: 'utf8' });
  if (result.error) throw result.error;
  const output = result.stdout || '';
  if (result.status === 1 && output.includes('not ok')) {
    console.log('EXPECTED_REJECTION · публічні тести зупинили дефектний кандидат');
    console.log(output.split('\n').filter(line => /^(not ok|# (tests|pass|fail)|\s+actual:|\s+expected:)/.test(line)).join('\n'));
  } else {
    console.error('Контрольний дефект не спричинив очікуваної відмови тестів.');
    process.exitCode = 1;
  }
} finally {
  rmSync(directory, { recursive: true, force: true });
}
