#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const pkgRoot = path.resolve(__dirname, '..');

const CYAN = '\x1b[36m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const BOLD = '\x1b[1m';
const DIM = '\x1b[2m';
const RESET = '\x1b[0m';

function readPkgVersion() {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(pkgRoot, 'package.json'), 'utf8'));
    return pkg.version || '1.0.0';
  } catch {
    return '1.0.0';
  }
}

function printBanner() {
  const version = readPkgVersion();
  console.log(`
${CYAN}${BOLD}  ╔══════════════════════════════════════════════════════════════╗
  ║   📊 GanttGL v${version} — WebGL & Canvas Gantt Chart for React  ║
  ╚══════════════════════════════════════════════════════════════╝${RESET}
`);
}

function printHelp() {
  printBanner();
  console.log(`${BOLD}Usage:${RESET}
  npx ganttgl <command> [options]

${BOLD}Commands:${RESET}
  ${GREEN}init${RESET} [target-file]      Generate a ready-to-use <GanttGLBoard /> component in your React project
                          (Default: src/components/GanttGLBoard.tsx)
  ${GREEN}create${RESET} <project-name>   Scaffold a new Vite + React + TypeScript + GanttGL starter app
  ${GREEN}demo${RESET}                    Launch the interactive GanttGL Studio & Docs server
  ${GREEN}doctor${RESET}                  Verify Node.js, package build artifacts, and environment readiness
  ${GREEN}help${RESET}                    Show this help message

${BOLD}Examples:${RESET}
  ${DIM}# 1. Install GanttGL into an existing React project:${RESET}
  npm install ganttgl

  ${DIM}# 2. Generate a starter GanttGLBoard.tsx component:${RESET}
  npx ganttgl init

  ${DIM}# 3. Create a standalone starter app:${RESET}
  npx ganttgl create my-gantt-app
`);
}

const STARTER_COMPONENT_TEMPLATE = `import React, { useState } from 'react';
import { GanttGL, type GanttGroup } from 'ganttgl';

const INITIAL_GROUPS: GanttGroup[] = [
  {
    id: 'discovery',
    name: 'Phase 1 · Discovery',
    color: '#2563eb',
    items: [
      { id: 't1', title: 'Stakeholder Interviews', startDayOffset: 0, durationDays: 3, progress: 100, assignee: 'Alex' },
      { id: 't2', title: 'Architecture Spec', startDayOffset: 3, durationDays: 4, progress: 80, assignee: 'Maya', dependencies: ['t1'] },
    ],
  },
  {
    id: 'engineering',
    name: 'Phase 2 · Engineering',
    color: '#0d9488',
    items: [
      { id: 't3', title: 'WebGL Timeline Core', startDayOffset: 7, durationDays: 6, progress: 60, assignee: 'Liam', dependencies: ['t2'] },
      { id: 't4', title: 'Drag & Resize UX', startDayOffset: 10, durationDays: 5, progress: 35, assignee: 'Sophia', dependencies: ['t2'] },
      { id: 't5', title: 'QA & Launch', startDayOffset: 15, durationDays: 3, progress: 0, badge: 'MILESTONE', highlight: true, dependencies: ['t3', 't4'] },
    ],
  },
];

export function GanttGLBoard() {
  const [groups, setGroups] = useState<GanttGroup[]>(INITIAL_GROUPS);

  return (
    <div style={{ padding: 24, minHeight: '100vh', background: '#06070B' }}>
      <GanttGL
        groups={groups}
        onChange={setGroups}
        theme="apple-dark"
        locale="en"
        workdaysOnly
        showProgress
        showDependencies
        showTodayMarker
        editable
      />
    </div>
  );
}

export default GanttGLBoard;
`;

function handleInit(rawArgs) {
  printBanner();
  let dirOpt = null;
  let nameOpt = null;
  let positionalPath = null;

  for (let i = 0; i < rawArgs.length; i++) {
    const arg = rawArgs[i];
    if (arg === '--dir' || arg === '-d') {
      dirOpt = rawArgs[++i];
    } else if (arg === '--name' || arg === '-n') {
      nameOpt = rawArgs[++i];
    } else if (!arg.startsWith('-') && !positionalPath) {
      positionalPath = arg;
    }
  }

  const componentName = (nameOpt || 'GanttGLBoard').replace(/\.(tsx|ts|jsx|js)$/i, '');
  const defaultRelPath = path.join(dirOpt || 'src/components', `${componentName}.tsx`);
  const outPath = path.resolve(process.cwd(), positionalPath || defaultRelPath);
  const outDir = path.dirname(outPath);

  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const content = STARTER_COMPONENT_TEMPLATE.replace(/GanttGLBoard/g, componentName);
  fs.writeFileSync(outPath, content, 'utf8');

  console.log(`${GREEN}✔ Created GanttGL starter component at:${RESET} ${BOLD}${outPath}${RESET}`);
  console.log(`
${BOLD}Next steps:${RESET}
  1. Install ${CYAN}ganttgl${RESET}: ${YELLOW}npm install ganttgl${RESET}
  2. Import ${CYAN}<${componentName} />${RESET} inside your ${BOLD}App.tsx${RESET}
`);
}

function handleCreate(projectName) {
  printBanner();
  if (!projectName) {
    console.error(`${YELLOW}⚠ Please specify a project directory name:${RESET}\n  npx ganttgl create my-gantt-app`);
    process.exit(1);
  }

  const targetDir = path.resolve(process.cwd(), projectName);
  if (fs.existsSync(targetDir) && fs.readdirSync(targetDir).length > 0) {
    console.error(`${YELLOW}⚠ Target directory "${projectName}" already exists and is not empty.${RESET}`);
    process.exit(1);
  }

  fs.mkdirSync(path.join(targetDir, 'src', 'components'), { recursive: true });

  const appPkg = {
    name: projectName.toLowerCase().replace(/[^a-z0-9-_]/g, '-'),
    private: true,
    version: '0.1.0',
    type: 'module',
    scripts: { dev: 'vite', build: 'tsc && vite build', preview: 'vite preview' },
    dependencies: { react: '^18.3.1', 'react-dom': '^18.3.1', ganttgl: `^${readPkgVersion()}` },
    devDependencies: {
      '@types/react': '^18.3.18',
      '@types/react-dom': '^18.3.5',
      '@vitejs/plugin-react': '^4.3.4',
      typescript: '~5.7.3',
      vite: '^6.2.0',
    },
  };

  fs.writeFileSync(path.join(targetDir, 'package.json'), JSON.stringify(appPkg, null, 2), 'utf8');
  fs.writeFileSync(
    path.join(targetDir, 'index.html'),
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${projectName} — GanttGL</title>
  </head>
  <body style="margin:0;padding:0;">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
    'utf8'
  );
  fs.writeFileSync(
    path.join(targetDir, 'vite.config.ts'),
    `import { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\n\nexport default defineConfig({ plugins: [react()] });\n`,
    'utf8'
  );
  fs.writeFileSync(
    path.join(targetDir, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: {
        target: 'ES2022',
        lib: ['ES2022', 'DOM', 'DOM.Iterable'],
        module: 'ESNext',
        moduleResolution: 'bundler',
        jsx: 'react-jsx',
        strict: true,
        skipLibCheck: true,
        noEmit: true,
      },
      include: ['src'],
    }, null, 2),
    'utf8'
  );
  fs.writeFileSync(path.join(targetDir, 'src', 'components', 'GanttGLBoard.tsx'), STARTER_COMPONENT_TEMPLATE, 'utf8');
  fs.writeFileSync(
    path.join(targetDir, 'src', 'App.tsx'),
    `import React from 'react';\nimport { GanttGLBoard } from './components/GanttGLBoard';\n\nexport default function App() {\n  return <GanttGLBoard />;\n}\n`,
    'utf8'
  );
  fs.writeFileSync(
    path.join(targetDir, 'src', 'main.tsx'),
    `import React from 'react';\nimport ReactDOM from 'react-dom/client';\nimport App from './App';\n\nReactDOM.createRoot(document.getElementById('root')!).render(\n  <React.StrictMode><App /></React.StrictMode>\n);\n`,
    'utf8'
  );

  console.log(`${GREEN}✔ Scaffolded new GanttGL project in:${RESET} ${BOLD}${targetDir}${RESET}\n`);
  console.log(`  ${CYAN}cd ${projectName}${RESET}\n  ${CYAN}npm install${RESET}\n  ${CYAN}npm run dev${RESET}\n`);
}

function handleDoctor() {
  printBanner();
  const esmBundle = path.join(pkgRoot, 'dist', 'lib', 'ganttgl.js');
  const cjsBundle = path.join(pkgRoot, 'dist', 'lib', 'ganttgl.cjs');
  const dtsBundle = path.join(pkgRoot, 'dist', 'lib', 'types', 'index.d.ts');
  const demoIndex = path.join(pkgRoot, 'dist', 'index.html');

  console.log(`${BOLD}Environment & Package Diagnostics:${RESET}`);
  console.log(`  • Node.js Runtime : ${GREEN}${process.version}${RESET}`);
  console.log(`  • Platform / Arch : ${process.platform} (${process.arch})`);
  console.log(`  • ESM Library     : ${fs.existsSync(esmBundle) ? `${GREEN}✔ Ready (dist/lib/ganttgl.js)${RESET}` : `${YELLOW}⚠ Missing (run npm run build:lib)${RESET}`}`);
  console.log(`  • CJS Library     : ${fs.existsSync(cjsBundle) ? `${GREEN}✔ Ready (dist/lib/ganttgl.cjs)${RESET}` : `${YELLOW}⚠ Missing (run npm run build:lib)${RESET}`}`);
  console.log(`  • TypeScript .d.ts: ${fs.existsSync(dtsBundle) ? `${GREEN}✔ Ready (dist/lib/types/index.d.ts)${RESET}` : `${YELLOW}⚠ Missing (run npm run build:lib)${RESET}`}`);
  console.log(`  • Demo SPA Bundle : ${fs.existsSync(demoIndex) ? `${GREEN}✔ Ready (dist/index.html)${RESET}` : `${YELLOW}⚠ Missing (run npm run build:demo)${RESET}`}`);
  console.log('');
}

function handleDemo() {
  printBanner();
  console.log(`${CYAN}Starting GanttGL Studio development server...${RESET}\n`);
  spawnSync('npx', ['vite'], { cwd: pkgRoot, stdio: 'inherit', shell: true });
}

const args = process.argv.slice(2);
const cmd = (args[0] || 'help').toLowerCase();

if (cmd === 'init' || cmd === 'setup') handleInit(args.slice(1));
else if (cmd === 'create') handleCreate(args[1]);
else if (cmd === 'doctor' || cmd === 'info' || cmd === 'check') handleDoctor();
else if (cmd === 'demo' || cmd === 'studio' || cmd === 'start') handleDemo();
else if (cmd === '-v' || cmd === '--version' || cmd === 'version') console.log(readPkgVersion());
else printHelp();
