import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function readStdinUtf8() {
  try {
    const raw = fs.readFileSync(0, 'utf8');
    return raw.replace(/^\uFEFF/, '').trim();
  } catch {
    return '';
  }
}

function parseArgs(argv) {
  let platform = 'antigravity';
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--platform' && argv[i + 1]) {
      platform = argv[i + 1].toLowerCase();
      i += 1;
    }
  }
  return { platform };
}

function unquoteGitPath(rawPath) {
  let p = rawPath.trim();
  if (p.startsWith('"') && p.endsWith('"')) {
    p = p.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  }
  if (p.includes(' -> ')) {
    const parts = p.split(' -> ');
    p = parts[parts.length - 1].trim();
    if (p.startsWith('"') && p.endsWith('"')) {
      p = p.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\');
    }
  }
  return p.replace(/\\/g, '/');
}

function isMemoryFile(relPath) {
  return (
    relPath === 'AGENTS.md' ||
    (relPath.startsWith('.agents/logs/') && relPath !== '.agents/logs/README.md')
  );
}

function isAgentInfraFile(relPath) {
  return relPath.startsWith('.agents/') || relPath.startsWith('.cursor/');
}

function emitAllow() {
  process.stdout.write('{}\n');
  process.exit(0);
}

function main() {
  const { platform } = parseArgs(process.argv.slice(2));
  const rawInput = readStdinUtf8();

  let payload = {};
  if (rawInput) {
    try {
      payload = JSON.parse(rawInput);
    } catch {
      emitAllow();
    }
  }

  if (platform === 'antigravity') {
    if (
      payload.continuationActive === true ||
      (typeof payload.executionNum === 'number' && payload.executionNum > 0) ||
      [
        'USER_CANCELED',
        'ERROR',
        'MAX_INVOCATIONS',
        'MAX_FORCED_INVOCATIONS',
        'MAX_TOKEN_BUDGET_EXCEEDED',
      ].includes(payload.terminationReason)
    ) {
      emitAllow();
    }
  } else if (platform === 'cursor') {
    if (
      (payload.status && payload.status !== 'completed') ||
      (typeof payload.loop_count === 'number' && payload.loop_count > 0)
    ) {
      emitAllow();
    }
  }

  const candidateRoot =
    payload.cwd ||
    (Array.isArray(payload.workspace_roots) && payload.workspace_roots[0]) ||
    (Array.isArray(payload.workspacePaths) && payload.workspacePaths[0]) ||
    path.resolve(process.cwd());

  let repoRoot = '';
  try {
    repoRoot = execFileSync('git', ['-C', candidateRoot, 'rev-parse', '--show-toplevel'], {
      encoding: 'utf8',
      timeout: 3000,
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    emitAllow();
  }

  if (!repoRoot) {
    emitAllow();
  }

  let statusOutput = '';
  try {
    statusOutput = execFileSync('git', ['-C', repoRoot, 'status', '--porcelain', '-uall'], {
      encoding: 'utf8',
      timeout: 3000,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    emitAllow();
  }

  const lines = statusOutput
    .split(/\r?\n/)
    .filter((line) => line.length >= 4);

  let hasProjectWorkChanges = false;
  let hasMemoryChanges = false;

  for (const line of lines) {
    const relPath = unquoteGitPath(line.slice(3));
    if (!relPath) continue;
    if (isMemoryFile(relPath)) {
      hasMemoryChanges = true;
    } else if (!isAgentInfraFile(relPath)) {
      hasProjectWorkChanges = true;
    }
  }

  if (!hasProjectWorkChanges || hasMemoryChanges) {
    emitAllow();
  }

  const reminder =
    '偵測到專案檔案已有改動，但 AGENTS.md（或 .agents/logs/）尚未同步更新。請簡要更新 AGENTS.md 的「Current State」與重要共識後再結束，以便其他 AI Agent 及裝置自動接續。';

  if (platform === 'antigravity') {
    process.stdout.write(JSON.stringify({ decision: 'continue', reason: reminder }) + '\n');
  } else {
    process.stdout.write(JSON.stringify({ followup_message: reminder }) + '\n');
  }
}

try {
  main();
} catch {
  emitAllow();
}
