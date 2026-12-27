import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const checkDist = process.argv.includes('--check-dist');
const errors = [];

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(fullPath));
    } else {
      files.push(fullPath);
    }
  }
  return files;
}

function rel(filePath) {
  return path.relative(ROOT, filePath);
}

// 1. Check JS files in src/ for dangerous DOM sinks and code execution
const srcFiles = walkFiles(path.join(ROOT, 'src')).filter(f => /\.(js|mjs|ts|jsx|tsx)$/.test(f));
const dangerousPatterns = [
  { name: 'innerHTML assignment', regex: /\.innerHTML\s*=/g },
  { name: 'outerHTML assignment', regex: /\.outerHTML\s*=/g },
  { name: 'insertAdjacentHTML', regex: /\.insertAdjacentHTML\s*\(/g },
  { name: 'document.write', regex: /\bdocument\.write\s*\(/g },
  { name: 'eval()', regex: /\beval\s*\(/g },
  { name: 'new Function()', regex: /\bnew\s+Function\s*\(/g },
];

for (const file of srcFiles) {
  const content = fs.readFileSync(file, 'utf8');
  for (const { name, regex } of dangerousPatterns) {
    if (regex.test(content)) {
      errors.push(`[DOM/JS] Forbidden ${name} found in ${rel(file)}`);
    }
  }
}

// 2. Check index.html for security meta tags and safe external links
const indexPath = path.join(ROOT, 'index.html');
if (!fs.existsSync(indexPath)) {
  errors.push('[HTML] index.html not found');
} else {
  const html = fs.readFileSync(indexPath, 'utf8');

  const cspMatch = html.match(/<meta\s+http-equiv=["']Content-Security-Policy["']\s+content=(?:"([^"]+)"|'([^']+)')/i);
  if (!cspMatch) {
    errors.push('[Headers] Missing Content-Security-Policy <meta> tag in index.html');
  } else {
    const csp = cspMatch[1] || cspMatch[2] || '';
    if (/script-src[^;]*'unsafe-eval'/i.test(csp) || /script-src[^;]*'unsafe-inline'/i.test(csp)) {
      errors.push('[Headers] CSP script-src must not allow unsafe-inline or unsafe-eval');
    }
    if (!/object-src\s+'none'/i.test(csp)) {
      errors.push("[Headers] CSP must include object-src 'none'");
    }
  }

  if (!/<meta\s+name=["']referrer["']\s+content=["']strict-origin-when-cross-origin["']/i.test(html)) {
    errors.push('[Headers] Missing strict Referrer-Policy <meta> tag in index.html');
  }

  // Check all target="_blank" anchors in index.html
  const anchorTags = html.match(/<a\b[^>]*target=["']_blank["'][^>]*>/gi) || [];
  for (const tag of anchorTags) {
    const relMatch = tag.match(/rel=["']([^"']+)["']/i);
    const relTokens = relMatch ? relMatch[1].toLowerCase().split(/\s+/) : [];
    if (!relTokens.includes('noopener') || !relTokens.includes('noreferrer')) {
      errors.push(`[Links] External link with target="_blank" missing rel="noopener noreferrer": ${tag}`);
    }
  }
}

// 3. Scan source & workflow files for hardcoded secrets
const filesToScan = [
  indexPath,
  ...srcFiles,
  ...walkFiles(path.join(ROOT, '.github')),
].filter(f => fs.existsSync(f));

const secretPatterns = [
  { name: 'AWS Access Key', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'GitHub Token', regex: /\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,}\b/ },
  { name: 'GitHub Fine-grained PAT', regex: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/ },
  { name: 'Private Key Block', regex: /-----BEGIN (RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/ },
];

for (const file of filesToScan) {
  const content = fs.readFileSync(file, 'utf8');
  for (const { name, regex } of secretPatterns) {
    if (regex.test(content)) {
      errors.push(`[Secrets] Potential ${name} detected in ${rel(file)}`);
    }
  }
}

// 4. Optional dist/ verification after build
if (checkDist) {
  const distDir = path.join(ROOT, 'dist');
  if (!fs.existsSync(distDir)) {
    errors.push('[Build] dist/ directory does not exist');
  } else {
    const distFiles = walkFiles(distDir);
    for (const file of distFiles) {
      if (file.endsWith('.map')) {
        errors.push(`[Build] Source map should not be deployed: ${rel(file)}`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error('Security checks failed:\n' + errors.map(e => `  - ${e}`).join('\n'));
  process.exit(1);
}

console.log('All security checks passed.');
