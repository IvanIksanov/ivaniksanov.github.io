/* Algorithms practice page: ordered task accordions, language switch, starter code and solutions. */
(() => {
  'use strict';

  const tasks = Array.isArray(window.ALGORITHM_TASKS) ? window.ALGORITHM_TASKS : [];
  const levels = window.ALGORITHM_LEVELS || {};
  const order = Array.isArray(window.ALGORITHM_ORDER) ? window.ALGORITHM_ORDER : [];
  const list = document.getElementById('algo-list');
  const empty = document.getElementById('algo-empty');
  if (!list) return;

  const orderIndex = new Map(order.map((id, index) => [id, index]));
  const levelIndex = Object.fromEntries(
    Object.entries(levels)
      .sort((a, b) => (a[1].order ?? 0) - (b[1].order ?? 0))
      .map(([level], index) => [level, index])
  );
  const orderedTasks = [...tasks].sort((a, b) => {
    const levelDiff = (levelIndex[a.level] ?? 99) - (levelIndex[b.level] ?? 99);
    if (levelDiff !== 0) return levelDiff;
    const ai = orderIndex.has(a.id) ? orderIndex.get(a.id) : Number.MAX_SAFE_INTEGER;
    const bi = orderIndex.has(b.id) ? orderIndex.get(b.id) : Number.MAX_SAFE_INTEGER;
    return ai - bi;
  });

  const taskById = new Map(orderedTasks.map(task => [task.id, task]));
  const storedLang = localStorage.getItem('algo-lang');
  const validFilters = new Set(['all', ...Object.keys(levels)]);
  const storedFilter = localStorage.getItem('algo-filter');
  let currentFilter = validFilters.has(storedFilter) ? storedFilter : 'all';
  let preferredLang = storedLang === 'python' ? 'python' : 'java';

  const JAVA_KEYWORDS = new Set([
    'abstract', 'assert', 'boolean', 'break', 'byte', 'case', 'catch', 'char', 'class',
    'const', 'continue', 'default', 'do', 'double', 'else', 'enum', 'extends', 'final',
    'finally', 'float', 'for', 'if', 'implements', 'import', 'instanceof', 'int',
    'interface', 'long', 'native', 'new', 'package', 'private', 'protected', 'public',
    'record', 'return', 'short', 'static', 'strictfp', 'super', 'switch', 'synchronized',
    'this', 'throw', 'throws', 'transient', 'try', 'var', 'void', 'volatile', 'while',
    'true', 'false', 'null'
  ]);
  const JAVA_TYPES = new Set([
    'String', 'Integer', 'Boolean', 'Character', 'Double', 'Long', 'Map', 'HashMap',
    'Set', 'HashSet', 'List', 'ArrayList', 'Deque', 'ArrayDeque', 'Arrays', 'System',
    'Math', 'Object', 'StringBuilder', 'Exception', 'Scanner', 'MAX_VALUE', 'MIN_VALUE'
  ]);
  const PYTHON_KEYWORDS = new Set([
    'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue', 'def', 'del',
    'elif', 'else', 'except', 'False', 'finally', 'for', 'from', 'global', 'if', 'import',
    'in', 'is', 'lambda', 'None', 'nonlocal', 'not', 'or', 'pass', 'raise', 'return',
    'True', 'try', 'while', 'with', 'yield'
  ]);
  const PYTHON_BUILTINS = new Set([
    'print', 'len', 'range', 'enumerate', 'set', 'dict', 'list', 'tuple', 'str', 'int',
    'float', 'bool', 'sorted', 'sum', 'min', 'max', 'abs', 'any', 'all', 'zip', 'map',
    'filter', 'reversed', 'isinstance'
  ]);

  const escapeHtml = value => String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const indent = (text, spaces) => {
    const pad = ' '.repeat(spaces);
    return String(text ?? '')
      .split('\n')
      .map(line => (line.trim() ? pad + line : ''))
      .join('\n');
  };

  function wrapText(text, width = 82) {
    const words = String(text ?? '').split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    for (const word of words) {
      if (line && (line + ' ' + word).length > width) {
        lines.push(line);
        line = word;
      } else {
        line = line ? line + ' ' + word : word;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function commentLines(text, prefix) {
    return wrapText(text).map(line => prefix + line).join('\n');
  }

  function highlightCode(code, lang) {
    const keywords = lang === 'python' ? PYTHON_KEYWORDS : JAVA_KEYWORDS;
    const types = lang === 'python' ? PYTHON_BUILTINS : JAVA_TYPES;
    const tokenRe = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/[^\n]*|#[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
    let result = '';
    let lastIndex = 0;
    let match;

    while ((match = tokenRe.exec(code))) {
      result += escapeHtml(code.slice(lastIndex, match.index));
      const token = match[0];
      let className = '';

      if (token.startsWith('"') || token.startsWith("'")) {
        className = 'tok-string';
      } else if (token.startsWith('//') || token.startsWith('#')) {
        className = 'tok-comment';
      } else if (/^\d/.test(token)) {
        className = 'tok-number';
      } else if (keywords.has(token)) {
        className = 'tok-keyword';
      } else if (types.has(token)) {
        className = 'tok-type';
      }

      result += className
        ? `<span class="${className}">${escapeHtml(token)}</span>`
        : escapeHtml(token);
      lastIndex = tokenRe.lastIndex;
    }

    result += escapeHtml(code.slice(lastIndex));
    return result;
  }

  function buildStarter(task, lang) {
    if (lang === 'python') {
      const condition = commentLines(task.condition, '# ');
      const data = indent(task.data?.python || '', 4);
      return [
        '# Условие:',
        condition,
        '',
        'def solve():',
        '    # Начальные данные:',
        data,
        '',
        '    # TODO: решение',
        '',
        'if __name__ == "__main__":',
        '    solve()'
      ].join('\n');
    }

    const condition = commentLines(task.condition, '// ');
    const data = indent(task.data?.java || '', 8);
    return [
      'import java.util.*;',
      '',
      'class Solution {',
      '    public static void main(String[] args) {',
      '        // Условие:',
      indent(condition, 8),
      '',
      '        // Начальные данные:',
      data,
      '',
      '        // TODO: решение',
      '    }',
      '}'
    ].join('\n');
  }

  function buildSolutionLines(task, lang) {
    const idea = window.ALGORITHM_IDEAS?.[task.id] || '';
    const lines = [];

    if (idea) {
      const prefix = lang === 'python' ? '# ' : '// ';
      lines.push(`${prefix}Главное:`);
      commentLines(idea, prefix).split('\n').forEach(line => lines.push(line));
      lines.push('');
    }

    if (lang === 'python') {
      lines.push('def solve():');
      String(task.python || '').split('\n').forEach(line => {
        lines.push(line.trim() ? '    ' + line : '');
      });
      lines.push('');
      lines.push('if __name__ == "__main__":');
      lines.push('    solve()');
      return lines;
    }

    lines.push('import java.util.*;');
    lines.push('');
    lines.push('class Solution {');
    lines.push('    public static void main(String[] args) {');
    String(task.java || '').split('\n').forEach(line => {
      lines.push(line.trim() ? '        ' + line : '');
    });
    lines.push('    }');
    lines.push('}');
    return lines;
  }

  function buildSolution(task, lang) {
    return buildSolutionLines(task, lang).join('\n');
  }

  function renderCodeLines(code, lang) {
    return highlightCode(code, lang)
      .split('\n')
      .map(line => `<span class="code-line">${line || ' '}</span>`)
      .join('');
  }

  function cardLang(card) {
    return card.dataset.lang === 'python' ? 'python' : 'java';
  }

  function codeForCard(card, task) {
    const lang = cardLang(card);
    return card.dataset.solution === 'true'
      ? buildSolution(task, lang)
      : buildStarter(task, lang);
  }

  function render() {
    if (!orderedTasks.length) {
      list.innerHTML = '';
      empty?.classList.add('is-visible');
      return;
    }

    list.innerHTML = orderedTasks.map(task => {
      const level = levels[task.level] || { label: task.level };
      const bodyId = `algo-body-${task.id}`;
      const lang = preferredLang;
      const javaActive = lang === 'java';
      const dataText = task.data?.[lang] || '';
      const starter = buildStarter(task, lang);

      return `
        <article class="algo-card" data-id="${escapeHtml(task.id)}" data-level="${escapeHtml(task.level)}" data-lang="${lang}" data-solution="false">
          <button type="button" class="algo-card__head" aria-expanded="false" aria-controls="${escapeHtml(bodyId)}">
            <span class="algo-card__title">${escapeHtml(task.title)}</span>
            <span class="algo-card__meta">
              <span class="algo-chip algo-chip--${escapeHtml(task.level)}">${escapeHtml(level.label)}</span>
              <span class="algo-topic">${escapeHtml(task.topic)}</span>
            </span>
            <svg class="algo-card__plus" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 5v14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
              <path d="M5 12h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
          </button>
          <div class="algo-card__body" id="${escapeHtml(bodyId)}" aria-hidden="true" inert>
            <div class="algo-card__body-inner">
            <p class="algo-condition">${escapeHtml(task.condition)}</p>
            <div class="algo-data">
              <div class="algo-data__head">
                <span class="algo-data__label">Начальные данные</span>
                <div class="algo-lang-switch" role="group" aria-label="Язык задачи">
                  <button type="button" class="algo-lang-btn${javaActive ? ' is-active' : ''}" data-lang="java" aria-pressed="${javaActive}">Java</button>
                  <button type="button" class="algo-lang-btn${javaActive ? '' : ' is-active'}" data-lang="python" aria-pressed="${!javaActive}">Python</button>
                </div>
              </div>
              <pre><code data-role="data">${escapeHtml(dataText)}</code></pre>
            </div>
            <div class="algo-actions">
              <button type="button" class="algo-btn algo-btn--tonal" data-action="copy-code">Скопировать код</button>
              <button type="button" class="algo-btn algo-btn--text" data-action="toggle-solution" aria-expanded="false">Показать решение</button>
              <span class="algo-copy-status" data-role="copy-status" aria-live="polite"></span>
            </div>
            <div class="algo-idea" data-role="idea" aria-hidden="true">
              <span class="algo-idea__label">Главное</span>
              <span class="algo-idea__text" data-role="idea-text"></span>
            </div>
            <div class="algo-code-head">
              <span class="algo-code-label" data-role="code-label">Код задачи</span>
            </div>
            <pre class="algo-code"><code data-role="code">${renderCodeLines(starter, lang)}</code></pre>
            </div>
          </div>
        </article>
      `;
    }).join('');

    applyFilter(currentFilter);
  }

  function setCardOpen(card, open) {
    const head = card.querySelector('.algo-card__head');
    const body = card.querySelector('.algo-card__body');
    if (!head || !body) return;
    head.setAttribute('aria-expanded', String(open));
    body.setAttribute('aria-hidden', String(!open));
    body.inert = !open;
    card.classList.toggle('is-open', open);
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  async function swapCode(card, code, lang, updateDetails) {
    const codeEl = card.querySelector('[data-role="code"]');
    const pre = card.querySelector('.algo-code');
    if (!codeEl || !pre) return;

    card._codeSwapVersion = (card._codeSwapVersion || 0) + 1;
    const version = card._codeSwapVersion;
    pre.getAnimations().forEach(animation => animation.cancel());

    const animate = card.classList.contains('is-open') && !reducedMotion.matches;
    let fade;
    if (animate) {
      fade = pre.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 115, easing: 'ease-in', fill: 'forwards'
      });
      try { await fade.finished; } catch (_) { return; }
      if (version !== card._codeSwapVersion) return;
    }

    const fromHeight = pre.getBoundingClientRect().height;
    codeEl.innerHTML = renderCodeLines(code, lang);
    updateDetails();
    const toHeight = pre.getBoundingClientRect().height;

    if (animate) {
      // Start the reveal before the next paint, so replacing the code never flashes.
      fade.cancel();
      const reveal = pre.animate([
        { height: `${fromHeight}px`, opacity: 0 },
        { height: `${toHeight}px`, opacity: 1 }
      ], { duration: 300, easing: 'cubic-bezier(.22, 1, .36, 1)' });
      reveal.finished.catch(() => {});
    }
  }

  function setSolutionVisible(card, visible) {
    const task = taskById.get(card.dataset.id);
    if (!task) return;
    const label = card.querySelector('[data-role="code-label"]');
    const toggle = card.querySelector('[data-action="toggle-solution"]');
    if (!toggle) return;

    card.dataset.solution = String(visible);
    const lang = cardLang(card);
    const code = visible ? buildSolution(task, lang) : buildStarter(task, lang);
    const idea = window.ALGORITHM_IDEAS?.[task.id] || '';
    const ideaEl = card.querySelector('[data-role="idea"]');
    const ideaText = card.querySelector('[data-role="idea-text"]');

    toggle.textContent = visible ? 'Скрыть решение' : 'Показать решение';
    toggle.setAttribute('aria-expanded', String(visible));
    swapCode(card, code, lang, () => {
      if (label) label.textContent = visible ? 'Решение' : 'Код задачи';
      if (ideaEl) {
        ideaEl.classList.toggle('is-visible', Boolean(visible && idea));
        ideaEl.setAttribute('aria-hidden', String(!visible || !idea));
      }
      if (ideaText) ideaText.textContent = visible ? idea : '';
    });
  }

  function setLanguage(lang) {
    preferredLang = lang === 'python' ? 'python' : 'java';
    localStorage.setItem('algo-lang', preferredLang);

    document.querySelectorAll('.algo-card').forEach(card => {
      const task = taskById.get(card.dataset.id);
      if (!task) return;
      card.dataset.lang = preferredLang;

      const dataEl = card.querySelector('[data-role="data"]');
      if (dataEl) dataEl.textContent = task.data?.[preferredLang] || '';

      const solutionVisible = card.dataset.solution === 'true';
      const code = solutionVisible
        ? buildSolution(task, preferredLang)
        : buildStarter(task, preferredLang);
      swapCode(card, code, preferredLang, () => {});

      card.querySelectorAll('.algo-lang-btn').forEach(button => {
        const active = button.dataset.lang === preferredLang;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
    });
  }

  function applyFilter(level) {
    currentFilter = level;
    document.querySelectorAll('#algo-filters .algo-filter').forEach(button => {
      const active = button.dataset.level === level;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    let visibleCount = 0;
    document.querySelectorAll('.algo-card').forEach(card => {
      const show = level === 'all' || card.dataset.level === level;
      card.hidden = !show;
      if (show) visibleCount++;
    });
    empty?.classList.toggle('is-visible', visibleCount === 0);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (copyError) {
        ok = false;
      }
      area.remove();
      return ok;
    }
  }

  list.addEventListener('click', async (event) => {
    const head = event.target.closest('.algo-card__head');
    if (head) {
      const card = head.closest('.algo-card');
      if (card) setCardOpen(card, head.getAttribute('aria-expanded') !== 'true');
      return;
    }

    const langButton = event.target.closest('.algo-lang-btn');
    if (langButton) {
      setLanguage(langButton.dataset.lang === 'python' ? 'python' : 'java');
      return;
    }

    const action = event.target.closest('[data-action]');
    if (!action) return;
    const card = action.closest('.algo-card');
    const task = card ? taskById.get(card.dataset.id) : null;
    if (!card || !task) return;

    if (action.dataset.action === 'toggle-solution') {
      setSolutionVisible(card, card.dataset.solution !== 'true');
      return;
    }

    if (action.dataset.action === 'copy-code') {
      const status = card.querySelector('[data-role="copy-status"]');
      const copied = await copyText(codeForCard(card, task));
      if (!status) return;
      status.textContent = copied ? 'Скопировано' : 'Не удалось скопировать';
      clearTimeout(status._timer);
      status._timer = setTimeout(() => {
        status.textContent = '';
      }, 1800);
    }
  });

  document.getElementById('algo-filters')?.addEventListener('click', (event) => {
    const button = event.target.closest('.algo-filter');
    if (!button) return;
    const level = button.dataset.level || 'all';
    applyFilter(level);
    localStorage.setItem('algo-filter', level);
  });

  document.querySelector('.algo-ide-hint__close')?.addEventListener('click', () => {
    const hint = document.querySelector('.algo-ide-hint');
    if (!hint) return;
    try { localStorage.setItem('algo-ide-hint-dismissed-v1', '1'); } catch (_) {}
    hint.classList.add('is-dismissing');
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      document.documentElement.dataset.algoIdeHintDismissed = 'true';
      hint.remove();
    };
    if (reducedMotion.matches) finish();
    else {
      hint.addEventListener('transitionend', finish, { once: true });
      setTimeout(finish, 320);
    }
  });

  render();
})();
