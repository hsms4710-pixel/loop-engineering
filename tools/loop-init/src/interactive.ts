/**
 * Interactive mode for loop-init
 * 
 * Provides a guided experience for users who want to set up loops
 * without knowing all the details upfront.
 */

import prompts from 'prompts';
import path from 'node:path';
import { readFile, access } from 'node:fs/promises';

export interface InteractiveOptions {
  targetDir: string;
  pattern?: string;
  tool?: string;
}

export interface InteractiveResult {
  pattern: string;
  tool: string;
  targetDir: string;
  dryRun: boolean;
}

// Available patterns
const PATTERNS = [
  {
    id: 'daily-triage',
    name: 'Daily Triage',
    description: 'Scan repo health, merge findings into STATE.md. Low-risk.',
    level: 'L1',
  },
  {
    id: 'pr-babysitter',
    name: 'PR Babysitter',
    description: 'Watch PRs, nudge stale ones, verify CI + review.',
    level: 'L2',
  },
  {
    id: 'ci-sweeper',
    name: 'CI Sweeper',
    description: 'Triage failing CI, attempt fixes in worktree.',
    level: 'L2',
  },
  {
    id: 'dependency-sweeper',
    name: 'Dependency Sweeper',
    description: 'Scan deps, patch-only auto-fix, escalate risky bumps.',
    level: 'L2',
  },
  {
    id: 'post-merge-cleanup',
    name: 'Post-Merge Cleanup',
    description: 'Scan recent merges, small cleanup fixes only.',
    level: 'L1',
  },
  {
    id: 'changelog-drafter',
    name: 'Changelog Drafter',
    description: 'Scan merges, draft categorized release notes.',
    level: 'L1',
  },
  {
    id: 'issue-triage',
    name: 'Issue Triage',
    description: 'Scan open issues, propose labels and priority.',
    level: 'L1',
  },
] as const;

type PatternId = typeof PATTERNS[number]['id'];

// Available tools
const TOOLS = [
  { id: 'grok', name: 'Grok (X AI)' },
  { id: 'claude', name: 'Claude Code' },
  { id: 'codex', name: 'Codex (OpenAI)' },
] as const;

type ToolId = typeof TOOLS[number]['id'];

/**
 * Detect existing loop setup in target directory
 */
async function detectExistingSetup(targetDir: string): Promise<{
  hasState: boolean;
  hasLoop: boolean;
  hasAgents: boolean;
  patterns: string[];
}> {
  const result = {
    hasState: false,
    hasLoop: false,
    hasAgents: false,
    patterns: [] as string[],
  };

  try {
    const stateContent = await readFile(path.join(targetDir, 'STATE.md'), 'utf8');
    result.hasState = true;
    
    // Extract patterns from STATE.md
    const patternMatches = stateContent.match(/(?:pattern[s]?[\s]*[:=][\s]*)?([\w\-]+)/gi);
    if (patternMatches) {
      result.patterns = patternMatches.map(m => m.replace(/pattern[s]?[\s]*[:=][\s]*/i, ''));
    }
  } catch {
    // STATE.md doesn't exist
  }

  try {
    await access(path.join(targetDir, 'LOOP.md'));
    result.hasLoop = true;
  } catch {
    // LOOP.md doesn't exist
  }

  try {
    await access(path.join(targetDir, 'AGENTS.md'));
    result.hasAgents = true;
  } catch {
    // AGENTS.md doesn't exist
  }

  return result;
}

/**
 * Format pattern options for prompts
 */
function formatPatternOptions(): Array<{ title: string; value: PatternId; description: string }> {
  return PATTERNS.map(p => ({
    title: `${p.name} (${p.level})`,
    value: p.id,
    description: p.description,
  }));
}

/**
 * Format tool options for prompts
 */
function formatToolOptions(): Array<{ title: string; value: ToolId }> {
  return TOOLS.map(t => ({
    title: t.name,
    value: t.id,
  }));
}

/**
 * Run interactive setup
 */
export async function runInteractive(options: InteractiveOptions): Promise<InteractiveResult | null> {
  const { targetDir } = options;

  console.log('\n🤖 Welcome to Loop Engineering Setup!\n');

  // Detect existing setup
  const existing = await detectExistingSetup(targetDir);
  
  if (existing.hasState && existing.hasLoop) {
    console.log('📋 Existing Loop setup detected:');
    console.log(`   - STATE.md: ${existing.hasState ? '✓' : '✗'}`);
    console.log(`   - LOOP.md: ${existing.hasLoop ? '✓' : '✗'}`);
    console.log(`   - AGENTS.md: ${existing.hasAgents ? '✓' : '✗'}`);
    if (existing.patterns.length > 0) {
      console.log(`   - Patterns: ${existing.patterns.join(', ')}`);
    }
    console.log('');

    // Ask if user wants to add another pattern or reconfigure
    const action = await prompts([
      {
        type: 'select',
        name: 'action',
        message: 'What would you like to do?',
        choices: [
          { title: 'Add another pattern', value: 'add' },
          { title: 'Reconfigure existing setup', value: 'reconfigure' },
          { title: 'View current configuration', value: 'view' },
          { title: 'Cancel', value: 'cancel' },
        ],
      },
    ], { onCancel: () => process.exit(0) });

    if (action.action === 'cancel') {
      return null;
    }

    if (action.action === 'view') {
      console.log('\nCurrent configuration:');
      console.log(`   Target directory: ${targetDir}`);
      console.log(`   Existing files: ${existing.hasState ? 'STATE.md ' : ''}${existing.hasLoop ? 'LOOP.md ' : ''}${existing.hasAgents ? 'AGENTS.md' : ''}`.trim());
      if (existing.patterns.length > 0) {
        console.log(`   Patterns: ${existing.patterns.join(', ')}`);
      }
      return null;
    }
  }

  // Select pattern
  const patternChoice = await prompts([
    {
      type: 'select',
      name: 'pattern',
      message: 'Choose a loop pattern:',
      choices: formatPatternOptions(),
    },
  ], { onCancel: () => process.exit(0) });

  const pattern = patternChoice.pattern;

  // Select tool
  const toolChoice = await prompts([
    {
      type: 'select',
      name: 'tool',
      message: 'Which AI coding tool are you using?',
      choices: formatToolOptions(),
    },
  ], { onCancel: () => process.exit(0) });

  const tool = toolChoice.tool;

  // Dry run option
  const dryRunChoice = await prompts([
    {
      type: 'confirm',
      name: 'dryRun',
      message: 'Run in dry-run mode? (shows what would be created without making changes)',
      initial: false,
    },
  ], { onCancel: () => process.exit(0) });

  // Summary
  console.log('\n✅ Setup complete!');
  console.log(`   Pattern: ${pattern}`);
  console.log(`   Tool: ${tool}`);
  console.log(`   Target: ${targetDir}`);
  console.log(`   Dry run: ${dryRunChoice.dryRun ? 'yes' : 'no'}`);
  console.log('');

  return {
    pattern,
    tool,
    targetDir,
    dryRun: dryRunChoice.dryRun,
  };
}

/**
 * Print help text for interactive mode
 */
export function printInteractiveHelp(): void {
  console.log(`
loop-init interactive mode

Usage:
  loop-init --interactive [target-dir]
  loop-init -i [target-dir]

This mode provides a guided experience for setting up loops.

Available patterns:
${PATTERNS.map(p => `  - ${p.id}: ${p.description} [${p.level}]`).join('\n')}

Available tools:
${TOOLS.map(t => `  - ${t.id}: ${t.name}`).join('\n')}

Examples:
  loop-init --interactive
  loop-init -i ./my-project
`);
}