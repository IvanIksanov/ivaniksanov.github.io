// Generic team-flow engine for methodology and engineering-practice tasks.
(function () {
  'use strict';

  const config = window.QAToDevMethodologyConfig;
  const roleApi = window.QAToDevTeamRoles;
  const frameApi = window.QAToDevTeamFlowFrame;
  const root = document.getElementById('team-flow');
  if (!config || !roleApi || !frameApi || !root || !window.createMapMotion) return;

  const byId = id => document.getElementById(id);
  const icon = frameApi.icon;
  const roles = roleApi.roles;
  const roleById = roleApi.byId;
  const roleIds = roles.map(role => role.id);
  const roleNames = new Map(roles.map(role => [role.id, role.title]));
  const roleForm = roleApi.roleForm;
  const roleBriefs = {
    owner: 'Определяет цель продукта и приоритеты. На приёмке решает, готова ли функция к выпуску.',
    'business-analyst': 'Уточняет правила у заказчика, описывает сценарии и сверяет результат с требованиями.',
    designer: 'Проектирует экраны и состояния интерфейса. Помогает проверить, соответствует ли результат макету.',
    'system-analyst': 'Описывает данные и API. Уточняет, как сервисы обмениваются запросами и обрабатывают ошибки.',
    developer: 'Реализует серверную логику и API, пишет модульные тесты и исправляет ошибки на бэкенде.',
    'frontend-developer': 'Собирает интерфейс по макету, подключает API и исправляет ошибки на экране.',
    tester: 'Готовит сценарии, проверяет сборку и исправления. На приёмке показывает результаты проверок.',
    'release-manager': 'Координирует выпуск, проверяет готовность сборки и плана отката, передаёт сведения поддержке.',
    'project-manager': 'Согласует сроки с заказчиком, распределяет работу и помогает командам договориться.',
    devops: 'Настраивает окружения, автоматизирует развёртывание и следит за работой сервисов после выпуска.',
    'scrum-master': 'Помогает команде применять Scrum, устранять препятствия и самостоятельно планировать работу.'
  };

  for (const event of ['dragstart', 'selectstart', 'copy', 'contextmenu']) {
    root.addEventListener(event, eventObject => eventObject.preventDefault());
  }

  const viewport = byId('team-flow-viewport');
  const frame = root.querySelector('.team-flow-frame');
  const workspace = root.querySelector('.team-flow-workspace');
  const canvas = byId('team-flow-canvas');
  const lines = byId('team-flow-lines');
  const nodesRoot = byId('team-flow-nodes');
  const roster = byId('team-flow-roster');
  const teamButton = byId('team-flow-team');
  const picker = byId('team-flow-picker');
  const pickerTitle = byId('team-flow-picker-title');
  const memberBrief = byId('team-flow-member-brief');
  const pickerActions = picker.querySelector('.team-flow-picker__actions');
  const choiceStatus = byId('team-flow-choice-status');
  const confirmMember = byId('team-flow-confirm-member');
  const memberDetails = picker.querySelector('.team-flow-picker__details');
  const memberTitle = byId('team-flow-member-title');
  const memberContent = byId('team-flow-member-content');
  const article = byId('team-flow-article');
  const articleTitle = byId('team-flow-article-title');
  const articleContent = byId('team-flow-article-content');
  const runButton = byId('team-flow-run');
  const resetButton = byId('team-flow-reset');
  const completion = byId('team-flow-complete');
  const completionTitle = byId('team-flow-complete-title');
  const completionText = byId('team-flow-complete-text');
  const qualityPanel = completion.querySelector('.team-flow-quality');
  const completionNext = byId('team-flow-complete-next');
  const completionRetry = byId('team-flow-complete-retry');
  const taskBar = byId('team-flow-tasks');
  const info = byId('methodology-info');
  const infoButton = frameApi.mountInfo(frame, info, showInfo);
  const completionTasks = byId('team-flow-complete-tasks');
  const statusLine = byId('team-flow-status');
  const scenarioLine = byId('team-flow-scenario');
  const titleEl = byId('team-flow-title');
  const header = frame.querySelector('.team-flow-header');
  const toolbar = frame.querySelector('.team-flow-toolbar');
  const zoomControls = frame.querySelector('.team-flow-zoom');
  const fullscreenButton = byId('team-flow-fullscreen');
  const articleClose = byId('team-flow-article-close');
  const pickerClose = byId('team-flow-picker-close');

  root.querySelectorAll('[data-flow-icon]').forEach(control => {
    control.append(icon(control.dataset.flowIcon));
  });

  const CANVAS_WIDTH = 1840;
  const CANVAS_HEIGHT = 760;
  const storageKey = config.storageKey || 'qatodev.methodologies.v1';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const wait = ms => new Promise(resolve => setTimeout(resolve, reducedMotion.matches ? 45 : ms));
  const copy = value => JSON.parse(JSON.stringify(value));
  const paragraph = text => {
    const element = document.createElement('p');
    element.textContent = text;
    return element;
  };

  function normalizeTask(task) {
    const stages = task.stages;
    return {
      ...task,
      stageById: new Map(stages.map(stage => [stage.id, stage])),
      waves: stages.map(stage => [stage.id])
    };
  }

  const tasks = config.tasks.map(normalizeTask);
  if (!tasks.length) return;

  const delivery = tasks.find(task => task.id === 'ci-cd');
  const deployment = normalizeTask({
    ...delivery,
    id: 'ci-cd-auto',
    stages: delivery.stages.map(stage => stage.id === 'approval' ? delivery.automatic : stage),
    edges: delivery.edges.map(pair => pair.map(id => id === 'approval' ? 'gate' : id))
  });
  const switchMode = document.createElement('button');
  switchMode.type = 'button';
  switchMode.className = 'methodology-mode';
  switchMode.addEventListener('click', () => {
    if (running) return;
    tasks[taskIndex] = currentTask === delivery ? deployment : delivery;
    enterTask(taskIndex);
  });

  let taskIndex = 0;
  let currentTask = tasks[0];
  let stageById = currentTask.stageById;
  let edges = currentTask.edges;
  let waves = currentTask.waves;
  let assignments = {};
  let progress = {};
  let waveIndex = 0;
  let taskComplete = false;
  let running = false;
  let runToken = 0;
  let pendingSlot = null;
  let selected = null;
  let completedTasks = new Set();
  let taskStates = new Map();
  let preview = false;
  const previewButton = document.createElement('button');
  previewButton.type = 'button';
  previewButton.setAttribute('aria-pressed', 'false');
  previewButton.textContent = 'Показать роли';
  resetButton.before(previewButton);
  function setPreview(active) {
    preview = active;
    previewButton.textContent = active ? 'Скрыть роли' : 'Показать роли';
    previewButton.setAttribute('aria-pressed', String(active));
    renderRoster();
  }
  previewButton.addEventListener('click', () => setPreview(!preview));
  let storageAvailable = true;
  let restoring = true;
  let saveTimer = 0;
  let stageButtons = new Map();
  let stageSlots = new Map();
  let edgePaths = new Map();
  let mapScrollActive = false;

  const defaultTaskState = task => ({
    assignments: Object.fromEntries(task.stages.map(stage => [stage.id, {}])),
    progress: Object.fromEntries(task.stages.map(stage => [stage.id, 'idle'])),
    waveIndex: 0,
    complete: false
  });

  function loadTaskState(task) {
    const saved = taskStates.get(task.id);
    const base = defaultTaskState(task);
    if (!saved) return base;

    const savedAssignments = {};
    for (const stage of task.stages) {
      const values = saved.assignments?.[stage.id] || {};
      savedAssignments[stage.id] = {};
      for (const seat of stage.seats) {
        if (roleIds.includes(values[seat.id])) savedAssignments[stage.id][seat.id] = values[seat.id];
      }
    }

    const savedProgress = {};
    for (const stage of task.stages) {
      const value = saved.progress?.[stage.id];
      savedProgress[stage.id] = ['idle', 'done', 'blocked'].includes(value) ? value : 'idle';
    }

    return {
      assignments: savedAssignments,
      progress: savedProgress,
      waveIndex: Math.max(0, Math.min(task.waves.length, Number(saved.waveIndex) || 0)),
      complete: Boolean(saved.complete)
    };
  }

  function applyTaskState(state) {
    assignments = state.assignments;
    progress = state.progress;
    waveIndex = state.waveIndex;
    taskComplete = state.complete;
  }

  function captureTaskState() {
    return {
      assignments: copy(assignments),
      progress: { ...progress },
      waveIndex,
      complete: taskComplete
    };
  }

  function assignedRole(stage, seat) {
    return assignments[stage.id]?.[seat.id] || null;
  }

  function neededRoles(stage) {
    const chosen = Object.values(assignments[stage.id]);
    return stage.seats.filter(seat => !chosen.includes(seat.role));
  }

  function portrait(roleId) {
    const image = document.createElement('img');
    image.draggable = false;
    image.src = 'img/cover/Team_QAtoDev.jpg';
    image.alt = '';
    image.dataset.role = roleId;
    return image;
  }

  function portraitFrame(roleId) {
    const wrapper = document.createElement('span');
    wrapper.className = 'team-flow-photo';
    wrapper.append(portrait(roleId));
    return wrapper;
  }

  function renderRoleContent(roleId, titleTarget, contentTarget) {
    const role = roleById.get(roleId);
    if (!role) return;
    titleTarget.textContent = role.title;
    contentTarget.replaceChildren();
    contentTarget.append(portraitFrame(roleId));
    const meta = document.createElement('p');
    meta.className = 'team-flow-article__meta';
    const chip = document.createElement('span');
    chip.className = 'team-topic-chip';
    chip.dataset.topic = role.topic.id;
    chip.textContent = role.topic.label;
    meta.append(chip);
    contentTarget.append(meta);
    role.paragraphs.forEach(html => {
      const element = document.createElement('p');
      element.innerHTML = html;
      contentTarget.append(element);
    });
  }

  function openStageArticle(stageId) {
    const stage = stageById.get(stageId);
    if (!stage) return;
    selected = { type: 'stage', id: stageId };
    article.hidden = false;
    articleTitle.textContent = stage.title;
    articleContent.replaceChildren();

    const meta = document.createElement('p');
    meta.className = 'team-flow-article__meta';
    const chip = document.createElement('span');
    chip.className = 'team-topic-chip';
    chip.dataset.topic = currentTask.topic;
    chip.textContent = currentTask.id === 'v-model' && stage.eyebrow ? stage.eyebrow : currentTask.category;
    meta.append(chip);
    articleContent.append(meta);

    for (const text of (stage.detail || currentTask.help || '').split('\n')) {
      articleContent.append(paragraph(text));
    }
    const duties = frameApi.dutyList(stage.seats.map(seat => ({ ...seat, name: roleNames.get(seat.role) })));
    articleContent.append(duties, paragraph('Роли и инструменты приведены для примера. В вашей команде обязанности могут распределяться иначе.'));
    articleContent.scrollTop = 0;
    scheduleSave();
  }

  function hideArticle() {
    article.hidden = true;
    selected = null;
  }

  const startHint = 'Роли на карте — пример. Откройте этап и назначьте участников через «+».';

  function setStatus(message, tone = '') {
    statusLine.classList.toggle('is-hint', message === startHint);
    statusLine.textContent = message;
    statusLine.dataset.tone = tone;
    scheduleSave();
  }

  function joinList(items) {
    if (items.length < 2) return items[0] || '';
    return `${items.slice(0, -1).join(', ')} и ${items[items.length - 1]}`;
  }

  // Подходим к боковым граням. Пространство над карточкой занято портретами.
  function makeEdgePath(from, to) {
    const a = stageById.get(from);
    const b = stageById.get(to);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    if (!dx) {
      const side = a.x < CANVAS_WIDTH / 2 ? -1 : 1;
      const x = a.x + side * 98;
      const bend = x + side * 195;
      return `M${x} ${a.y} C${bend} ${a.y} ${bend} ${b.y} ${x} ${b.y}`;
    }
    if (currentTask.id === 'agile-scrum' && from === 'daily' && to === 'development') {
      return `M${a.x} ${a.y + 46} C${a.x} 450 ${b.x} 450 ${b.x} ${b.y + 46}`;
    }
    const direction = Math.sign(dx);
    const x1 = a.x + direction * 98;
    const x2 = b.x - direction * 98;
    const mid = (x1 + x2) / 2;
    if (currentTask.layout === 'infinity') {
      const bend = dy ? 0 : (a.y < 400 ? -64 : 64);
      return `M${x1} ${a.y} C${mid} ${a.y + bend} ${mid} ${b.y + bend} ${x2} ${b.y}`;
    }
    return `M${x1} ${a.y} C${mid} ${a.y} ${mid} ${b.y} ${x2} ${b.y}`;
  }

  let arrowPoints = [];

  function addArrowhead(path) {
    const length = path.getTotalLength();
    if (!length) return;

    const fractions = currentTask.layout === 'infinity' ? [0.68, 0.32] : [0.5, 0.38, 0.62];
    let middle = length * 0.5;
    let point = path.getPointAtLength(middle);
    for (const fraction of fractions) {
      const candidateMiddle = length * fraction;
      const candidatePoint = path.getPointAtLength(candidateMiddle);
      const collision = arrowPoints.some(existing =>
        Math.hypot(existing.x - candidatePoint.x, existing.y - candidatePoint.y) < 28);
      if (!collision) {
        middle = candidateMiddle;
        point = candidatePoint;
        break;
      }
    }

    const before = path.getPointAtLength(Math.max(0, middle - 1));
    const after = path.getPointAtLength(Math.min(length, middle + 1));
    const angle = Math.atan2(after.y - before.y, after.x - before.x) * 180 / Math.PI;
    const size = 13;
    const halfWidth = 6.5;
    const points = [
      `${point.x + size / 2},${point.y}`,
      `${point.x - size / 2},${point.y - halfWidth}`,
      `${point.x - size / 2},${point.y + halfWidth}`
    ].join(' ');
    const arrow = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    arrow.setAttribute('points', points);
    arrow.setAttribute('transform', `rotate(${angle} ${point.x} ${point.y})`);
    arrow.classList.add('methodology-arrowhead');
    arrow.setAttribute('aria-hidden', 'true');
    lines.append(arrow);
    arrowPoints.push(point);
  }

  function drawAnnotations() {
    function note(x, y, width, text, style = '') {
      const element = document.createElement('span');
      element.className = 'methodology-note ' + style;
      Object.assign(element.style, { left: x + 'px', top: y + 'px', width: width + 'px' });
      element.textContent = text;
      nodesRoot.append(element);
    }
    switch (currentTask.id) {
      case 'agile-scrum': {
        const daily = stageById.get('daily');
        const development = stageById.get('development');
        note(daily.x, daily.y - 155, 250, 'Примеры участников');
        note((daily.x + development.x) / 2, daily.y + 118, 230, 'Каждый рабочий день', 'loop');
        break;
      }
      case 'v-model':
        note(915, 150, 1140, 'A · На карту пришёл один перевод на 1 200 ₽', 'pair');
        note(915, 290, 740, 'B · В истории заказа виден один возврат', 'pair');
        note(915, 430, 340, 'C · Банк получил одну заявку', 'pair');
        note(915, 528, 286, 'D · Функция не создаёт вторую заявку', 'pair');
        break;
      case 'devops':
        note(480, 380, 450, 'Разработка и QA', 'loop');
        note(1320, 380, 450, 'Эксплуатация и QA', 'loop');
        break;
      case 'ci-cd':
      case 'ci-cd-auto':
        note(445, 495, 770, 'CI · Собрать и проверить изменение', 'bracket');
        note(1330, 495, 770, currentTask === delivery
          ? 'Delivery · Выпуск после подтверждения'
          : 'Deployment · Автоматический выпуск', 'bracket');
        break;
      case 'kanban':
        note(300, 505, 240, 'Ожидает места');
        note(700, 505, 240, '2 задачи из 2', 'limit');
        note(1100, 505, 240, '1 задача из 1', 'limit');
        note(1500, 505, 240, 'Можно брать следующую');
        break;
      case 'bdd':
        note(300, 505, 330, 'Что считать повтором?');
        note(700, 505, 330, 'Банк уже принял R7');
        note(1100, 505, 330, 'Клиент повторил запрос');
        note(1500, 505, 330, 'Одна выплата на 1 200 ₽');
        break;
    }
  }

  function buildMap() {
    nodesRoot.replaceChildren();
    drawAnnotations();
    diagramBounds = measureDiagram();
    Array.from(lines.children).forEach(child => {
      const tag = child.tagName ? child.tagName.toLowerCase() : '';
      if (tag === 'path' || tag === 'polygon') child.remove();
    });
    stageButtons = new Map();
    stageSlots = new Map();
    edgePaths = new Map();
    arrowPoints = [];
    canvas.style.width = `${CANVAS_WIDTH}px`;
    canvas.style.height = `${CANVAS_HEIGHT}px`;
    lines.setAttribute('viewBox', `0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`);

    edges.forEach(([from, to]) => {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', makeEdgePath(from, to));
      lines.append(path);
      addArrowhead(path);
      edgePaths.set(`${from}:${to}`, path);
    });

    currentTask.stages.forEach((stage, index) => {
      const node = document.createElement('button');
      node.type = 'button';
      node.className = 'team-flow-node';
      node.classList.toggle('is-start', index === 0);
      node.dataset.kind = stage.kind;
      node.dataset.stage = stage.id;
      node.style.left = `${stage.x}px`;
      node.style.top = `${stage.y}px`;
      const eyebrow = document.createElement('small');
      eyebrow.textContent = stageEyebrow(stage, 'idle', index + 1, index === 0);
      const name = document.createElement('strong');
      name.textContent = stage.title;
      node.append(eyebrow, name);
      node.addEventListener('click', () => openStageArticle(stage.id));
      nodesRoot.append(node);
      stageButtons.set(stage.id, node);

      const avatars = document.createElement('div');
      avatars.className = 'team-flow-avatars';
      const twoRows = stage.seats.length > 3;
      avatars.classList.toggle('is-two-row', twoRows);
      avatars.dataset.seats = String(stage.seats.length);
      avatars.style.left = `${stage.x}px`;
      avatars.style.top = `${stage.y - (twoRows ? 217 : 130)}px`;
      nodesRoot.append(avatars);
      stageSlots.set(stage.id, avatars);
    });
  }

  function chooseSlot(stage, seat) {
    if (running) return;
    pendingSlot = { stageId: stage.id, seatId: seat.id, candidate: null };
    openPicker();
  }

  function renderStageSlots(stage) {
    const container = stageSlots.get(stage.id);
    if (!container) return;
    container.replaceChildren();
    for (const seat of stage.seats) {
      const slot = document.createElement('div');
      slot.className = 'team-flow-slot';
      const role = preview ? seat.role : assignedRole(stage, seat);
      if (preview) {
        const example = document.createElement('button');
        example.type = 'button';
        example.className = 'methodology-person';
        example.title = seat.duty;
        const name = document.createElement('span');
        name.textContent = roleNames.get(role);
        example.append(portraitFrame(role), name);
        example.addEventListener('click', () => openStageArticle(stage.id));
        slot.append(example);
        container.append(slot);
        continue;
      }

      if (role) {
        const avatar = document.createElement('button');
        avatar.type = 'button';
        avatar.className = 'team-flow-avatar';
        avatar.setAttribute('aria-label', `${roleNames.get(role)} — открыть выбор участника`);
        avatar.title = roleNames.get(role);
        avatar.setAttribute('aria-haspopup', 'dialog');
        avatar.disabled = running;
        avatar.append(portraitFrame(role));
        avatar.addEventListener('click', () => chooseSlot(stage, seat));
        slot.append(avatar);

        const replace = document.createElement('button');
        replace.type = 'button';
        replace.className = 'team-flow-slot__choose is-small';
        replace.append(icon('replace'));
        replace.setAttribute('aria-label', `Заменить участника на этапе «${stage.title}»`);
        replace.disabled = running;
        replace.addEventListener('click', () => chooseSlot(stage, seat));
        slot.append(replace);
      } else {
        const choose = document.createElement('button');
        choose.type = 'button';
        choose.className = 'team-flow-slot__choose';
        choose.append(icon('plus'));
        choose.setAttribute('aria-label', `Выбрать участника для этапа «${stage.title}»`);
        choose.disabled = running;
        choose.addEventListener('click', () => chooseSlot(stage, seat));
        slot.append(choose);
      }

      container.append(slot);
    }
  }

  function stageEyebrow(stage, state, step, isStart) {
    let label;
    if (stage.kind === 'test') {
      label = { idle: stage.eyebrow, processing: 'Проверка', done: 'Пройдено', blocked: 'Остановлено' }[state] || stage.eyebrow;
    } else if (stage.kind === 'practice') {
      label = { idle: stage.eyebrow, processing: 'Выполняется', done: 'Выполнено', blocked: 'Остановлено' }[state] || stage.eyebrow;
    } else {
      label = { idle: stage.eyebrow, processing: 'Выполняется', done: 'Готово', blocked: 'Остановлено' }[state] || stage.eyebrow;
    }
    if (state === 'idle') label = stage.eyebrow || (isStart ? 'Старт' : stage.kind === 'test' ? 'Проверка' : 'Этап');
    return `${step} · ${label}`;
  }

  function renderProgress() {
    currentTask.stages.forEach((stage, index) => {
      const button = stageButtons.get(stage.id);
      if (!button) return;
      const state = progress[stage.id] || 'idle';
      ['processing', 'done', 'blocked'].forEach(value => button.classList.toggle(`is-${value}`, state === value));
      const eyebrow = button.querySelector('small');
      if (eyebrow) eyebrow.textContent = stageEyebrow(stage, state, index + 1, index === 0);
    });
    updateControls();
  }

  function syncEdgeProgress() {
    edgePaths.forEach((path, key) => {
      const [from, to] = key.split(':');
      path.classList.remove('is-flowing', 'is-done', 'is-blocked');
      if (progress[from] !== 'done') return;
      if (progress[to] === 'done') path.classList.add('is-done');
      else if (progress[to] === 'blocked') path.classList.add('is-blocked');
    });
  }

  function renderRoster() {
    currentTask.stages.forEach(stage => renderStageSlots(stage));
    renderProgress();
  }

  function renderTaskButtons() {
    for (const group of [taskBar, completionTasks]) {
      for (const button of group.children) {
        const index = Number(button.dataset.task);
        const task = tasks[index];
        if (!task) continue;
        const done = completedTasks.has(task.id);
        button.classList.toggle('is-completed', done);
        if (index === taskIndex) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
        const title = `Задание ${index + 1}: ${task.title}${done ? ' — выполнено' : ''}`;
        button.title = title;
        button.setAttribute('aria-label', title);
      }
    }
  }

  function renderScenario() {
    titleEl.textContent = currentTask.title;
    scenarioLine.replaceChildren(`${taskIndex + 1}/${tasks.length} · `);
    const chip = document.createElement('span');
    chip.className = 'team-topic-chip';
    chip.dataset.topic = currentTask.topic;
    chip.textContent = currentTask.category;
    scenarioLine.append(chip, ' ', currentTask.guide.start);
    if (currentTask === delivery || currentTask === deployment) {
      switchMode.textContent = currentTask === delivery ? 'Перейти на автодеплой' : 'Перейти на ручное подтверждение';
      scenarioLine.append(' ', switchMode);
    }
    renderTaskButtons();
  }

  function updateControls() {
    infoButton.disabled = running;
    switchMode.disabled = running;
    previewButton.disabled = running;
    runButton.disabled = running || taskComplete || preview;
    runButton.textContent = waveIndex > 0 && waveIndex < waves.length ? '▶ Продолжить' : '▶ Проверить команду';
    resetButton.disabled = running || preview;
    teamButton.disabled = running;
  }

  function renderAll() {
    buildMap();
    renderRoster();
    renderScenario();
    syncEdgeProgress();
    updateControls();
  }

  function renderPicker() {
    const stage = pendingSlot?.stageId ? stageById.get(pendingSlot.stageId) : null;
    const currentSeat = stage && pendingSlot?.seatId
      ? stage.seats.find(seat => seat.id === pendingSlot.seatId)
      : null;
    const current = currentSeat ? assignedRole(stage, currentSeat) : null;
    pickerActions.hidden = !stage;
    pickerTitle.textContent = 'IT-команда';

    if (stage) {
      const line = document.createElement('span');
      line.className = 'team-flow-picker__line';
      const prompt = document.createElement('span');
      prompt.textContent = 'Участник';
      const chip = document.createElement('span');
      chip.className = 'team-flow-picker__stage';
      chip.textContent = stage.title;
      line.append(prompt, chip);
      pickerTitle.replaceChildren(line);
    }

    roster.replaceChildren();
    for (const role of roles) {
      const card = document.createElement('div');
      card.className = 'team-flow-roster__card';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'team-flow-roster__person';
      button.dataset.role = role.id;
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-controls', memberDetails.id);
      const portraitBox = document.createElement('span');
      portraitBox.className = 'team-flow-roster__portrait';
      const tick = document.createElement('span');
      tick.className = 'team-flow-roster__tick';
      tick.append(icon('check'));
      portraitBox.append(portraitFrame(role.id), tick);
      const label = document.createElement('span');
      label.textContent = role.title;
      button.append(portraitBox, label);
      button.addEventListener('click', () => selectMember(role.id));
      card.append(button);
      roster.append(card);
    }

    if (stage) {
      selectMember(current);
    } else {
      memberDetails.hidden = true;
      picker.classList.remove('has-details');
      confirmMember.disabled = true;
      choiceStatus.textContent = '';
      memberTitle.textContent = '';
      memberBrief.textContent = '';
      memberContent.replaceChildren();
    }
    roster.scrollTop = 0;
  }

  function selectMember(roleId) {
    for (const button of roster.querySelectorAll('.team-flow-roster__person')) {
      button.setAttribute('aria-pressed', String(button.dataset.role === roleId));
    }
    const stage = pendingSlot?.stageId ? stageById.get(pendingSlot.stageId) : null;
    const seat = stage && pendingSlot?.seatId ? stage.seats.find(item => item.id === pendingSlot.seatId) : null;
    const current = stage && seat ? assignedRole(stage, seat) : null;

    const brief = stage?.detail.split('\n', 1)[0];
    if (roleId) {
      renderRoleContent(roleId, memberTitle, memberContent);
      memberBrief.textContent = roleBriefs[roleId] || roleApi.plainText(roleById.get(roleId)?.paragraphs?.[0] || '');
    } else {
      memberTitle.textContent = 'Кого назначить?';
      memberBrief.textContent = brief || 'Нажмите на портрет, чтобы узнать об обязанностях участника.';
      memberContent.replaceChildren(paragraph(memberBrief.textContent));
    }
    memberDetails.hidden = false;
    picker.classList.add('has-details');

    if (!pendingSlot || !stage) {
      confirmMember.disabled = true;
      choiceStatus.textContent = roleId ? roleNames.get(roleId) : 'Выберите участника';
      return;
    }

    pendingSlot.candidate = roleId || null;
    const duplicate = roleId && current !== roleId && Object.values(assignments[stage.id]).includes(roleId);
    const contribution = stage.seats.find(item => item.role === roleId);
    if (contribution) {
      memberBrief.textContent = contribution.duty + '. ' + brief;
      memberContent.prepend(paragraph(`На этапе «${stage.title}» нужно ${contribution.duty[0].toLowerCase()}${contribution.duty.slice(1)}.`));
    }
    memberContent.scrollTop = 0;
    confirmMember.disabled = !roleId || current === roleId || duplicate;
    confirmMember.textContent = current ? 'Заменить' : 'Назначить';
    choiceStatus.textContent = !roleId ? 'Выберите участника'
      : current === roleId ? 'Уже на этом этапе'
        : duplicate ? 'Уже на этом этапе'
          : contribution ? roleNames.get(roleId) : 'В примере другая роль';
  }

  function openPicker() {
    if (picker.open) return;
    selected = null;
    article.hidden = true;
    renderPicker();
    picker.showModal();
    const current = roster.querySelector('[aria-pressed="true"]');
    (current || roster.querySelector('button:enabled'))?.focus({ preventScroll: true });
    scheduleSave();
  }

  function closePicker() {
    pendingSlot = null;
    picker.close();
  }

  function invalidateFrom(stageId) {
    const affected = waves.findIndex(wave => wave.includes(stageId));
    if (affected < 0 || affected > waveIndex) return;
    waveIndex = affected;
    for (let index = affected; index < waves.length; index++) {
      waves[index].forEach(id => { progress[id] = 'idle'; });
    }
    taskComplete = false;
    completedTasks.delete(currentTask.id);
    edgePaths.forEach(path => path.classList.remove('is-flowing', 'is-done', 'is-blocked'));
  }

  function stageProblem(stage) {
    const assigned = stage.seats.map(seat => assignedRole(stage, seat));
    if (new Set(assigned.filter(Boolean)).size !== assigned.filter(Boolean).length) {
      return { type: 'same-stage', message: `На этапе «${stage.title}» один участник выбран дважды. Замените один из портретов.` };
    }

    const missing = neededRoles(stage);
    if (missing.length) {
      const wrong = assigned.find(role => role && !stage.seats.some(seat => seat.role === role));
      const reason = wrong ? `Замените участника «${roleNames.get(wrong)}».` : 'Есть свободное место.';
      return { type: wrong ? 'wrong-role' : 'empty',
        message: `«${stage.title}». ${reason} ${missing[0].duty} — ${roleNames.get(missing[0].role)}.` };
    }

    return null;
  }

  function taskFinished() {
    taskComplete = true;
    completedTasks.add(currentTask.id);
    taskStates.set(currentTask.id, captureTaskState());
    running = false;
    frame.classList.remove('is-running');
    renderRoster();
    syncEdgeProgress();
    renderTaskButtons();
    updateControls();
    setStatus(`Задание ${taskIndex + 1} выполнено.`, 'success');
    showCompletion(true);
    saveState();
  }

  async function runRelease() {
    if (running || taskComplete || preview) return;
    if (waveIndex >= waves.length) resetCurrentTask();
    pendingSlot = null;
    hideArticle();
    running = true;
    frame.classList.add('is-running');
    const token = ++runToken;
    renderRoster();
    updateControls();
    scheduleSave();

    while (waveIndex < waves.length) {
      const wave = waves[waveIndex].map(id => stageById.get(id)).filter(Boolean);
      if (!wave.length) {
        waveIndex++;
        continue;
      }
      const center = wave.reduce((sum, stage) => ({ x: sum.x + stage.x, y: sum.y + stage.y }), { x: 0, y: 0 });
      const message = wave.length === 1
        ? `«${wave[0].title}». ${wave[0].detail}`
        : `Команда одновременно выполняет этапы ${joinList(wave.map(stage => `«${stage.title}»`))}.`;
      setStatus(message, '');
      const lift = (wave[0].seats.length > 3 ? 89 : 46);
      motion.focus(center.x / wave.length, center.y / wave.length - lift, true);

      const incomingEdges = edges.filter(([from, to]) =>
        wave.some(stage => stage.id === to) && progress[from] === 'done');
      const incomingPaths = incomingEdges.map(([from, to]) => edgePaths.get(`${from}:${to}`)).filter(Boolean);
      incomingPaths.forEach(path => {
        path.classList.remove('is-blocked', 'is-done');
        path.classList.add('is-flowing');
      });

      await wait(500);
      if (token !== runToken) {
        frame.classList.remove('is-running');
        return;
      }
      incomingPaths.forEach(path => path.classList.remove('is-flowing'));
      wave.forEach(stage => { progress[stage.id] = 'processing'; });
      renderProgress();
      await wait(300);
      if (token !== runToken) {
        frame.classList.remove('is-running');
        return;
      }

      const problems = wave.map(stage => ({ stage, problem: stageProblem(stage) }));
      const first = problems.find(item => item.problem);
      problems.forEach(({ stage, problem }) => {
        progress[stage.id] = problem ? 'blocked' : 'done';
      });
      renderProgress();
      syncEdgeProgress();

      if (first) {
        running = false;
        frame.classList.remove('is-running');
        renderRoster();
        setStatus(first.problem.message, 'error');
        updateControls();
        saveState();
        return;
      }

      waveIndex++;
      saveState();
      await wait(110);
      if (token !== runToken) {
        frame.classList.remove('is-running');
        return;
      }
    }

    taskFinished();
  }

  function resetCurrentTask() {
    runToken++;
    running = false;
    frame.classList.remove('is-running');
    const base = defaultTaskState(currentTask);
    applyTaskState(base);
    completedTasks.delete(currentTask.id);
    taskStates.delete(currentTask.id);
    pendingSlot = null;
    hideArticle();
    hideCompletion();
    renderRoster();
    syncEdgeProgress();
    renderTaskButtons();
    updateControls();
    initCamera();
    setStatus(startHint);
    saveState();
  }

  function placeFullscreenButton() {
    const parent = !completion.hidden && frame.classList.contains('is-expanded') ? completion : zoomControls;
    if (fullscreenButton.parentElement !== parent) parent.append(fullscreenButton);
  }

  function setExpanded(expanded) {
    if (expanded === frame.classList.contains('is-expanded')) return;
    if (expanded) root.style.minHeight = `${root.offsetHeight}px`;
    else root.style.removeProperty('min-height');
    frame.classList.toggle('is-expanded', expanded);
    fullscreenButton.setAttribute('aria-pressed', String(expanded));
    fullscreenButton.title = expanded ? 'Выйти из полноэкранного режима' : 'На весь экран';
    fullscreenButton.setAttribute('aria-label', fullscreenButton.title);
    placeFullscreenButton();
    setMapScrollActive(true);
  }

  function showCompletion(focus = true) {
    const next = taskIndex + 1 < tasks.length ? taskIndex + 1 : null;
    if (qualityPanel) qualityPanel.hidden = true;
    completionTitle.textContent = `Задание ${taskIndex + 1} выполнено`;
    completionText.textContent = currentTask.completion || 'Команда прошла все этапы выбранной методологии.';
    completionNext.textContent = 'Следующее задание';
    completionRetry.hidden = false;
    completionNext.hidden = !next;
    completionTasks.hidden = false;
    completion.hidden = false;
    placeFullscreenButton();
    frame.classList.add('is-overlay-open');
    header.inert = true;
    workspace.inert = true;
    completion.querySelector('.team-flow-complete__card').scrollTop = 0;
    if (focus) (next ? completionNext : completionRetry).focus({ preventScroll: true });
  }

  function hideCompletion() {
    completion.hidden = true;
    placeFullscreenButton();
    frame.classList.remove('is-overlay-open');
    header.inert = false;
    workspace.inert = false;
    if (!restoring) viewport.focus({ preventScroll: true });
  }

  function enterTask(index, options = {}) {
    if (!options.skipSave) taskStates.set(currentTask.id, captureTaskState());
    taskIndex = Math.max(0, Math.min(tasks.length - 1, index));
    currentTask = tasks[taskIndex];
    stageById = currentTask.stageById;
    edges = currentTask.edges;
    waves = currentTask.waves;
    applyTaskState(loadTaskState(currentTask));
    runToken++;
    running = false;
    frame.classList.remove('is-running');
    pendingSlot = null;
    hideArticle();
    hideCompletion();
    renderAll();
    initCamera();
    if (taskComplete) setStatus(`Задание ${taskIndex + 1} выполнено.`, 'success');
    else setStatus(startHint);
    renderTaskButtons();
    scheduleSave();
  }

  function buildTaskButtons() {
    for (const group of [taskBar, completionTasks]) {
      group.replaceChildren();
      tasks.forEach((task, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.task = String(index);
        button.textContent = String(index + 1);
        button.title = `Задание ${index + 1}: ${task.title}`;
        button.setAttribute('aria-label', button.title);
        button.addEventListener('click', () => {
          hideCompletion();
          enterTask(index);
        });
        group.append(button);
      });
    }
  }

  function relatedIndex() {
    const target = currentTask.guide.related;
    return tasks.findIndex(task => task.id === target || (target === delivery.id && task === deployment));
  }

  byId('methodology-related').addEventListener('click', () => {
    const index = relatedIndex();
    info.close();
    enterTask(index);
    infoButton.focus({ preventScroll: true });
  });

  function showInfo() {
    byId('methodology-info-title').textContent = currentTask.title;
    byId('methodology-principle').textContent = currentTask.help;
    byId('methodology-rhythm').textContent = currentTask.guide.time;
    byId('methodology-example').textContent = currentTask.guide.summary;
    byId('methodology-relation').textContent = currentTask.guide.link;
    byId('methodology-related').textContent = 'Открыть ' + tasks[relatedIndex()].title.split(' · ')[0] + ' →';
    for (const example of info.querySelectorAll('[data-methods]')) {
      example.hidden = !example.dataset.methods.split(' ').includes(currentTask.id);
    }
  }

  function saveState() {
    if (restoring || !storageAvailable) return;
    try {
      taskStates.set(currentTask.id, captureTaskState());
      localStorage.setItem(storageKey, JSON.stringify({
        version: 2,
        automatic: tasks.includes(deployment),
        taskIndex,
        completed: [...completedTasks],
        taskStates: Object.fromEntries(taskStates),
        selected,
        camera: motion.snapshot(),
        status: statusLine.textContent,
        tone: statusLine.dataset.tone || ''
      }));
    } catch (_) {
      storageAvailable = false;
      statusLine.textContent = 'Не удалось сохранить прогресс. После обновления страницы он может пропасть.';
      statusLine.dataset.tone = 'error';
    }
  }

  function scheduleSave() {
    if (restoring || !storageAvailable) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveState, 120);
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return null;
      const state = JSON.parse(raw);
      if (!state || ![1, 2].includes(state.version) || !Number.isInteger(state.taskIndex)
        || state.taskIndex < 0 || state.taskIndex >= tasks.length) return null;
      if (state.version === 1) {
        // Сохраняем совместимые назначения, заново проверяем изменившиеся этапы.
        for (const item of Object.values(state.taskStates || {})) {
          item.progress = {};
          item.complete = false;
          item.waveIndex = 0;
        }
        state.completed = [];
        state.camera = state.status = null;
      }
      // Если у этапа появился участник, сохраняем назначения и возвращаемся к первому пробелу.
      for (const task of [...tasks, deployment]) {
        const saved = state.taskStates?.[task.id];
        if (!saved) continue;
        const gap = task.stages.findIndex(stage => {
          const chosen = Object.values(saved.assignments?.[stage.id] || {});
          return stage.seats.some(seat => !chosen.includes(seat.role));
        });
        if (gap < 0 || (!saved.complete && gap >= (saved.waveIndex || 0))) continue;
        saved.complete = false;
        saved.waveIndex = gap;
        for (const stage of task.stages.slice(gap)) delete saved.progress?.[stage.id];
        state.completed = (state.completed || []).filter(id => id !== task.id);
        if (task === (state.automatic && tasks[state.taskIndex] === delivery ? deployment : tasks[state.taskIndex])) {
          state.status = null;
        }
      }
      return state;
    } catch (_) {
      return null;
    }
  }

  let diagramBounds;
  function measureDiagram() {
    const stages = currentTask.stages;
    const box = {
      left: Math.min(...stages.map(stage => stage.x - (stage.seats.length === 3 ? 130 : 94))),
      right: Math.max(...stages.map(stage => stage.x + (stage.seats.length === 3 ? 134 : 94))),
      top: Math.min(...stages.map(stage => stage.y - (stage.seats.length > 3 ? 217 : 130))),
      bottom: Math.max(...stages.map(stage => stage.y + 42))
    };
    for (const note of nodesRoot.querySelectorAll('.methodology-note')) {
      box.left = Math.min(box.left, note.offsetLeft - note.offsetWidth / 2);
      box.right = Math.max(box.right, note.offsetLeft + note.offsetWidth / 2);
      box.bottom = Math.max(box.bottom, note.offsetTop + note.offsetHeight / 2);
    }
    for (const [from, to] of edges) {
      const stage = stageById.get(from);
      if (stage.x !== stageById.get(to).x) continue;
      box.left = Math.min(box.left, stage.x - 250);
      box.right = Math.max(box.right, stage.x + 250);
    }
    return box;
  }

  function mapOverview() {
    const box = diagramBounds;
    const availableHeight = Math.max(1, viewport.clientHeight - 24);
    const scale = Math.max(.01, Math.min(1, (viewport.clientWidth - 32) / (box.right - box.left),
      availableHeight / (box.bottom - box.top)));
    return {
      scale,
      x: (viewport.clientWidth - (box.left + box.right) * scale) / 2,
      y: (availableHeight - (box.top + box.bottom) * scale) / 2 + 12
    };
  }

  function setMapScrollActive(active) {
    mapScrollActive = active;
    frame.classList.toggle('is-scroll-active', active);
  }

  document.addEventListener('pointerdown', event => {
    setMapScrollActive(frame.contains(event.target));
  }, true);
  frame.addEventListener('focusin', () => setMapScrollActive(true));
  frame.addEventListener('focusout', event => {
    if (event.relatedTarget && !frame.contains(event.relatedTarget)) setMapScrollActive(false);
  });
  window.addEventListener('blur', () => setMapScrollActive(false));

  const motion = window.createMapMotion({
    viewport,
    canvas,
    getContentBounds: () => diagramBounds,
    touchPanGain: 1.45,
    maxScale: 1.35,
    zoomElasticity: .12,
    getOverview: () => ({ scale: mapOverview().scale * .8, freePan: true }),
    shouldHandleWheel: () => mapScrollActive && completion.hidden,
    onChange: () => { if (!restoring) scheduleSave(); }
  });

  const readableOverview = .5;
  function initCamera() {
    // Учитываем высоту новой шапки сразу, без второго смещения в ResizeObserver.
    previousWidth = viewport.clientWidth;
    previousHeight = viewport.clientHeight;
    const overview = mapOverview();
    previousMinimum = overview.scale;
    if (overview.scale >= readableOverview) {
      motion.restore(overview);
    } else {
      // Оставляем видимыми и первый этап, и места для его участников.
      const first = currentTask.stages[0];
      const height = first.seats.length > 3 ? 256 : 169;
      const scale = Math.min(.82, Math.max(.5, (viewport.clientHeight - 14) / height));
      motion.focus(first.x, first.y - (first.seats.length > 3 ? 89 : 46), false, scale);
    }
  }

  byId('team-flow-zoom-in').addEventListener('click', () => motion.zoomBy(1.18));
  byId('team-flow-zoom-out').addEventListener('click', () => motion.zoomBy(1 / 1.18));

  document.addEventListener('fullscreenchange', () => setExpanded(document.fullscreenElement === frame));
  fullscreenButton.addEventListener('click', async () => {
    if (document.fullscreenElement === frame) {
      await document.exitFullscreen();
    } else if (frame.classList.contains('is-expanded')) {
      setExpanded(false);
    } else {
      if (document.fullscreenEnabled && frame.requestFullscreen) {
        try {
          await frame.requestFullscreen();
          return;
        } catch (_) {
          // Some embedded browsers reject fullscreen even when the API exists.
        }
      }
      setExpanded(true);
    }
  });

  let previousWidth = viewport.clientWidth;
  let previousHeight = viewport.clientHeight;
  let previousMinimum = 0;
  function sizeToolbar() {
    workspace.style.setProperty('--toolbar-height', toolbar.offsetHeight + 'px');
  }
  sizeToolbar();
  new ResizeObserver(sizeToolbar).observe(toolbar);
  function syncViewportSize() {
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    if (!width || !height || (width === previousWidth && height === previousHeight)) return;
    const camera = motion.snapshot();
    const wasOverview = Math.abs(camera.scale - previousMinimum) < 0.0001;
    const overview = mapOverview();
    const becameNarrow = width < previousWidth && previousMinimum >= readableOverview && overview.scale < readableOverview;
    const becameWide = width > previousWidth && previousMinimum < readableOverview && overview.scale >= readableOverview;
    previousMinimum = overview.scale;
    if (!selected && !running && ((wasOverview && becameNarrow) || (becameWide && camera.scale === .82))) initCamera();
    else motion.restore(wasOverview ? overview : {
      scale: camera.scale,
      x: camera.x + (width - previousWidth) / 2,
      y: camera.y + (height - previousHeight) / 2
    });
    previousWidth = width;
    previousHeight = height;
  }
  new ResizeObserver(syncViewportSize).observe(viewport);

  runButton.addEventListener('click', runRelease);
  resetButton.addEventListener('click', resetCurrentTask);
  teamButton.addEventListener('click', openPicker);
  pickerClose.addEventListener('click', closePicker);
  picker.addEventListener('cancel', event => {
    event.preventDefault();
    closePicker();
  });
  picker.addEventListener('click', event => {
    if (event.target !== picker) return;
    const rect = picker.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closePicker();
  });
  articleClose.addEventListener('click', () => {
    hideArticle();
    scheduleSave();
  });

  confirmMember.addEventListener('click', () => {
    const target = pendingSlot;
    const role = target?.candidate;
    if (!role || running) return;
    const stage = stageById.get(target.stageId);
    if (!stage) return;
    const seat = stage.seats.find(item => item.id === target.seatId);
    if (!seat) return;
    pendingSlot = null;
    picker.close();
    assignments[stage.id][target.seatId] = role;
    invalidateFrom(stage.id);
    renderRoster();
    syncEdgeProgress();
    setStatus(`${roleNames.get(role)} ${roleForm(role, 'назначен', 'назначена')} на этап «${stage.title}».`, '');
    saveState();
  });

  completionNext.addEventListener('click', () => {
    const next = taskIndex + 1;
    if (next < tasks.length) {
      hideCompletion();
      enterTask(next);
    }
  });
  completionRetry.addEventListener('click', resetCurrentTask);

  viewport.addEventListener('keydown', event => {
    if (!mapScrollActive) return;
    if (event.key === '+' || event.key === '=') {
      event.preventDefault();
      motion.zoomBy(1.18);
    } else if (event.key === '-') {
      event.preventDefault();
      motion.zoomBy(1 / 1.18);
    } else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault();
      const current = motion.snapshot();
      motion.restore({
        x: current.x + (event.key === 'ArrowLeft' ? 65 : event.key === 'ArrowRight' ? -65 : 0),
        y: current.y + (event.key === 'ArrowUp' ? 65 : event.key === 'ArrowDown' ? -65 : 0),
        scale: current.scale
      });
    }
  });
  frame.addEventListener('wheel', event => {
    if (picker.open || info.open || !completion.hidden || !mapScrollActive || viewport.contains(event.target) || articleContent.contains(event.target)) return;
    event.preventDefault();
  }, { passive: false });
  frame.addEventListener('touchmove', event => {
    if (picker.open || info.open || !completion.hidden || !mapScrollActive || viewport.contains(event.target) || articleContent.contains(event.target)) return;
    event.preventDefault();
  }, { passive: false });

  buildTaskButtons();
  const saved = loadState();
  if (saved) {
    if (saved.automatic) tasks[tasks.indexOf(delivery)] = deployment;
    taskIndex = saved.taskIndex;
    completedTasks = new Set(saved.completed || []);
    taskStates = new Map(Object.entries(saved.taskStates || {}));
    currentTask = tasks[taskIndex];
    stageById = currentTask.stageById;
    edges = currentTask.edges;
    waves = currentTask.waves;
    applyTaskState(loadTaskState(currentTask));
    renderAll();
    previousMinimum = mapOverview().scale;
    if (saved.camera) motion.restore(saved.camera);
    else initCamera();
    if (taskComplete) {
      setStatus(`Задание ${taskIndex + 1} выполнено.`, 'success');
      showCompletion(false);
    } else if (saved.status && saved.status !== currentTask.guide.summary) {
      setStatus(saved.status, saved.tone);
    } else {
      setStatus(startHint);
    }
    if (saved.selected?.type === 'stage' && stageById.has(saved.selected.id)) openStageArticle(saved.selected.id);
  } else {
    currentTask = tasks[0];
    stageById = currentTask.stageById;
    edges = currentTask.edges;
    waves = currentTask.waves;
    applyTaskState(defaultTaskState(currentTask));
    renderAll();
    initCamera();
    setStatus(startHint);
  }

  restoring = false;
  if (!storageAvailable) {
    statusLine.textContent = 'Не удалось сохранить прогресс. После обновления страницы он может пропасть.';
    statusLine.dataset.tone = 'error';
  } else {
    scheduleSave();
  }
})();
