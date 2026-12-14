import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../..');

const IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'coverage',
  'test-results',
  'playwright-report',
]);

const IGNORED_FILES = new Set([
  '.env',
  'package-lock.json',
  'securityScan.js',
  'security.test.js',
  'SECURITY.md',
]);

const TEXT_EXTENSIONS = new Set([
  '.js',
  '.jsx',
  '.ts',
  '.tsx',
  '.mjs',
  '.cjs',
  '.json',
  '.yml',
  '.yaml',
  '.md',
  '.prisma',
  '.css',
  '.html',
  '.example',
]);

const CHECKS = [
  {
    name: 'Private key material',
    regex: /-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/,
  },
  {
    name: 'Cloud / third-party token literal',
    regex:
      /\b(?:AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,}|sk-(?:live|test|proj)-[A-Za-z0-9]{16,}|xox[baprs]-[A-Za-z0-9-]{10,})\b/,
  },
  {
    name: 'Hardcoded non-placeholder PostgreSQL password URI',
    regex:
      /postgresql:\/\/[^:\s/]+:(?!postgres@|<YOUR|example|test|changeme)[^@\s]{6,}@(?!localhost|127\.0\.0\.1)/i,
  },
  {
    name: 'Unsafe React HTML injection',
    regex: /\bdangerouslySetInnerHTML\b/,
    skipTests: true,
  },
  {
    name: 'Unsafe Prisma raw SQL interpolation',
    regex: /\$(?:queryRawUnsafe|executeRawUnsafe)\b/,
    skipTests: true,
  },
  {
    name: 'Dynamic eval execution',
    regex: /\beval\s*\(/,
    skipTests: true,
  },
];

function walkFiles(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(fullPath, results);
    } else if (!IGNORED_FILES.has(entry.name)) {
      const ext = path.extname(entry.name).toLowerCase();
      if (TEXT_EXTENSIONS.has(ext) || entry.name.startsWith('.env')) {
        results.push(fullPath);
      }
    }
  }
  return results;
}

export function runSecurityScan(rootDir = ROOT_DIR) {
  const files = walkFiles(rootDir);
  const findings = [];

  for (const filePath of files) {
    const relPath = path.relative(rootDir, filePath).replace(/\\/g, '/');
    const isTestFile =
      relPath.startsWith('server/test/') ||
      relPath.startsWith('client/src/test/') ||
      relPath.startsWith('e2e/');
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split(/\r?\n/);
    lines.forEach((line, idx) => {
      for (const rule of CHECKS) {
        if (rule.skipTests && isTestFile) continue;
        if (rule.regex.test(line)) {
          findings.push({
            rule: rule.name,
            file: relPath,
            line: idx + 1,
          });
        }
      }
    });
  }

  return {
    scannedFiles: files.length,
    findings,
  };
}

const isMain =
  process.argv[1] && path.resolve(process.argv[1]).toLowerCase() === __filename.toLowerCase();

if (isMain) {
  const report = runSecurityScan();
  console.info(JSON.stringify(report, null, 2));
  if (report.findings.length > 0) {
    process.exitCode = 1;
  }
}
