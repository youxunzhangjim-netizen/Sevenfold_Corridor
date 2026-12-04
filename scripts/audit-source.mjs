#!/usr/bin/env node
/**
 * Deterministic Anti-AI-Slop, Safety, and Architecture Auditor
 * Modeled after Impeccable (Paul Bakaus), AntiSlopUI, and hallmark sloplint.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DEFAULT_TARGETS = [
  'personal_sideproject/Monetize/Pubfigure_Clustercraft',
  'personal_sideproject/Monetize/TWFinMap',
  'personal_sideproject/Monetize/FirstPrinciplesTech/widgets',
  'personal_sideproject/Monetize/LeverLab',
  'personal_sideproject/Monetize/TWPropTax',
];

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const jsonMode = process.argv.includes('--json');
const targets = args.length > 0 ? args : DEFAULT_TARGETS;

const SOURCE_EXTS = new Set(['.ts', '.tsx', '.css', '.html']);
const IGNORE_DIRS = new Set(['node_modules', 'dist', '.git', 'coverage', '__pycache__']);

function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, acc);
    } else if (SOURCE_EXTS.has(path.extname(entry.name))) {
      acc.push(full);
    }
  }
  return acc;
}

const LINE_RULES = [
  {
    id: 'SLOP_PURPLE_GRADIENT',
    severity: 'ERROR',
    category: 'anti-slop',
    regex: /\b(from|via|to)-(purple|violet|fuchsia|pink)-(400|500|600|700)\b/,
    message: 'Banned generic AI-slop purple/pink gradient class detected.',
  },
  {
    id: 'SLOP_INTER_DEFAULT',
    severity: 'ERROR',
    category: 'anti-slop',
    regex: /font-family\s*:\s*['"]?Inter['"]?/i,
    message: 'Default Inter font-family detected; use domain-calibrated typography.',
  },
  {
    id: 'SLOP_HYPE_BADGE',
    severity: 'WARN',
    category: 'anti-slop',
    regex: /\b(AI-Powered|Next-Gen AI|Revolutionary AI|Supercharge your)\b/i,
    message: 'Generic AI marketing buzzword detected; replace with concrete engineering copy.',
  },
  {
    id: 'SAFETY_DANGEROUS_HTML',
    severity: 'ERROR',
    category: 'safety',
    regex: /dangerouslySetInnerHTML/,
    message: 'Unsafe dangerouslySetInnerHTML sink detected.',
  },
  {
    id: 'SAFETY_EVAL',
    severity: 'ERROR',
    category: 'safety',
    regex: /\b(eval|new Function)\s*\(/,
    message: 'Dynamic code execution (eval / new Function) is forbidden.',
  },
  {
    id: 'RELIABILITY_SILENT_CATCH',
    severity: 'ERROR',
    category: 'reliability',
    regex: /catch\s*(\([^)]*\))?\s*\{\s*\}/,
    message: 'Silent empty catch block detected; handle or surface errors explicitly.',
  },
  {
    id: 'TS_EXPLICIT_ANY',
    severity: 'WARN',
    category: 'reliability',
    regex: /:\s*any\b/,
    message: 'Explicit TypeScript `any` detected; prefer strict typed schemas or `unknown`.',
  },
];

function auditTarget(relTarget) {
  const absTarget = path.resolve(ROOT, relTarget);
  const findings = [];
  if (!fs.existsSync(absTarget)) {
    return {
      target: relTarget,
      exists: false,
      filesScanned: 0,
      errors: 1,
      warnings: 0,
      score: 0,
      findings: [{ id: 'MISSING_TARGET', severity: 'ERROR', category: 'structure', file: relTarget, line: 0, message: 'Target directory does not exist.' }],
    };
  }

  const files = walk(absTarget);
  let hasTabularNums = false;
  let hasErrorBoundary = false;
  let hasDisclaimerText = false;
  let hasAffiliateDisclosure = false;
  let hasFitnessDisclaimer = false;

  for (const file of files) {
    const relFile = path.relative(ROOT, file).replace(/\\/g, '/');
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split(/\r?\n/);
    const isTest = /\.(test|spec)\.(ts|tsx)$/.test(relFile);
    const isEngine = relFile.includes('/src/engine/');

    if (/tabular-nums/.test(content)) hasTabularNums = true;
    if (/ErrorBoundary|componentDidCatch|getDerivedStateFromError/.test(content)) hasErrorBoundary = true;
    if (/educational|not\s+(personalized\s+)?(tax|financial|investment)\s+advice|僅供參考|非個人投資或稅務建議/i.test(content)) {
      hasDisclaimerText = true;
    }
    if (/affiliate|referral|聯盟行銷|合作夥伴/i.test(content)) hasAffiliateDisclosure = true;
    if (/fitness|medical advice|informational|tendon|consult a qualified/i.test(content)) {
      hasFitnessDisclaimer = true;
    }

    if (isEngine && !isTest) {
      lines.forEach((line, idx) => {
        if (/from\s+['"]react['"]|\b(window|document)\.[a-zA-Z_$]/.test(line)) {
          findings.push({
            id: 'ARCH_ENGINE_UI_LEAK',
            severity: 'ERROR',
            category: 'architecture',
            file: relFile,
            line: idx + 1,
            message: 'Pure domain engine under src/engine/ must not import React or access DOM globals.',
          });
        }
      });
    }

    if (!isTest) {
      lines.forEach((line, idx) => {
        for (const rule of LINE_RULES) {
          if (rule.regex.test(line)) {
            findings.push({
              id: rule.id,
              severity: rule.severity,
              category: rule.category,
              file: relFile,
              line: idx + 1,
              message: rule.message,
            });
          }
        }
      });
    }
  }

  // Structural checks
  const headersPath = path.join(absTarget, 'public', '_headers');
  if (!fs.existsSync(headersPath)) {
    findings.push({
      id: 'SAFETY_MISSING_HEADERS',
      severity: 'ERROR',
      category: 'safety',
      file: `${relTarget}/public/_headers`,
      line: 0,
      message: 'Missing Cloudflare Pages security _headers file.',
    });
  }

  if (!hasTabularNums) {
    findings.push({
      id: 'SLOP_MISSING_TABULAR_NUMS',
      severity: 'ERROR',
      category: 'anti-slop',
      file: relTarget,
      line: 0,
      message: 'Numeric interfaces must declare `tabular-nums` for aligned data readouts.',
    });
  }

  if (!hasErrorBoundary) {
    findings.push({
      id: 'RELIABILITY_MISSING_ERROR_BOUNDARY',
      severity: 'ERROR',
      category: 'reliability',
      file: relTarget,
      line: 0,
      message: 'Missing React ErrorBoundary for customer-safe crash recovery.',
    });
  }

  if (relTarget.includes('TWFinMap')) {
    if (!hasDisclaimerText) {
      findings.push({
        id: 'COMPLIANCE_MISSING_FIN_DISCLAIMER',
        severity: 'ERROR',
        category: 'safety',
        file: relTarget,
        line: 0,
        message: 'Financial calculator must render an educational non-advice disclaimer.',
      });
    }
    if (!hasAffiliateDisclosure) {
      findings.push({
        id: 'COMPLIANCE_MISSING_AFFILIATE_DISCLOSURE',
        severity: 'ERROR',
        category: 'safety',
        file: relTarget,
        line: 0,
        message: 'Financial comparison app must render an explicit affiliate disclosure.',
      });
    }
  }

  if (relTarget.includes('TWPropTax') && !hasDisclaimerText) {
    findings.push({
      id: 'COMPLIANCE_MISSING_PROPTAX_DISCLAIMER',
      severity: 'ERROR',
      category: 'safety',
      file: relTarget,
      line: 0,
      message: 'Real estate/tax workstation must render a non-advice professional disclaimer.',
    });
  }

  if (relTarget.includes('LeverLab') && !hasFitnessDisclaimer) {
    findings.push({
      id: 'COMPLIANCE_MISSING_FITNESS_DISCLAIMER',
      severity: 'ERROR',
      category: 'safety',
      file: relTarget,
      line: 0,
      message: 'Calisthenics biomechanics app must render a general fitness/non-medical disclaimer.',
    });
  }

  const errors = findings.filter((f) => f.severity === 'ERROR').length;
  const warnings = findings.filter((f) => f.severity === 'WARN').length;
  const score = Math.max(0, 100 - errors * 15 - warnings * 3);

  return {
    target: relTarget,
    exists: true,
    filesScanned: files.length,
    errors,
    warnings,
    score,
    findings,
  };
}

const results = targets.map(auditTarget);
const totalErrors = results.reduce((sum, r) => sum + r.errors, 0);

if (jsonMode) {
  console.log(JSON.stringify({ totalErrors, results }, null, 2));
} else {
  for (const r of results) {
    console.log(`\n[${r.errors === 0 ? 'PASS' : 'FAIL'}] ${r.target} — Score: ${r.score}/100 (${r.filesScanned} files, ${r.errors} errors, ${r.warnings} warnings)`);
    for (const f of r.findings) {
      console.log(`  ${f.severity.padEnd(5)} [${f.id}] ${f.file}${f.line ? ':' + f.line : ''} — ${f.message}`);
    }
  }
}

process.exit(totalErrors > 0 ? 1 : 0);
