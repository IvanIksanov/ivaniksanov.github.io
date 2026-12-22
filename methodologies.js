(function () {
  'use strict';

  const config = window.QAToDevMethodologyConfig;
  const roleApi = window.QAToDevTeamRoles;
  const frameApi = window.QAToDevTeamFlowFrame;
  const root = document.getElementById('team-flow');
  if (!config || !roleApi || !frameApi || !root || !window.createMapMotion) return;

  const byId = id => document.getElementById(id);
  const icon = frameApi.icon;
  const viewport = byId('team-flow-viewport');
  const frame = root.querySelector('.team-flow-frame');
  const workspace = root.querySelector('.team-flow-workspace');
  const canvas = byId('team-flow-canvas');
  const lines = byId('team-flow-lines');
  const nodesRoot = byId('team-flow-nodes');
  const article = byId('team-flow-article');
  const articleTitle = byId('team-flow-article-title');
  const articleContent = byId('team-flow-article-content');
  const taskBar = byId('team-flow-tasks');
  const info = byId('methodology-info');
  const infoButton = frameApi.mountInfo(frame, info, showInfo);
  const hint = byId('methodology-hint');
  const hintButton = frameApi.mountInfo(frame, hint, () => {
    byId('methodology-hint-text').textContent = currentTask.guide.hint;
  });
  hintButton.textContent = 'Подсказка';
  const titleEl = byId('team-flow-title');
  const scenarioLine = byId('team-flow-scenario');
  const toolbar = frame.querySelector('.team-flow-toolbar');
  const fullscreenButton = byId('team-flow-fullscreen');
  const switchMode = byId('methodology-mode');
  const options = frame.querySelector('.quiz-options');
  const checkButton = byId('quiz-check');
  const resetButton = byId('team-flow-reset');
  let mapScrollActive = false;

  root.querySelectorAll('[data-flow-icon]').forEach(control => {
    control.append(icon(control.dataset.flowIcon));
  });

  const CANVAS_WIDTH = 1840;
  const CANVAS_HEIGHT = 760;
  const paragraph = text => {
    const element = document.createElement('p');
    element.textContent = text;
    return element;
  };

  const tasks = config.tasks;
  const taskById = new Map(tasks.map(task => [task.id, task]));
  const delivery = taskById.get('ci-cd');
  const deployment = {
    ...delivery,
    id: 'ci-cd-auto',
    stages: delivery.stages.map(stage => stage.id === 'approval' ? delivery.automatic : stage),
    edges: delivery.edges.map(pair => pair.map(id => id === 'approval' ? 'gate' : id))
  };

  // Учебный порядок схем не зависит от расположения кнопок с ответами.
  const lessonOrder = [
    'waterfall', 'agile-scrum', 'kanban', 'v-model',
    'ab-test', 'devops', 'ci-cd', 'tdd',
    'bdd', 'shift-left', 'xp', 'pi-planning'
  ];

  function newQuiz() {
    return { order: lessonOrder, index: 0, solved: [] };
  }

  function loadQuiz() {
    try {
      const { order, index, solved } = JSON.parse(localStorage.getItem(config.storageKey));
      const progress = newQuiz();
      if (Array.isArray(solved)) {
        progress.solved = lessonOrder.filter(id => solved.includes(id));
      }
      if (Array.isArray(order) && order.length === lessonOrder.length &&
          order.every((id, i) => id === lessonOrder[i]) && Number.isInteger(index) && order[index]) {
        progress.index = index;
      } else {
        // При переходе со случайного порядка продолжаем с первой нерешённой схемы.
        progress.index = Math.max(0, lessonOrder.findIndex(id => !progress.solved.includes(id)));
      }
      return progress;
    } catch (_) {
      // Без доступа к хранилищу прогресс остаётся в текущей вкладке.
    }
    return newQuiz();
  }

  let quiz = loadQuiz();
  let currentTask, stageById, edges, choice;
  const answer = () => quiz.order[quiz.index];
  const solved = () => quiz.solved.includes(answer());
  function saveQuiz() {
    try { localStorage.setItem(config.storageKey, JSON.stringify(quiz)); } catch (_) {}
  }

  // До ответа подписываем функцию в команде, если должность содержит название подхода.
  function roleName(role) {
    if (!solved() && role === 'scrum-master') return 'Ведущий встреч';
    if (!solved() && role === 'devops') return 'Инженер эксплуатации';
    return roleApi.byId.get(role).title;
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

  function openStageArticle(stageId) {
    const stage = stageById.get(stageId);
    articleTitle.textContent = stage.title;
    articleContent.replaceChildren(...stage.detail.split('\n').map(paragraph),
      frameApi.dutyList(stage.seats.map(seat => ({ ...seat, name: roleName(seat.role) }))),
      paragraph('Это пример команды. На другом проекте обязанности могут распределяться иначе.'));
    article.hidden = false;
    articleContent.scrollTop = 0;
  }
  byId('team-flow-article-close').addEventListener('click', () => { article.hidden = true; });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !info.open && !hint.open) article.hidden = true;
  });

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
        note(480, 380, 450, 'Разработка и тестирование', 'loop');
        note(1320, 380, 450, 'Эксплуатация и тестирование', 'loop');
        break;
      case 'ci-cd':
      case 'ci-cd-auto':
        note(445, 495, 770, 'Собрать и проверить изменение', 'bracket');
        note(1330, 495, 770, currentTask === delivery
          ? 'Выпуск после подтверждения'
          : 'Автоматический выпуск', 'bracket');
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
    arrowPoints = [];
    canvas.style.width = `${CANVAS_WIDTH}px`;
    canvas.style.height = `${CANVAS_HEIGHT}px`;
    lines.setAttribute('viewBox', `0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`);

    edges.forEach(([from, to]) => {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', makeEdgePath(from, to));
      lines.append(path);
      addArrowhead(path);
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
      const label = currentTask === delivery && !solved() ? '' : stage.eyebrow;
      const fallback = !index ? 'Старт' : stage.kind === 'test' ? 'Проверка' : 'Этап';
      eyebrow.textContent = currentTask.parallel ? (label || fallback) : `${index + 1} · ${label || fallback}`;
      const name = document.createElement('strong');
      name.textContent = stage.title;
      node.append(eyebrow, name);
      node.addEventListener('click', () => openStageArticle(stage.id));
      nodesRoot.append(node);

      const avatars = document.createElement('div');
      avatars.className = 'team-flow-avatars';
      const twoRows = stage.seats.length > 3;
      avatars.classList.toggle('is-two-row', twoRows);
      avatars.dataset.seats = String(stage.seats.length);
      avatars.style.left = `${stage.x}px`;
      avatars.style.top = `${stage.y - (twoRows ? 217 : 130)}px`;
      nodesRoot.append(avatars);

      for (const seat of stage.seats) {
        const slot = document.createElement('div');
        slot.className = 'team-flow-slot';
        const person = document.createElement('button');
        person.type = 'button';
        person.className = 'methodology-person';
        person.title = seat.duty;
        const name = document.createElement('span');
        name.textContent = roleName(seat.role);
        person.append(portraitFrame(seat.role), name);
        person.addEventListener('click', () => openStageArticle(stage.id));
        slot.append(person);
        avatars.append(slot);
      }
    });
  }

  function setExpanded(expanded) {
    if (expanded === frame.classList.contains('is-expanded')) return;
    if (expanded) root.style.minHeight = `${root.offsetHeight}px`;
    else root.style.removeProperty('min-height');
    frame.classList.toggle('is-expanded', expanded);
    fullscreenButton.setAttribute('aria-pressed', String(expanded));
    fullscreenButton.title = expanded ? 'Выйти из полноэкранного режима' : 'На весь экран';
    fullscreenButton.setAttribute('aria-label', fullscreenButton.title);
    setMapScrollActive(true);
  }

  function showInfo() {
    byId('methodology-info-title').textContent = currentTask.title;
    byId('methodology-category').textContent = currentTask.category;
    byId('methodology-term').textContent = currentTask.term;
    byId('methodology-principle').textContent = currentTask.help;
    byId('methodology-rhythm').textContent = currentTask.guide.time;
    byId('methodology-start').textContent = currentTask.guide.start;
    byId('methodology-example').textContent = currentTask.guide.summary;
    byId('methodology-relation').textContent = currentTask.guide.link;
    for (const example of info.querySelectorAll('[data-methods]')) {
      if (example.tagName === 'DETAILS') example.open = false;
      example.hidden = !example.dataset.methods.split(' ').includes(currentTask.id);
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
    shouldHandleWheel: () => mapScrollActive && !info.open && !hint.open
  });

  let initialCamera;
  function initCamera() {
    previousWidth = viewport.clientWidth;
    previousHeight = viewport.clientHeight;
    const overview = mapOverview();
    if (overview.scale >= .48) {
      motion.restore(overview);
    } else {
      // На телефоне показываем начало пути крупно, с продолжением справа.
      const first = currentTask.stages[0];
      const height = first.seats.length > 3 ? 256 : 169;
      const scale = Math.min(.72, Math.max(overview.scale, (previousHeight - 14) / height));
      motion.restore({
        scale,
        x: Math.min(14 - diagramBounds.left * scale, previousWidth - 14 - (first.x + 130) * scale),
        y: (diagramBounds.bottom - diagramBounds.top) * scale <= previousHeight - 12
          ? (previousHeight - (diagramBounds.top + diagramBounds.bottom) * scale) / 2
          : previousHeight / 2 - (first.y - height / 2 + 39) * scale
      });
    }
    initialCamera = motion.snapshot();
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
    if (['x', 'y', 'scale'].every(key => Math.abs(camera[key] - initialCamera[key]) < .001)) {
      initCamera();
      return;
    }
    motion.restore({
      scale: camera.scale,
      x: camera.x + (width - previousWidth) / 2,
      y: camera.y + (height - previousHeight) / 2
    });
    previousWidth = width;
    previousHeight = height;
  }
  new ResizeObserver(syncViewportSize).observe(viewport);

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

  function renderQuiz(wrong = false) {
    const correct = solved();
    const finished = quiz.solved.length === tasks.length;
    frame.classList.toggle('quiz-solved', correct);
    titleEl.textContent = correct ? 'Верно! ' + currentTask.title : 'Какой подход показан на схеме?';
    scenarioLine.dataset.tone = wrong ? 'error' : 'term';
    scenarioLine.textContent = wrong ? 'Пока неверно. Сравните этапы и выберите другой вариант.'
      : finished ? 'Все схемы разгаданы!' : taskById.get(choice)?.term || '';
    scenarioLine.hidden = !scenarioLine.textContent;
    hintButton.hidden = correct;
    infoButton.hidden = !correct;
    resetButton.hidden = !finished;
    switchMode.hidden = !correct || answer() !== delivery.id;
    switchMode.textContent = currentTask === deployment ? 'Ручной выпуск' : 'Автовыпуск';
    checkButton.hidden = finished;
    checkButton.textContent = correct ? 'Дальше →' : 'Проверить';
    checkButton.disabled = !choice || wrong;
    Array.from(options.children).forEach((button, i) => {
      const active = tasks[i].id === choice;
      button.setAttribute('aria-pressed', String(active));
      button.disabled = correct;
      button.classList.toggle('is-wrong', active && wrong);
      button.classList.toggle('is-right', active && correct);
    });
    Array.from(taskBar.children).forEach((button, i) => {
      const done = quiz.solved.includes(quiz.order[i]);
      button.classList.toggle('is-completed', done);
      if (done) button.dataset.quality = 'green';
      else delete button.dataset.quality;
      if (i === quiz.index) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
      button.setAttribute('aria-label', 'Схема ' + (i + 1) + (done ? ', решена' : ''));
    });
  }

  function showMap(task) {
    article.hidden = true;
    currentTask = task;
    stageById = new Map(task.stages.map(stage => [stage.id, stage]));
    edges = task.edges;
    renderQuiz();
    buildMap();
    sizeToolbar();
    initCamera();
  }

  function enterTask(index) {
    quiz.index = index;
    choice = solved() ? answer() : null;
    showMap(taskById.get(answer()));
    if (choice) {
      options.querySelector('.is-right').scrollIntoView({ block: 'nearest', inline: 'nearest' });
    } else {
      options.scrollLeft = 0;
    }
    const step = taskBar.children[index];
    const offset = step.getBoundingClientRect().left - taskBar.getBoundingClientRect().left;
    taskBar.scrollLeft += offset - (taskBar.clientWidth - step.offsetWidth) / 2;
    saveQuiz();
  }

  tasks.forEach((task, i) => {
    const step = document.createElement('button');
    step.type = 'button';
    step.textContent = i + 1;
    step.addEventListener('click', () => enterTask(i));
    taskBar.append(step);

    const button = document.createElement('button');
    button.type = 'button';
    const [english, russian] = task.guide.answerLabel.split(' — ');
    const name = document.createElement('strong');
    name.textContent = english;
    button.append(name, ' — ' + russian);
    button.title = task.term;
    button.addEventListener('click', () => {
      if (choice === task.id) return;
      choice = task.id;
      article.hidden = true;
      renderQuiz();
    });
    options.append(button);
  });

  checkButton.addEventListener('click', () => {
    if (solved()) {
      const next = quiz.order.findIndex((id, i) => i > quiz.index && !quiz.solved.includes(id));
      enterTask(next >= 0 ? next : quiz.order.findIndex(id => !quiz.solved.includes(id)));
    } else if (choice === answer()) {
      quiz.solved.push(choice);
      saveQuiz();
      article.hidden = true;
      renderQuiz();
      buildMap();
    } else {
      renderQuiz(true);
    }
  });
  switchMode.addEventListener('click', () => showMap(currentTask === delivery ? deployment : delivery));
  resetButton.addEventListener('click', () => {
    quiz = newQuiz();
    enterTask(0);
  });
  enterTask(quiz.index);
})();
