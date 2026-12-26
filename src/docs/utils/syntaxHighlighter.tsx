import React from 'react';

const KEYWORD_SET = new Set([
  'import', 'from', 'export', 'default', 'const', 'let', 'var',
  'function', 'return', 'async', 'await', 'if', 'else', 'new',
  'type', 'interface', 'extends', 'implements', 'void', 'try',
  'catch', 'throw', 'CREATE', 'TABLE', 'PRIMARY', 'KEY', 'NOT',
  'NULL', 'REFERENCES', 'INT', 'TEXT', 'BOOLEAN', 'VARCHAR',
]);

const LITERAL_SET = new Set(['true', 'false', 'null', 'undefined']);

const GANTT_SYMBOLS = new Set([
  'GanttGL', 'GanttGroup', 'GanttTask', 'GanttRow', 'GanttProps',
  'GanttApi', 'GanttThemeTokens', 'GanttThemeName', 'GanttLocale',
  'GanttPopoverSlotProps', 'GanttCalendarOptions', 'GanttTreeDragSource',
  'WebGLGanttRenderer', 'buildGanttQuads', 'resolveGanttTheme',
  'layoutGroupsParallel', 'layoutGroupsSequential', 'addScheduleDays',
  'diffScheduleDays', 'ensureGanttOffsets', 'shiftGroupTasks',
  'reorderGanttTree', 'exportGanttToJSON', 'exportGanttToCSV',
  'detectBrowserLocale', 'React', 'useState', 'useRef', 'useEffect',
  'Promise', 'Date', 'JSON', 'Response', 'fetch',
]);

const CLI_SET = new Set(['npm', 'npx', 'pnpm', 'yarn', 'bun', 'GET', 'POST', 'PUT', 'PATCH', 'DELETE']);

const TOKEN_REGEX =
  /(\/\/.*$|#.*$|'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`|<\/?[A-Z][A-Za-z0-9]*|\/>|\b(?:import|from|export|default|const|let|var|function|return|async|await|if|else|new|type|interface|extends|implements|void|try|catch|throw|true|false|null|undefined|npm|npx|pnpm|yarn|bun|GET|POST|PUT|PATCH|DELETE|CREATE|TABLE|PRIMARY|KEY|NOT|NULL|REFERENCES|INT|TEXT|BOOLEAN|VARCHAR)\b|\b(?:GanttGL|GanttGroup|GanttTask|GanttRow|GanttProps|GanttApi|GanttThemeTokens|GanttThemeName|GanttLocale|GanttPopoverSlotProps|GanttCalendarOptions|GanttTreeDragSource|WebGLGanttRenderer|buildGanttQuads|resolveGanttTheme|layoutGroupsParallel|layoutGroupsSequential|addScheduleDays|diffScheduleDays|ensureGanttOffsets|shiftGroupTasks|reorderGanttTree|exportGanttToJSON|exportGanttToCSV|detectBrowserLocale|React|useState|useRef|useEffect|Promise|Date|JSON|Response|fetch)\b|\b\d+(?:\.\d+)?\b)/g;

/** Lightweight, theme-aware syntax highlighter for TSX, TS, JSON, SQL, and Bash snippets. */
export function renderHighlightedLine(line: string, isDark: boolean): React.ReactNode {
  const trimmed = line.trim();
  if (trimmed.startsWith('//') || trimmed.startsWith('#') || trimmed.startsWith('--')) {
    return (
      <span style={{ color: '#64748B', fontStyle: 'italic' }}>
        {line}
      </span>
    );
  }

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  TOKEN_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = TOKEN_REGEX.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }

    const token = match[0];
    let color = isDark ? '#E2E8F0' : '#0F172A';
    let fontWeight: number | undefined;
    let fontStyle: 'italic' | undefined;

    if (token.startsWith('//') || token.startsWith('#')) {
      color = '#64748B';
      fontStyle = 'italic';
    } else if (token.startsWith("'") || token.startsWith('"') || token.startsWith('`')) {
      color = isDark ? '#34D399' : '#047857';
    } else if (token.startsWith('<') || token === '/>') {
      color = isDark ? '#38BDF8' : '#0369A1';
      fontWeight = 600;
    } else if (KEYWORD_SET.has(token)) {
      color = isDark ? '#C084FC' : '#7C3AED';
      fontWeight = 600;
    } else if (LITERAL_SET.has(token)) {
      color = isDark ? '#F472B6' : '#BE185D';
      fontWeight = 600;
    } else if (GANTT_SYMBOLS.has(token)) {
      color = isDark ? '#38BDF8' : '#0284C7';
      fontWeight = 600;
    } else if (CLI_SET.has(token)) {
      color = isDark ? '#FBBF24' : '#B45309';
      fontWeight = 700;
    } else if (/^\d/.test(token)) {
      color = isDark ? '#FBBF24' : '#B45309';
    }

    parts.push(
      <span key={match.index} style={{ color, fontWeight, fontStyle }}>
        {token}
      </span>
    );
    lastIndex = TOKEN_REGEX.lastIndex;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }

  return parts.length > 0 ? parts : line || ' ';
}
