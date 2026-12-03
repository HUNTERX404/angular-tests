import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const command = process.argv[2];
if (!['build', 'test'].includes(command)) throw new Error('Use build or test.');
const npmCli = process.env.npm_execpath ?? path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js');
let failed = false;
for (const project of ['test-material', 'test-spartan']) {
  process.stdout.write(`\n${project} · ${command}\n`);
  const args = command === 'test' ? ['test', '--', '--watch=false'] : ['run', 'build'];
  const result = spawnSync(process.execPath, [npmCli, ...args], { cwd: path.join(root, project), stdio: 'inherit', shell: false });
  if (result.error) process.stderr.write(`${result.error.message}\n`);
  if (result.status !== 0) failed = true;
}
process.exitCode = failed ? 1 : 0;
