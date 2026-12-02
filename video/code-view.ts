import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { repositoryDirectory, storeReservationFile } from './config';
import type { ThemeColors } from './theme';

const keywords = new Set([
  'async',
  'await',
  'catch',
  'const',
  'else',
  'export',
  'from',
  'function',
  'if',
  'import',
  'instanceof',
  'new',
  'return',
  'throw',
  'try',
  'type',
  'typeof',
]);

const tokenPattern =
  /(\/\/.*)|('(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b\d+\b)|([A-Za-z_$][\w$]*)|(\s+)|([^\sA-Za-z_$\d]+)/g;

function escapeHtml(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function highlightLine(line: string): string {
  let html = '';
  let previous = '';
  for (const match of line.matchAll(tokenPattern)) {
    const [text, comment, string, number, word] = match;
    const escaped = escapeHtml(text);
    const rest = line.slice((match.index ?? 0) + text.length);
    let kind = 'punctuation';
    if (comment !== undefined) {
      kind = 'comment';
    } else if (string !== undefined || number !== undefined) {
      kind = 'literal';
    } else if (word !== undefined) {
      if (keywords.has(word)) {
        kind = 'keyword';
      } else if (/^[A-Z]/.test(word)) {
        kind = 'type';
      } else if (rest.startsWith('(') && previous === '.') {
        kind = 'method';
      } else {
        kind = 'plain';
      }
    } else if (match[5] !== undefined) {
      html += escaped;
      continue;
    }
    html += `<span class="${kind}">${escaped}</span>`;
    previous = text.trim() === '' ? previous : text.slice(-1);
  }
  return html;
}

declare global {
  interface Window {
    codeView?: {
      overview: (line: number) => void;
      highlight: (first: number, last: number) => void;
    };
  }
}

/* A step is the first and last line, counted from 1, that a caption talks about. */
export type LineRange = { first: number; last: number };

export function findLineRange(lines: string[], startMarker: string, endMarker: string): LineRange {
  const first = lines.findIndex((line) => line.includes(startMarker));
  const last = lines.findIndex((line, index) => index >= first && line.includes(endMarker));
  if (first === -1 || last === -1) {
    throw new Error(`The code view cannot find "${startMarker}" to "${endMarker}".`);
  }
  return { first: first + 1, last: last + 1 };
}

export async function readSourceLines(): Promise<string[]> {
  const source = await readFile(path.join(repositoryDirectory, storeReservationFile), 'utf8');
  return source.trimEnd().split('\n');
}

export function renderCodeView(lines: string[], colors: ThemeColors): string {
  const rows = lines
    .map(
      (line, index) =>
        `<div class="line" data-line="${index + 1}"><span class="number">${index + 1}</span><span class="code">${highlightLine(line) || ' '}</span></div>`,
    )
    .join('');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${storeReservationFile}</title>
<style>
  html, body { margin: 0; height: 100%; background: ${colors.night}; overflow: hidden; }
  .file { position: absolute; left: 96px; top: 44px; margin: 0; color: ${colors.boneMuted}; font: 500 22px/1 ui-monospace, 'SF Mono', Menlo, monospace; letter-spacing: 0.02em; }
  #pane { position: absolute; left: 96px; right: 96px; top: 100px; height: 770px; overflow: hidden; border-top: 1px solid ${colors.hairline}; border-bottom: 1px solid ${colors.hairline}; }
  .line { display: flex; height: 36px; font: 400 24px/36px ui-monospace, 'SF Mono', Menlo, monospace; white-space: pre; color: ${colors.bone}; opacity: 0.32; transition: opacity 500ms ease; box-sizing: border-box; border-left: 3px solid transparent; }
  #pane[data-dimmed='false'] .line, .line[data-lit='true'] { opacity: 1; }
  .line[data-lit='true'] { border-left-color: ${colors.amber}; background: ${colors.nightRaised}; }
  .number { width: 72px; flex: none; padding-right: 28px; text-align: right; color: ${colors.boneFaint}; }
  .keyword { color: ${colors.amber}; }
  .literal { color: ${colors.amberBright}; }
  .comment { color: ${colors.boneFaint}; font-style: italic; }
  .type { color: ${colors.boneMuted}; }
  .method { color: ${colors.bone}; font-weight: 700; }
  .plain { color: ${colors.bone}; }
  .punctuation { color: ${colors.boneMuted}; }
</style>
</head>
<body>
<p class="file">${storeReservationFile}</p>
<div id="pane" data-dimmed="false">${rows}</div>
<script>
  const pane = document.getElementById('pane');
  const lineHeight = 36;
  function scrollToLine(line) {
    pane.scrollTo({ top: Math.max(0, (line - 3) * lineHeight), behavior: 'smooth' });
  }
  window.codeView = {
    overview(line) {
      pane.dataset.dimmed = 'false';
      document.querySelectorAll('.line').forEach((row) => delete row.dataset.lit);
      scrollToLine(line);
    },
    highlight(first, last) {
      pane.dataset.dimmed = 'true';
      document.querySelectorAll('.line').forEach((row) => {
        const number = Number(row.dataset.line);
        row.dataset.lit = String(number >= first && number <= last);
      });
      scrollToLine(first);
    },
  };
</script>
</body>
</html>
`;
}
