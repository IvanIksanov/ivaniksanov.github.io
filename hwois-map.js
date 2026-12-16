(function () {
  const root = document.getElementById('team-flow');
  if (!root || !window.createMapMotion) return;

  // Keep native image dragging separate from the map's pointer gestures.
  for (const event of ['dragstart', 'selectstart', 'copy', 'contextmenu']) {
    root.addEventListener(event, e => e.preventDefault());
  }

  const viewport = document.getElementById('team-flow-viewport');
  const frame = root.querySelector('.team-flow-frame');
  const workspace = root.querySelector('.team-flow-workspace');
  const canvas = document.getElementById('team-flow-canvas');
  const lines = document.getElementById('team-flow-lines');
  const nodesRoot = document.getElementById('team-flow-nodes');
  const roster = document.getElementById('team-flow-roster');
  const payButton = document.getElementById('team-flow-pay');
  const payDialog = document.getElementById('team-flow-pay-dialog');
  const payList = document.getElementById('team-flow-pay-list');
  const payBudget = document.getElementById('team-flow-pay-budget');
  const applyPay = document.getElementById('team-flow-pay-apply');
  const teamButton = document.getElementById('team-flow-team');
  const picker = document.getElementById('team-flow-picker');
  const pickerTitle = document.getElementById('team-flow-picker-title');
  const memberBrief = document.getElementById('team-flow-member-brief');
  const pickerActions = picker.querySelector('.team-flow-picker__actions');
  const choiceStatus = document.getElementById('team-flow-choice-status');
  const confirmMember = document.getElementById('team-flow-confirm-member');
  const memberDetails = picker.querySelector('.team-flow-picker__details');
  const memberTitle = document.getElementById('team-flow-member-title');
  const memberContent = document.getElementById('team-flow-member-content');
  const article = document.getElementById('team-flow-article');
  const articleTitle = document.getElementById('team-flow-article-title');
  const articleContent = document.getElementById('team-flow-article-content');
  const runButton = document.getElementById('team-flow-run');
  const resetButton = document.getElementById('team-flow-reset');
  const completion = document.getElementById('team-flow-complete');
  const completionTitle = document.getElementById('team-flow-complete-title');
  const completionText = document.getElementById('team-flow-complete-text');
  const qualityPanel = completion.querySelector('.team-flow-quality');
  const completionNext = document.getElementById('team-flow-complete-next');
  const completionRetry = document.getElementById('team-flow-complete-retry');
  const taskBar = document.getElementById('team-flow-tasks');
  const completionTasks = document.getElementById('team-flow-complete-tasks');
  const statusLine = document.getElementById('team-flow-status');
  const scenarioLine = document.getElementById('team-flow-scenario');
  const rolePanels = new Map(Array.from(document.querySelectorAll('#team .stage-panel[data-stage]'),
    panel => [panel.dataset.stage, panel]));
  const gameRoleIds = [...rolePanels.keys()];
  const roleNames = new Map([...rolePanels].map(([id, panel]) => [id, panel.querySelector('h4').textContent]));
  const roleForm = (role, male, female) => rolePanels.get(role).dataset.gender === 'female' ? female : male;
  const hasPlanning = index => index === 6 || index === 9;
  const handoffs = [
    { local: 'business', peer: 'delivery-rules', title: 'Требования', x: 385,
      conflict: 'Магазин подтверждает доставку сразу после оплаты. Служба доставки ждёт, пока покупатель забронирует время.',
      agreement: 'Пока служба доставки не ответила, магазин показывает «Ждём подтверждения».' },
    { local: 'design', peer: 'delivery-design', title: 'Дизайн', x: 650,
      conflict: 'Магазин сразу показывает зелёную галочку. Что увидит покупатель, если ответа ещё нет или время уже занято?',
      agreement: 'Покупатель видит один из трёх статусов. Если время занято, можно выбрать другое.' },
    { local: 'development', peer: 'delivery-api', title: 'Разработка', x: 915,
      conflict: 'Магазин ищет в ответе поле confirmed. Служба доставки присылает поле status.',
      agreement: 'Обе команды используют поле status. Только значение booked означает, что время забронировано.' }
  ];
  const deliveryStages = [
    { id: 'delivery-plan', title: 'Планирование', x: 125, detail: 'Служба доставки планирует, как покупатель будет выбирать время доставки.',
      hint: 'Когда магазин может пообещать покупателю, что выбранное время за ним закреплено?' },
    ...handoffs.map(item => ({ id: item.peer, title: item.title, x: item.x, detail: {
      business: 'Команды согласуют, когда считать доставку подтверждённой.',
      design: 'Команды решают, что увидит покупатель в каждом состоянии заказа.',
      development: 'Команды договариваются, как магазин прочитает ответ службы доставки.'
    }[item.local], handoff: item }))
  ].map(stage => ({ ...stage, kind: 'work', y: -190, joint: true, peer: true, requiredRoles: [] }));
  const stages = [
    ...deliveryStages,
    { id: 'retro', title: 'Ретроспектива', kind: 'work', x: 1180, y: 180, joint: true,
      requiredRoles: ['scrum-master', 'project-manager', 'release-manager'], replacements: {},
      detail: 'На ретроспективе команды разбирают, почему возникли разногласия и как их избежать в следующий раз.',
      hint: 'Кто поможет обеим сторонам высказаться, согласует сроки и организует общий выпуск?' },
    { id: 'idea', get title() { return hasPlanning(scenarioIndex) ? 'Планирование' : 'Идея'; }, kind: 'work', x: 125, y: 390, roles: ['owner'], detail: 'Здесь команда решает, какую проблему пользователя стоит решить первой.',
      hint: 'Кто может выбрать между двумя полезными функциями, если времени хватит только на одну?' },
    { id: 'business', title: 'Бизнес-анализ', kind: 'work', x: 385, y: 390, roles: ['business-analyst', 'owner'], detail: 'На этом этапе пожелания заказчика превращают в понятные правила работы функции.',
      hint: 'Кто уточнит спорные случаи? Например, действует ли скидка на доставку?' },
    { id: 'design', title: 'Дизайн', kind: 'work', x: 650, y: 170, roles: ['designer', 'business-analyst', 'frontend-developer'], detail: 'На макете показывают, что увидит пользователь и как экран отреагирует на его действия.',
      hint: 'Если готовые элементы уже есть, кто сможет собрать из них экран или описать его состояния?' },
    { id: 'system', title: 'Системный анализ', kind: 'work', x: 650, y: 390, roles: ['system-analyst', 'business-analyst'], detail: 'В Confluence аналитик описывает, как система должна вести себя при сбое. В Swagger сверяет контракт API — какие данные отправить и какой ответ ожидать.',
      hint: 'Кто определит, какие поля обязательны и что вернёт сервис при ошибке?' },
    { id: 'development', title: 'Разработка', kind: 'work', x: 915, y: 390, requiredRoles: ['developer', 'frontend-developer'], replacements: {}, detail: 'Команда превращает требования и макет в работающую функцию.',
      hint: 'Кто напишет код на сервере, а кто свяжет с ним кнопки и поля на экране?' },
    { id: 'test-design', title: 'Подготовка проверок', kind: 'test', x: 650, y: 610, roles: ['tester', 'business-analyst'], detail: 'До начала проверок команда решает, какие действия выполнить и какой результат ожидать.',
      hint: 'Кто по требованиям подберёт примеры для обычных и ошибочных действий?' },
    { id: 'unit', title: 'Модульные проверки', kind: 'test', x: 915, y: 610, roles: ['tester'], detail: 'Разработчики пишут модульные тесты для отдельных функций. В этом задании тестировщик дополнительно проверяет готовый компонент на стенде. Например, верно ли сервис считает скидку.',
      hint: 'Кто сможет проверить готовый модуль на стенде, пока работа над остальными частями продолжается?' },
    { id: 'integration', title: 'Интеграционные', kind: 'test', x: 1180, y: 610, roles: ['tester', 'developer', 'frontend-developer', 'system-analyst'], detail: 'Здесь проверяют, как части приложения работают вместе. Например, получает ли экран цену, которую вернул сервер.',
      hint: 'Кто сможет сравнить отправленные данные с тем, что получила другая сторона?' },
    { id: 'system-test', title: 'Системные', kind: 'test', x: 1445, y: 610, roles: ['tester', 'system-analyst'], detail: 'Команда проверяет приложение целиком, проходя весь путь пользователя от начала до конца.',
      hint: 'Кто проверит и успешный заказ, и попытку оформить его после сбоя оплаты?' },
    { id: 'acceptance', title: 'Приёмочные', kind: 'test', x: 1710, y: 610, requiredRoles: ['tester', 'business-analyst', 'owner'], replacements: {}, detail: 'На приёмке команда решает, выполняет ли готовая функция условия, о которых договорились с заказчиком.',
      hint: 'Кто покажет результаты проверок, сверит их с требованиями и примет решение о выпуске?' },
    { id: 'demo', title: 'Демонстрация заказчику', kind: 'work', x: 1710, y: 290, onlyIn: 8,
      requiredRoles: ['owner', 'business-analyst', 'project-manager', 'tester'], replacements: {},
      detail: 'До выпуска заказчику показывают работающую функцию на тестовом стенде и собирают замечания.',
      hint: 'Кто объяснит пользу функции, уточнит правила, покажет сценарий и согласует сроки доработок?' },
    { id: 'hotfix', title: 'Hotfix', kind: 'work', x: 1975, y: 60, optional: true, roles: ['developer'], replacements: {}, detail: 'Hotfix — срочное исправление ошибки в уже выпущенной версии. Команда меняет только то, что вызвало сбой.',
      hint: 'Кто разберётся в причине ошибки, а кто внесёт нужное изменение?' },
    { id: 'retesting', title: 'Подтверждающее тестирование', kind: 'test', x: 1710, y: 275, optional: true, roles: ['tester'], detail: 'Здесь повторяют те же действия с теми же данными, при которых возникла ошибка.',
      hint: 'Кто сможет воспроизвести исходный случай и убедиться, что теперь результат правильный?' },
    { id: 'regression', title: 'Регресс', kind: 'test', x: 1975, y: 275, optional: true, roles: ['tester'], detail: 'После исправления проверяют, продолжают ли работать другие функции, которые могло затронуть изменение.',
      hint: 'Кто подберёт связанные сценарии и сравнит результат с тем, как система работала до изменения?' },
    { id: 'release', title: 'Релиз', kind: 'work', x: 1975, y: 610, requiredRoles: ['developer', 'frontend-developer', 'release-manager', 'tester', 'devops'],
      replacements: { 'release-manager': ['project-manager'] },
      detail: 'На этом этапе проверенную версию устанавливают на рабочие серверы. Обновление становится доступно пользователям.',
      hint: 'Кто подготовит серверную часть и интерфейс, подтвердит готовность сборки, организует выпуск и установит обновление?' },
    { id: 'smoke', title: 'Smoke', kind: 'test', x: 2240, y: 610, roles: ['tester', 'developer', 'frontend-developer', 'devops'], detail: 'Сразу после выпуска команда быстро проверяет самые важные функции. Например, открывается ли каталог и можно ли оформить заказ.',
      hint: 'Кто быстро заметит, что после обновления пользователи не могут продолжить работу?' },
    { id: 'support', title: 'Передача в поддержку', kind: 'work', x: 2505, y: 610, roles: ['release-manager', 'tester', 'project-manager'], detail: 'Команда объясняет службе поддержки, что изменилось и как отвечать на вопросы пользователей.',
      hint: 'Кто знает об изменениях и может объяснить, что делать при известных ошибках?' }
  ];
  const stageById = new Map(stages.map(stage => [stage.id, stage]));
  const edges = [
    ['delivery-plan', 'delivery-rules'], ['delivery-rules', 'delivery-design'],
    ['delivery-design', 'delivery-api'], ['delivery-api', 'retro'],
    ['development', 'retro'], ['retro', 'integration'],
    ['idea', 'business'], ['business', 'design'], ['business', 'system'],
    ['design', 'development'], ['system', 'development'],
    ['business', 'test-design'], ['development', 'integration'],
    ['unit', 'integration'], ['test-design', 'integration'],
    ['integration', 'system-test'], ['system-test', 'acceptance'],
    ['acceptance', 'demo'], ['demo', 'release'],
    ['acceptance', 'release'], ['release', 'smoke'], ['smoke', 'hotfix'], ['hotfix', 'retesting'], ['retesting', 'regression'], ['regression', 'release'],
    ['smoke', 'support']
  ];
  const regularWaves = [
    ['idea'], ['business'], ['design', 'system', 'test-design'],
    ['development', 'unit'], ['integration'],
    ['system-test'], ['acceptance'], ['release'], ['smoke'], ['hotfix'], ['retesting'], ['regression'], ['release'], ['smoke'], ['support']
  ];
  const jointWaves = [
    ...deliveryStages.map((stage, i) => [...regularWaves[i], stage.id]),
    ['retro'], ...regularWaves.slice(4, 9), ['support']
  ];
  const demoWaves = [...regularWaves.slice(0, 7), ['demo'], ['release'], ['smoke'], ['support']];
  const scenarioWaves = index => index === 8 ? demoWaves : index === 9 ? jointWaves : regularWaves;
  let waves = regularWaves;
  const hotfixWaveIndex = regularWaves.findIndex(wave => wave[0] === 'hotfix');
  const repeatReleaseIndex = hotfixWaveIndex + 3;
  const repeatSmokeIndex = hotfixWaveIndex + 4;
  const presence = Object.fromEntries([...rolePanels.keys()].map(id => [id, 'active']));
  const assignments = Object.fromEntries(stages.map(stage => [stage.id, {}]));
  const progress = Object.fromEntries(stages.map(stage => [stage.id, 'idle']));
  const stageButtons = new Map();
  const stageSlots = new Map();
  const edgePaths = new Map();
  let selected = null;
  let waveIndex = 0;
  let running = false;
  let runToken = 0;
  let zoomTimer = 0;
  let pendingSlot = null;
  let scenarioIndex = 1;
  let scenarioStart = null;
  let smokeNeedsHotfix = false;
  let hotfixTriggered = false;
  let observedOverloadFailure = false;
  let hiredRole = null;
  let payDecisions = {};
  const salaryRounds = {
    11: [
      { role: 'designer', salary: 180000, message: 'Теперь я отвечаю за дизайн-систему. Могу подождать с прибавкой до следующего квартала.' },
      { role: 'release-manager', salary: 160000, offer: true, message: 'Мне предложили работу в другой компании. Без прибавки я уйду до релиза.' },
      { role: 'business-analyst', salary: 250000, message: 'Я веду уже два направления. Готова обсудить прибавку в следующем квартале.' },
      { role: 'tester', salary: 130000, offer: true, message: 'Меня зовут в другую команду. Если зарплата не вырастет, я уйду до релиза.' }
    ],
    12: [
      { role: 'project-manager', salary: 190000, message: 'Я взяла на себя часть работы релиз-менеджера. Могу подождать с прибавкой ещё квартал.' },
      { role: 'designer', salary: 180000, offer: true, message: 'В прошлый раз я согласилась подождать. Сейчас меня зовут в студию. Без прибавки я уйду до релиза.' },
      { role: 'devops', salary: 280000, message: 'Я автоматизировал выпуск сборок и взял на себя дежурства. Готов подождать ещё квартал.' },
      { role: 'business-analyst', salary: 250000, offer: true, message: 'Мы уже откладывали разговор о зарплате. Мне предложили другую работу. Без прибавки я уйду до релиза.' }
    ]
  };
  const isSalaryRound = () => Boolean(salaryRounds[scenarioIndex]);
  const raiseAmount = 30000;
  const money = value => value.toLocaleString('ru-RU') + ' ₽';
  const retentionCost = 90000;
  const automationOptions = [
    {
      role: 'scrum-master', salary: 160000, cost: 40000, stage: null,
      work: 'ИИ ведёт протоколы встреч. Назначать его на этап не нужно.', remaining: 'Команда проверит договорённости и организует выпуск.'
    },
    {
      role: 'system-analyst', salary: 260000, cost: 130000, stage: 'system',
      work: 'ИИ опишет API по примерам запросов.', remaining: 'Команда сверит описание с контрактом сервиса.'
    },
    {
      role: 'business-analyst', salary: 280000, cost: 170000, stage: 'business',
      work: 'ИИ соберёт требования из переписки.', remaining: 'Команда уточнит правила и проведёт приёмку.'
    },
    {
      role: 'tester', salary: 160000, cost: 60000, stage: 'test-design',
      work: 'ИИ напишет тесты и запустит регресс.', remaining: 'Команде останутся ручные проверки на закрытом стенде.'
    }
  ];
  const automationFor = plan => automationOptions.find(item => item.role === plan?.role);
  const currentAutomation = () => scenarioIndex === 13 ? automationFor(payDecisions) : null;
  const isAutomated = role => Boolean(role && currentAutomation()?.role === role);
  const participantName = role => isAutomated(role) ? roleNames.get(role) + ' (ИИ)' : roleNames.get(role);
  const savings = item => item.salary - item.cost - retentionCost;
  function validPayPlan(plan) {
    if (scenarioIndex === 13) {
      const item = automationFor(plan);
      return Boolean(item && savings(item) >= 0);
    }
    const payRequests = salaryRounds[scenarioIndex];
    return isSalaryRound() && payRequests.every(({ role }) => ['raise', 'later'].includes(plan?.[role]))
      && payRequests.filter(({ role }) => plan[role] === 'raise').length === 1;
  }
  function restorePayPlan(plan) {
    payDecisions = validPayPlan(plan) ? { ...plan } : {};
    if (scenarioIndex === 13) {
      presence.designer = presence['release-manager'] = 'left';
      // A saved role still occupies its slots, but now represents the AI.
      for (const { role } of automationOptions) presence[role] = 'active';
      if (payDecisions.role) payDecisions = { role: payDecisions.role };
      return;
    }
    if (!isSalaryRound()) return;
    if (scenarioIndex === 12) presence['release-manager'] = 'left';
    for (const { role, offer } of salaryRounds[scenarioIndex]) {
      presence[role] = offer && payDecisions[role] === 'later' ? 'left' : 'active';
    }
  }
  let scenarioComplete = false;
  const completedTasks = new Set();
  const bestScores = {};
  const hotfixTeams = {};
  const drafts = new Map();
  let firstTeam = null;
  let seventhRelease = null;
  let previousQuarterTeam = null;
  let lastReleaseTeam = null;
  let introDismissed = false;
  let storageAvailable = true;
  let saveTimer = 0;
  let restoring = true;
  const storageKey = 'qatodev.team-flow.scenarios.v1';
  const scenarioCopy = [
    '',
    'Назначьте участников на каждый этап и запустите первый релиз.',
    'После обновления API каталог не открывается. Сервер возвращает ошибку 500. Исправьте ошибку и снова выпустите версию.',
    'Экран оплаты остался в старом стиле. Обновите макет и сам экран, затем повторите релиз.',
    'Магазин даёт скидку и на товары, и на доставку. Скидка должна действовать только на товары. Исправьте правило и расчёт.',
    'Дизайнер заболела. Передайте её работу коллеге и выпустите обновление.',
    'Один человек нужен сразу на двух этапах. Выберите ведущего планирования и разделите работу между коллегами.',
    'Из команды ушли трое. Наймите одного сотрудника и распределите оставшиеся задачи.',
    'Заказчик хочет увидеть обновление сегодня. После приёмки покажите ему новую функцию, затем выпустите версию.',
    'Магазин и служба доставки по-разному понимают, когда заказ подтверждён. Проведите ретроспективу и проверьте, как сервисы работают вместе.',
    'У сервиса сменился адрес. Теперь при оформлении заказа появляется ошибка 502. Исправьте маршрут на шлюзе без изменения кода.',
    'Четверо сотрудников просят прибавку. Двое получили офферы от других компаний и уйдут, если им не повысят зарплату. Выберите, кому из четверых дать прибавку.',
    'Дизайнер и бизнес-аналитик уйдут без прибавки. Удержать можно только одну из них. До релиза нужно согласовать правила возврата и собрать экран из готовых компонентов.',
    'DevOps-инженер получил предложение о работе. Чтобы он остался, нужно повысить ему зарплату. Кого вы замените ИИ?'
  ];
  const scenarioTopics = {
    2: { label: 'Бэкенд', topic: 'backend' },
    3: { label: 'Дизайн', topic: 'interface' },
    4: { label: 'Бизнес-логика', topic: 'business' },
    8: { label: 'Демонстрация', topic: 'business' },
    9: { label: 'Две команды', topic: 'process' },
    10: { label: 'Инфраструктура', topic: 'backend' },
    11: { label: 'Бюджет', topic: 'business' },
    12: { label: 'Новый квартал', topic: 'business' },
    13: { label: 'ИИ', topic: 'process' }
  };
  const scenarioHelp = [
    '',
    'Нажмите «+» над этапом, выберите участника и нажмите «Назначить».',
    'Начните с Hotfix. Затем проверьте, что каталог открывается и остальные функции работают.',
    'На этапе Hotfix выберите, кто обновит макет и кто изменит экран оплаты.',
    'Начните с Hotfix. После исправления проверьте цену товаров и стоимость доставки.',
    'Нажмите на портрет дизайнера над этапом «Дизайн» и выберите замену.',
    'Найдите один и тот же портрет на этапах, которые идут одновременно. Замените участника на одном из них.',
    'Откройте «IT Команда». Нажмите «+» у серого портрета, чтобы нанять сотрудника.',
    'Соберите команду для демонстрации. Проверьте, кто сможет организовать выпуск, пока участники встречи обсуждают замечания.',
    'Нажмите на красные крестики, чтобы узнать, о чём спорят команды. Затем выберите участников встречи и проверок.',
    'На этапе Hotfix выберите, кто проверит адрес сервиса и кто изменит настройки шлюза.',
    'Откройте «Зарплаты» и выберите одного сотрудника. Затем замените на карте тех, кто уйдёт.',
    'Откройте «Зарплаты». Решите, чьи задачи смогут взять на себя коллеги.',
    'Откройте «ИИ и бюджет». Выберите, кого заменить ИИ. На карте у этой роли появится метка «ИИ».'
  ];
  const completionCopy = [
    '',
    'Команда выпустила первую версию.',
    'Каталог снова открывается. Ошибка 500 исчезла.',
    'Экран оплаты теперь соответствует новому макету. Оплата работает.',
    'Скидка действует только на товары. Стоимость доставки не изменилась.',
    'Коллеги взяли на себя работу дизайнера и выпустили обновление.',
    'Теперь дизайн и проверки идут одновременно. Никому не приходится выполнять две задачи сразу.',
    'Вы наняли бэкенд-разработчицу. Менеджер проекта организовала выпуск и передала информацию в поддержку.',
    'Заказчик увидел обновление на стенде. Менеджер проекта собрала замечания, а релиз-менеджер организовал выпуск.',
    'Команды договорились, когда подтверждать доставку. Теперь покупатель видит подтверждение только после бронирования времени.',
    'Шлюз отправляет запросы по новому адресу. Заказы снова проходят.',
    'Тестировщик остался. Команда взяла на себя работу релиз-менеджера. Дизайнер и бизнес-аналитик готовы подождать до следующего квартала.',
    'Бизнес-аналитик осталась и согласовала правила возврата. После ухода дизайнера команда собрала экран из готовых компонентов.',
    'DevOps-инженер остался и перенёс данные.'
  ];
  const scenarioCount = scenarioCopy.length - 1;
  const fixes = {
    2: ['developer', 'system-analyst'],
    3: ['frontend-developer', 'designer'],
    4: ['developer', 'business-analyst'],
    10: ['devops', 'system-analyst']
  };
  const branchEnabled = () => Boolean(fixes[scenarioIndex]);
  const taskNumbers = Array.from({ length: scenarioCount }, (_, i) => i + 1);
  const skippedAhead = index => taskNumbers.some(task => task < index && !completedTasks.has(task));
  const startsAfterSmoke = () => branchEnabled() && !skippedAhead(scenarioIndex);
  const nextTask = () => scenarioIndex < scenarioCount ? scenarioIndex + 1 : null;
  function taskHelp() {
    if (!skippedAhead(scenarioIndex)) return scenarioHelp[scenarioIndex];
    if (isSalaryRound()) return 'Откройте «Зарплаты», выберите одного сотрудника и заполните карту с первого этапа.';
    const hint = scenarioIndex === 7 ? ' Для найма нажмите «+» у серого портрета.' : '';
    return 'Вы пропустили задание, поэтому карта пустая. Начните с первого этапа.' + hint;
  }
  const hotfixSpecialist = () => fixes[scenarioIndex][1];
  const repeatingRelease = () => branchEnabled() && hotfixTriggered;
  function repeatRoles(index) {
    // Infrastructure fixes already include DevOps in the pair that prepared the fix.
    return [...new Set([...fixes[index], 'release-manager', 'devops'])];
  }
  // The specialist changes with the defect. Keep the last successful handoff
  // as the starting choice, even when the previous task predates saved teams.
  function previousHotfix(index) {
    const previous = { 3: 2, 4: 3, 10: 4 }[index];
    if (!previous || skippedAhead(index)) return null;
    return hotfixTeams[previous] || { specialist: fixes[previous][1] };
  }
  function carryRelease(release, index) {
    const people = Object.values(release);
    const team = {};
    for (const slot of repeatRoles(index)) {
      const role = slot === 'release-manager' && people.includes('project-manager') ? 'project-manager' : slot;
      if (people.includes(role)) team[slot] = role;
    }
    const specialist = fixes[index][1];
    if (!team[specialist] && people.includes('tester')) {
      const previous = previousHotfix(index);
      team[specialist] = previous?.specialist || 'tester';
      if (previous?.coordinator) team['release-manager'] = previous.coordinator;
    }
    return team;
  }
  function stageRoles(stage, index = scenarioIndex, repeat = repeatingRelease()) {
    if (stage.id === 'release' && repeat && fixes[index]) return repeatRoles(index);
    if (stage.id === 'idea' && hasPlanning(index)) return ['owner', 'scrum-master'];
    if (stage.id === 'hotfix' && fixes[index]) return fixes[index];
    if (stage.id === 'release' && index === 7) return ['developer', 'frontend-developer', 'project-manager', 'tester', 'devops'];
    if (index === 9 && stage.id === 'integration') return ['tester', 'frontend-developer', 'developer'];
    return stage.requiredRoles || stage.roles.slice(0, 1);
  }
  function defaultAssignments(index) {
    return Object.fromEntries(stages.map(stage => [stage.id, stage.optional || stage.joint || stage.onlyIn ? {} : Object.fromEntries(
      stageRoles(stage, index, false).map(role => [role, role])
    )]));
  }
  function overloadedAssignments() {
    const start = defaultAssignments(6);
    delete start.idea['scrum-master'];
    start.design.designer = 'business-analyst';
    start['test-design'].tester = 'business-analyst';
    return start;
  }
  function firedTeamStart() {
    const team = Object.fromEntries([...rolePanels.keys()].map(role => [role, 'active']));
    ['developer', 'business-analyst', 'release-manager'].forEach(role => { team[role] = 'left'; });
    return { assignments: Object.fromEntries(stages.map(stage => [stage.id, {}])), presence: team };
  }
  function releaseAfterSeven() {
    // Preserve portrait order, even when the learner arranged the roles differently.
    const stage = stageById.get('release');
    const slots = stageRoles(stage, 7);
    return Object.fromEntries(stageRoles(stage, 8).map((key, i) => [key, seventhRelease?.[slots[i]] || slots[i]]));
  }
  function replayStart(index) {
    if (index === 7) return firedTeamStart();
    const team = Object.fromEntries([...rolePanels.keys()].map(role => [role, 'active']));
    if (index === 5) team.designer = 'sick';
    const start = index === 1 ? Object.fromEntries(stages.map(stage => [stage.id, {}]))
      : index === 6 ? overloadedAssignments() : defaultAssignments(index);
    if (index === 8) {
      start.acceptance = {};
      start.release = releaseAfterSeven();
    }
    if (index === 9) start.integration = {};
    if (index === 13) {
      team.designer = team['release-manager'] = 'left';
      if (lastReleaseTeam) Object.assign(start, copy(lastReleaseTeam));
      else {
        start.design.designer = 'frontend-developer';
        start.release['release-manager'] = 'project-manager';
        start.support['release-manager'] = 'tester';
      }
    }
    if (index === 12) {
      team['release-manager'] = 'left';
      if (previousQuarterTeam) {
        Object.assign(start, copy(previousQuarterTeam));
      } else {
        // Older saves only recorded the completion number after leaving task 11.
        start.release['release-manager'] = 'project-manager';
        start.support['release-manager'] = 'tester';
      }
    }
    return { assignments: start, presence: team };
  }
  function carryTesters(team, index) {
    if ((index !== 3 && index !== 4) || skippedAhead(index)) return;
    // Older saves did not record who confirmed the fix.
    const previous = hotfixTeams[index - 1];
    if (!previous?.retesting || previous.retesting === 'tester') {
      team.retesting.tester ??= 'tester';
    }
    team.regression.tester ??= 'tester';
  }
  function initialTeam(index) {
    const start = replayStart(index);
    if (skippedAhead(index)) {
      for (const stage of stages) start.assignments[stage.id] = {};
    } else if (index === 2 && firstTeam) {
      for (const stage of stages) {
        if (!stage.optional && !stage.joint && !stage.onlyIn) {
          start.assignments[stage.id] = { ...firstTeam[stage.id] };
        }
      }
    }
    if (fixes[index] && !skippedAhead(index)) {
      carryTesters(start.assignments, index);
      start.assignments.repeatRelease = carryRelease(start.assignments.release, index);
    }
    return start;
  }
  function allowedRoles(stage, slot) {
    const roles = stageCandidates(stage, slot);
    const automation = currentAutomation();
    return automation && automation.stage !== stage.id ? roles.filter(role => role !== automation.role) : roles;
  }
  function stageCandidates(stage, slot) {
    if (scenarioIndex === 7 && stage.id === 'support') return ['project-manager'];
    if (stage.id === 'acceptance' && slot === 'business-analyst') {
      return scenarioIndex === 12 ? [slot] : [slot, 'system-analyst'];
    }
    if (stage.id === 'smoke' && repeatingRelease()) return ['tester'];
    if (stage.id === 'release' && [7, 8].includes(scenarioIndex)) return [slot];
    if (stage.id === 'integration' && scenarioIndex === 9) {
      // QA checks the full flow. A systems analyst can cover either side of the contract.
      return slot === 'tester' ? [slot] : [slot, 'system-analyst'];
    }
    if (branchEnabled() && stage.id === 'retesting') return [slot, hotfixSpecialist()];
    return [slot, ...(stage.replacements ? stage.replacements[slot] || [] : stage.roles.slice(1))];
  }
  const stageTeam = stage => stage.id === 'release' && repeatingRelease()
    ? assignments.repeatRelease : assignments[stage.id];
  const assignedRole = (stage, slot) => stageTeam(stage)?.[slot] || null;
  const visibleStage = stage => stage.onlyIn ? scenarioIndex === stage.onlyIn : stage.joint ? scenarioIndex === 9 : !stage.optional || branchEnabled();

  let mapScrollActive = false;
  function setMapScrollActive(active) {
    mapScrollActive = active;
    frame.classList.toggle('is-scroll-active', active);
  }
  document.addEventListener('pointerdown', event => {
    setMapScrollActive(frame.contains(event.target));
  }, true);
  frame.addEventListener('focusin', () => setMapScrollActive(true));
  frame.addEventListener('focusout', event => {
    // Закрытие стартового окна удаляет из фокуса его кнопку без перехода за рамку карты.
    if (event.relatedTarget && !frame.contains(event.relatedTarget)) setMapScrollActive(false);
  });
  window.addEventListener('blur', () => setMapScrollActive(false));

  const toolbar = frame.querySelector('.team-flow-toolbar');
  function sizeToolbar() {
    workspace.style.setProperty('--toolbar-height', toolbar.offsetHeight + 'px');
  }
  sizeToolbar();
  new ResizeObserver(sizeToolbar).observe(toolbar);
  const mapBounds = () => ({ left: 0, top: scenarioIndex === 9 ? -300 : branchEnabled() ? -90 : 0, right: 2700, bottom: 800 });
  function mapOverview() {
    const box = mapBounds();
    const availableHeight = Math.max(1, viewport.clientHeight - 12);
    const scale = Math.max(.01, Math.min(.4, (viewport.clientWidth - 16) / box.right,
      availableHeight / (box.bottom - box.top)));
    return { scale, y: (availableHeight - (box.top + box.bottom) * scale) / 2 + 6 };
  }
  const motion = window.createMapMotion({
    viewport,
    canvas,
    getContentBounds: mapBounds,
    touchPanGain: 1.45,
    getOverview: mapOverview,
    shouldHandleWheel: () => mapScrollActive && completion.hidden,
    onChange: () => { if (!restoring) scheduleSave(); }
  });

  const fullscreenButton = document.getElementById('team-flow-fullscreen');
  const zoomControls = frame.querySelector('.team-flow-zoom');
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
        } catch {
          // Embedded browsers can reject fullscreen even when the API exists.
        }
      }
      setExpanded(true);
    }
  });

  // Preserve the map point under the centre when the viewport changes size.
  let previousWidth = viewport.clientWidth;
  let previousHeight = viewport.clientHeight;
  let previousMinimum = mapOverview().scale;
  function syncViewportSize() {
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    if (!width || !height || (width === previousWidth && height === previousHeight)) return;
    const camera = motion.snapshot();
    const wasOverview = Math.abs(camera.scale - previousMinimum) < .0001;
    previousMinimum = mapOverview().scale;
    motion.restore({
      scale: wasOverview ? previousMinimum : camera.scale,
      x: camera.x + (width - previousWidth) / 2,
      y: camera.y + (height - previousHeight) / 2
    });
    previousWidth = width;
    previousHeight = height;
  }
  new ResizeObserver(syncViewportSize).observe(viewport);

  const activeEdges = () => edges.filter(([from, to]) =>
    visibleStage(stageById.get(from)) && visibleStage(stageById.get(to))
    && !(scenarioIndex === 8 && from === 'acceptance' && to === 'release')
    && !(scenarioIndex === 9 && from === 'development' && to === 'integration'));
  function joinList(items) {
    return items.length > 1 ? `${items.slice(0, -1).join(', ')} и ${items[items.length - 1]}` : items[0];
  }
  function matchStageRoles(stage) {
    const slots = stageRoles(stage);
    const people = slots.map(slot => assignedRole(stage, slot));
    let best = {};
    function search(index, used, mapping) {
      if (Object.keys(mapping).length > Object.keys(best).length) best = { ...mapping };
      if (index === slots.length) return;
      const slot = slots[index];
      people.forEach((role, personIndex) => {
        if (role && !used.has(personIndex) && allowedRoles(stage, slot).includes(role)) {
          used.add(personIndex);
          mapping[slot] = role;
          search(index + 1, used, mapping);
          delete mapping[slot];
          used.delete(personIndex);
        }
      });
      search(index + 1, used, mapping);
    }
    search(0, new Set(), {});
    return { people, mapping: best, complete: Object.keys(best).length === slots.length };
  }
  function dutyHint(stage, slot) {
    if (stage.id === 'release' && repeatingRelease() && fixes[scenarioIndex].includes(slot)) {
      return 'Кто работал над этим исправлением на этапе Hotfix?';
    }
    if (stage.id === 'idea') return slot === 'owner'
      ? 'Кто решает, какие функции важнее для пользователей?'
      : 'Кто поможет команде обсудить нагрузку и разделить работу?';
    if (stage.id === 'demo') return {
      owner: 'Кто объяснит заказчику, какую задачу решает функция?',
      'business-analyst': 'Кто ответит на вопросы о правилах работы функции?',
      'project-manager': 'Кто проведёт встречу и договорится о сроках доработок?',
      tester: 'Кто покажет на стенде, как работает проверенный сценарий?'
    }[slot];
    const hints = {
      business: 'Кто уточнит у заказчика, как должна работать функция?',
      design: 'Кто сможет подготовить макет или собрать экран из готовых компонентов?',
      system: 'Кто опишет, какими данными обмениваются сервисы?',
      'test-design': 'Кто составит список проверок по требованиям?',
      unit: 'Кто проверит модуль на стенде, пока оба разработчика заняты?',
      'system-test': 'Кто проверит весь путь пользователя от начала до конца?',
      retesting: 'Кто сможет повторить шаги, на которых возникла ошибка?',
      regression: 'Кто проверит, что исправление не сломало другие функции?',
      smoke: 'Кто быстро проверит основные функции после выпуска?',
      support: scenarioIndex === 7 ? 'Кто договорится с поддержкой о сроках и распределит обращения?'
        : 'Кто расскажет поддержке об изменениях и известных проблемах?'
    };
    if (hints[stage.id]) return hints[stage.id];
    const duties = {
      owner: 'Кто решает, готова ли функция для пользователей?',
      'business-analyst': stage.id === 'hotfix' ? 'Кто уточнит, на что распространяется скидка?' : 'Кто сверит результат с требованиями?',
      designer: 'Кто обновит макет экрана оплаты?',
      'system-analyst': scenarioIndex === 10 ? 'Кто сверит адрес сервиса с документацией?' : 'Кто разберётся, какие данные ожидает API?',
      developer: 'Кто отвечает за серверную часть?',
      'frontend-developer': 'Кто отвечает за работу экрана в браузере?',
      tester: stage.id === 'release' ? 'Кто подтвердит, что сборка прошла проверки?' : 'Кто проверит работу функции и покажет результат?',
      'release-manager': 'Кто организует выпуск и подготовит план отката?',
      'project-manager': 'Кто может взять на себя организацию выпуска и согласовать сроки?',
      devops: stage.id === 'hotfix' ? 'Кто изменит настройки шлюза?' : 'Кто установит обновление на рабочие серверы?'
    };
    return duties[slot] || 'Посмотрите, какие задачи выполняют участники команды.';
  }
  function stageProblem(stage, wave) {
    const slots = stageRoles(stage);
    const result = matchStageRoles(stage);
    const { people, mapping } = result;
    const assigned = people.filter(Boolean);
    if (new Set(assigned).size !== assigned.length) return { type: 'same-stage', message: `На этапе «${stage.title}» один человек выбран дважды. Замените один из портретов.` };
    if (stage.id === 'retro' && !result.complete) {
      const tasks = { 'scrum-master': 'провести обсуждение и помочь обеим командам высказаться',
        'project-manager': 'согласовать сроки и ответственных за изменения',
        'release-manager': 'определить порядок выпуска и план отката' };
      const missing = slots.find(slot => !mapping[slot]);
      return { type: 'retro', message: `Ретроспектива остановлена. Кто поможет ${tasks[missing]}?` };
    }
    const automation = currentAutomation();
    if (automation?.role === 'tester' && stage.id === 'unit') {
      return { type: 'absent', message: 'У ИИ нет доступа к стенду. Измените выбор в «ИИ и бюджет».' };
    }
    if (scenarioIndex === 8 && stage.id === 'release' && assigned.includes('project-manager')) {
      return { type: 'handoff', message: 'Менеджер проекта обсуждает замечания с заказчиком. Кто возьмёт на себя выпуск версии?' };
    }
    if (stage.id === 'release' && repeatingRelease() && assigned.includes('tester')) {
      return { type: 'qa-handoff', message: 'Тестировщик перегружен. Кому из участников Hotfix можно передать его задачу на этапе «Релиз»?' };
    }
    if (automation && !automation.stage && assigned.includes(automation.role)) {
      return { type: 'wrong-role', message: 'ИИ записывает итоги встреч автоматически. На этот этап назначьте человека.' };
    }
    if (automation && automation.stage !== stage.id && assigned.includes(automation.role)) {
      return { type: 'human-required', message: `ИИ может работать только на этапе «${stageById.get(automation.stage).title}». На этапе «${stage.title}» выберите человека.` };
    }
    if (scenarioIndex === 13 && stage.id === 'release' && !assigned.includes('devops')) {
      return { type: 'migration', message: 'Для выпуска нужно перенести данные. У кого есть доступ к рабочей базе?' };
    }
    if (scenarioIndex === 12 && stage.id === 'acceptance' && presence['business-analyst'] === 'left') {
      return { type: 'absent', message: 'Некому согласовать правила возврата. Пересмотрите выбор в «Зарплаты».' };
    }
    const missing = slots.find(slot => !mapping[slot]);
    if (people.some(role => !role)) {
      return { type: 'empty', message: `На этапе «${stage.title}» есть свободное место. ${dutyHint(stage, missing)}` };
    }
    for (const role of people) {
      if (presence[role] !== 'active') {
        if (scenarioIndex === 7 && stage.id === 'support') return { type: 'absent', message: 'Это место свободно. Выберите, кто договорится с поддержкой о сроках.' };
        const absence = presence[role] === 'left' ? roleForm(role, 'уволился', 'уволилась') : 'на больничном';
        const possible = slots.some(slot => allowedRoles(stage, slot).some(candidate => presence[candidate] === 'active' && !people.includes(candidate)));
        const action = possible ? `Выберите замену на этапе «${stage.title}».`
          : isSalaryRound() ? 'Измените выбор в разделе «Зарплаты».'
          : scenarioIndex === 7 ? 'Измените выбор в «IT Команда».'
          : `На этапе «${stage.title}» заменить этого участника некому.`;
        return { type: 'absent', message: `${roleNames.get(role)} ${absence}. ${action}` };
      }
    }
    if (!result.complete) {
      const wrong = people.find(role => !Object.values(mapping).includes(role));
      const available = allowedRoles(stage, missing).some(role => presence[role] === 'active' && !people.includes(role));
      let hint = dutyHint(stage, missing);
      if (!available) {
        if (scenarioIndex === 7) hint += ' Проверьте, кого вы наняли.';
        else if (scenarioIndex === 13) hint += ' Проверьте выбор в «ИИ и бюджет».';
        else if (isSalaryRound()) hint += ' Проверьте выбор в «Зарплаты».';
      }
      return { type: 'wrong-role', message: `На этапе «${stage.title}» замените «${participantName(wrong)}». ${hint}` };
    }
    const extraDuty = (item, key, role) => key !== role && !(branchEnabled()
      && item.id === 'retesting' && role === hotfixSpecialist());
    for (const slot of slots) {
      const role = mapping[slot];
      if (!extraDuty(stage, slot, role)) continue;
      const otherDuties = [];
      for (const id of new Set(waves.flat())) {
        const item = stageById.get(id);
        if (item === stage || !visibleStage(item)) continue;
        const resolved = matchStageRoles(item);
        if (resolved.complete && stageRoles(item).some(key =>
          resolved.mapping[key] === role && extraDuty(item, key, role))) otherDuties.push(item);
      }
      if (otherDuties.length >= 2) {
        const otherNames = joinList(otherDuties.slice(0, 2).map(item => `«${item.title}»`));
        return { type: 'overload', message: `${roleNames.get(role)} уже заменяет коллег на этапах ${otherNames}. На этапе «${stage.title}» выберите другого участника.` };
      }
    }
    for (const other of wave) {
      if (other.id === stage.id) continue;
      for (const role of people) {
        if (stageRoles(other).some(slot => assignedRole(other, slot) === role)) {
          return { type: 'parallel', message: `Этапы «${stage.title}» и «${other.title}» идут одновременно. Оставьте «${roleNames.get(role)}» только на одном из них.` };
        }
      }
    }
    return null;
  }

  function setStatus(message, tone = '') {
    statusLine.textContent = message;
    statusLine.dataset.tone = tone;
    scheduleSave();
  }
  const copy = value => JSON.parse(JSON.stringify(value));
  const currentSnapshot = () => ({ assignments: copy(assignments), presence: { ...presence } });
  function restoreSnapshot(snapshot) {
    stages.forEach(stage => { assignments[stage.id] = { ...(snapshot.assignments[stage.id] || {}) }; });
    if (snapshot.assignments.repeatRelease) assignments.repeatRelease = { ...snapshot.assignments.repeatRelease };
    else delete assignments.repeatRelease;
    Object.keys(presence).forEach(role => { presence[role] = snapshot.presence[role] || 'active'; });
  }
  function saveState() {
    if (restoring || !storageAvailable) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        version: 24, seventhRelease, hotfixTeams, bestScores, lastReleaseTeam, previousQuarterTeam, payDecisions, scenarioIndex, scenarioStart, assignments, presence, progress,
        completedTasks: [...completedTasks], drafts: Object.fromEntries(drafts), firstTeam,
        waveIndex, smokeNeedsHotfix, hotfixTriggered, observedOverloadFailure, hiredRole, scenarioComplete, introDismissed, selected,
        copyVersion: 3, status: statusLine.textContent, tone: statusLine.dataset.tone, camera: motion.snapshot()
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
  // The old release had three unordered assignments. Keep compatible choices,
  // but don't fill in missing people on a learner's unfinished blank map.
  function upgradeRelease(team, index, prefill) {
    if (!team?.release) return;
    const people = new Set(Object.values(team.release));
    const slots = stageRoles(stageById.get('release'), index, false);
    const release = {};
    for (const slot of slots) {
      let role = slot;
      if (slot === 'release-manager' && index !== 8) {
        if (index >= 12 || people.has('project-manager') ||
            (index === 11 && !people.has('release-manager'))) role = 'project-manager';
      }
      if (slot === 'tester' && fixes[index] && people.has(fixes[index][1])) role = fixes[index][1];
      if (people.has(role) || prefill) release[slot] = role;
    }
    team.release = release;
  }
  function splitSavedRelease(team, index, alreadyReleased) {
    if (!fixes[index] || !team?.release || !Object.keys(team.release).length) return;
    const people = Object.values(team.release);
    const specialist = fixes[index][1];
    const hadSpecialist = people.includes(specialist);
    if (!alreadyReleased && !hadSpecialist) return;
    const repeat = carryRelease(team.release, index);
    team.repeatRelease = repeat;
    // Older versions replaced QA with the specialist on the same release node.
    if (hadSpecialist) {
      for (const key of Object.keys(team.release)) {
        if (team.release[key] === specialist) team.release[key] = 'tester';
      }
    }
  }
  function upgradeDemo(state) {
    state.assignments.demo = {};
    state.scenarioStart.assignments.demo = {};
    state.progress.demo = 'idle';
    // The old release used a project-manager slot instead of the QA slot.
    function moveRelease(team, skipped) {
      const old = team.release || {};
      const release = skipped ? {} : releaseAfterSeven();
      for (const [slot, role] of Object.entries(old)) {
        release[slot === 'project-manager' ? 'tester' : slot] = role;
      }
      team.release = release;
    }
    const draft = state.drafts?.[8];
    if (draft?.assignments) moveRelease(draft.assignments, draft.skipped);
    if (state.scenarioIndex !== 8) return;
    const skipped = !Object.keys(state.scenarioStart.assignments.idea).length;
    state.scenarioStart.assignments.release = skipped ? {} : releaseAfterSeven();
    const demoIndex = demoWaves.findIndex(wave => wave.includes('demo'));
    if (state.scenarioComplete) {
      const team = defaultAssignments(8);
      state.assignments.demo = Object.fromEntries(stageById.get('demo').requiredRoles.map(role => [role, role]));
      state.assignments.release = team.release;
      state.progress.demo = 'done';
      state.waveIndex = demoWaves.length;
      return;
    }
    moveRelease(state.assignments, skipped);
    if (state.waveIndex >= demoIndex) {
      state.waveIndex = demoIndex;
      for (const id of demoWaves.slice(demoIndex).flat()) state.progress[id] = 'idle';
      state.status = scenarioHelp[8];
      state.tone = '';
    }
  }
  function loadState() {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return null;
      const state = JSON.parse(raw);
      if (![1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24].includes(state.version) || !Number.isInteger(state.scenarioIndex) || state.scenarioIndex < 1 || state.scenarioIndex > (state.version === 1 ? 5 : state.version < 14 ? 7 : scenarioCount)
        || !state.assignments || !state.presence || !state.scenarioStart?.assignments || !state.scenarioStart?.presence || !state.progress) return null;
      if (state.version < 24) upgradeDemo(state);
      if (state.version < 16) {
        for (const stage of stages.filter(item => item.joint)) {
          state.assignments[stage.id] = {};
          state.scenarioStart.assignments[stage.id] = {};
          state.progress[stage.id] = 'idle';
        }
        if (state.scenarioIndex === 9) {
          state.scenarioStart = replayStart(9);
          state.assignments = copy(state.scenarioStart.assignments);
          state.progress = { ...progress };
          state.waveIndex = 0;
          state.scenarioComplete = false;
          state.selected = null;
          state.camera = null;
          state.status = scenarioHelp[9];
          state.tone = '';
        }
      }
      if (stages.some(stage => stage.id !== 'retesting' && (!state.assignments[stage.id] || !state.scenarioStart.assignments[stage.id] || !state.progress[stage.id]))) return null;
      if (gameRoleIds.some(role => (state.version >= 14 || role in state.presence) && !['active', 'sick', 'left'].includes(state.presence[role]))) return null;
      if (state.version === 1) {
        state.scenarioIndex = [0, 1, 2, 5, 6, 7][state.scenarioIndex];
        for (const snapshot of [state, state.scenarioStart]) {
          const hotfix = snapshot.assignments.hotfix;
          if (hotfix.clarification) {
            hotfix[hotfix.clarification] = hotfix.clarification;
            delete hotfix.clarification;
          }
        }
        if (state.pendingSlot?.stageId === 'hotfix' && state.pendingSlot.slot === 'clarification') state.pendingSlot = null;
        state.version = 2;
      }
      if (state.version === 2) {
        for (const snapshot of [state, state.scenarioStart]) delete snapshot.assignments.hotfix.tester;
        if (state.pendingSlot?.stageId === 'hotfix' && state.pendingSlot.slot === 'tester') state.pendingSlot = null;
        if (state.scenarioIndex > 1) {
          Object.keys(state.progress).forEach(id => { state.progress[id] = 'idle'; });
          state.waveIndex = 0;
        }
        state.smokeNeedsHotfix = false;
        state.hotfixTriggered = false;
        state.scenarioComplete = false;
        state.status = scenarioHelp[state.scenarioIndex];
        state.tone = '';
        state.version = 3;
      }
      if (state.version === 3) {
        if (state.scenarioIndex >= 2 && state.scenarioIndex <= 4 && state.waveIndex < hotfixWaveIndex) {
          for (let i = 0; i < hotfixWaveIndex; i += 1) waves[i].forEach(id => { state.progress[id] = 'done'; });
          state.waveIndex = hotfixWaveIndex;
          state.smokeNeedsHotfix = true;
          state.hotfixTriggered = true;
          state.status = scenarioHelp[state.scenarioIndex];
          state.tone = '';
        }
        state.version = 4;
      }
      if (state.version === 4) {
        if (state.scenarioIndex >= 2 && state.scenarioIndex <= 4 && !state.scenarioComplete) {
          let removedPreset = false;
          for (const stageId of ['hotfix', 'regression']) {
            const preset = state.scenarioStart.assignments[stageId];
            for (const [slot, role] of Object.entries(preset)) {
              if (role && state.assignments[stageId][slot] === role) {
                delete state.assignments[stageId][slot];
                removedPreset = true;
              }
            }
            state.scenarioStart.assignments[stageId] = {};
          }
          if (removedPreset) {
            Object.keys(state.progress).forEach(id => { state.progress[id] = 'idle'; });
            for (let i = 0; i < hotfixWaveIndex; i += 1) waves[i].forEach(id => { state.progress[id] = 'done'; });
            state.waveIndex = hotfixWaveIndex;
            state.smokeNeedsHotfix = true;
            state.hotfixTriggered = true;
            state.status = scenarioHelp[state.scenarioIndex];
            state.tone = '';
          }
        }
        state.version = 5;
      }
      if (state.version === 5) {
        if (state.scenarioIndex === 6 && !state.scenarioComplete) {
          Object.keys(state.progress).forEach(id => { state.progress[id] = 'idle'; });
          state.waveIndex = 0;
          state.status = scenarioHelp[6];
          state.tone = '';
        }
        state.version = 6;
      }
      if (state.version === 6) {
        if (state.scenarioIndex === 6) {
          const atScenarioStart = !state.scenarioComplete
            && JSON.stringify(state.assignments) === JSON.stringify(state.scenarioStart.assignments)
            && JSON.stringify(state.presence) === JSON.stringify(state.scenarioStart.presence);
          state.scenarioStart = {
            assignments: overloadedAssignments(),
            presence: Object.fromEntries([...rolePanels.keys()].map(role => [role, 'active']))
          };
          if (atScenarioStart) {
            state.assignments = copy(state.scenarioStart.assignments);
            state.presence = { ...state.scenarioStart.presence };
          }
          if (!state.scenarioComplete) {
            Object.keys(state.progress).forEach(id => { state.progress[id] = 'idle'; });
            state.waveIndex = 0;
            state.status = scenarioHelp[6];
            state.tone = '';
          }
        }
        state.version = 7;
      }
      if (state.version === 7) {
        if (state.scenarioIndex === 6) {
          const atScenarioStart = !state.scenarioComplete
            && JSON.stringify(state.assignments) === JSON.stringify(state.scenarioStart.assignments)
            && JSON.stringify(state.presence) === JSON.stringify(state.scenarioStart.presence);
          state.scenarioStart = {
            assignments: overloadedAssignments(),
            presence: Object.fromEntries([...rolePanels.keys()].map(role => [role, 'active']))
          };
          if (atScenarioStart) {
            state.assignments = copy(state.scenarioStart.assignments);
            state.presence = { ...state.scenarioStart.presence };
          }
          if (!state.scenarioComplete) {
            Object.keys(state.progress).forEach(id => { state.progress[id] = 'idle'; });
            state.waveIndex = 0;
            state.status = scenarioHelp[6];
            state.tone = '';
          }
        }
        state.version = 8;
      }
      if (state.version === 8) {
        if (state.scenarioIndex === 6 && !state.scenarioComplete && state.waveIndex === 0) {
          state.progress.design = 'idle';
          state.progress['test-design'] = 'idle';
          state.status = scenarioHelp[6];
          state.tone = '';
        }
        state.version = 9;
      }
      if (state.version === 9) {
        if (state.scenarioIndex === 7) {
          state.scenarioStart = firedTeamStart();
          state.assignments = copy(state.scenarioStart.assignments);
          state.presence = { ...state.scenarioStart.presence };
          Object.keys(state.progress).forEach(id => { state.progress[id] = 'idle'; });
          state.waveIndex = 0;
          state.scenarioComplete = false;
          state.selected = null;
          state.pendingSlot = null;
          state.status = scenarioHelp[7];
          state.tone = '';
        }
        state.hiredRole = null;
        state.version = 10;
      }
      if (state.version === 10) {
        if (state.scenarioIndex === 7) {
          state.scenarioStart = firedTeamStart();
          state.assignments = copy(state.scenarioStart.assignments);
          state.presence = { ...state.scenarioStart.presence };
          Object.keys(state.progress).forEach(id => { state.progress[id] = 'idle'; });
          state.waveIndex = 0;
          state.hiredRole = null;
          state.scenarioComplete = false;
          state.selected = null;
          state.pendingSlot = null;
          state.status = scenarioHelp[7];
          state.tone = '';
        }
        state.version = 11;
      }
      if (state.version === 11) {
        if (state.scenarioIndex === 7) {
          state.scenarioStart = firedTeamStart();
          state.assignments = copy(state.scenarioStart.assignments);
          state.presence = { ...state.scenarioStart.presence };
          Object.keys(state.progress).forEach(id => { state.progress[id] = 'idle'; });
          state.waveIndex = 0;
          state.hiredRole = null;
          state.scenarioComplete = false;
          state.selected = null;
          state.pendingSlot = null;
          state.status = scenarioHelp[7];
          state.tone = '';
        }
        state.version = 12;
      }
      if (state.version === 12) {
        state.assignments.retesting = {};
        state.scenarioStart.assignments.retesting = {};
        state.progress.retesting = 'idle';
        if (state.scenarioIndex >= 2 && state.scenarioIndex <= 4 && !state.scenarioComplete && state.waveIndex > hotfixWaveIndex) {
          state.waveIndex = hotfixWaveIndex + 1;
          state.progress.hotfix = 'done';
          state.progress.regression = 'idle';
          state.progress.support = 'idle';
          state.smokeNeedsHotfix = true;
          state.hotfixTriggered = true;
          state.status = 'Исправление готово на тестовом стенде. Проверьте дефект и другие функции перед повторным релизом.';
          state.tone = '';
        }
        state.version = 13;
      }
      if (state.version === 13) {
        for (const { assignments: old } of [state, state.scenarioStart]) {
          if (old.development.developer) old.development['frontend-developer'] = 'frontend-developer';
          if (old.acceptance.tester) {
            const analyst = state.scenarioIndex === 7 ? 'system-analyst' : 'business-analyst';
            old.acceptance = { tester: 'tester', 'business-analyst': analyst, owner: 'owner' };
          }
          if (state.scenarioIndex === 3) {
            for (const stage of [old.hotfix, old.release]) {
              if (!stage.developer) continue;
              stage['frontend-developer'] = stage.developer;
              delete stage.developer;
              for (const key of Object.keys(stage)) {
                if (stage[key] === 'developer') stage[key] = 'frontend-developer';
              }
            }
          }
        }
        state.pendingSlot = null;
        state.courseCompleted = false;
        state.status = state.scenarioComplete ? completionCopy[state.scenarioIndex] : scenarioHelp[state.scenarioIndex];
      }
      if (state.version < 15) {
        // Keep completed planning waves intact when upgrading an existing run.
        if (hasPlanning(state.scenarioIndex)) {
          delete state.scenarioStart.assignments.idea['scrum-master'];
          if (state.waveIndex > 0) state.assignments.idea['scrum-master'] = 'scrum-master';
          else state.status = scenarioHelp[state.scenarioIndex];
        }
        if (state.scenarioIndex === 7 && state.progress.support === 'blocked') {
          state.status = 'За передачу в поддержку теперь отвечает менеджер проекта.';
        }
      }
      if (!state.assignments.retesting || !state.scenarioStart.assignments.retesting || !state.progress.retesting) return null;
      for (const snapshot of [state, state.scenarioStart]) {
        snapshot.presence = Object.fromEntries(gameRoleIds.map(role => [role, snapshot.presence[role] || 'active']));
        stages.forEach(stage => {
          snapshot.assignments[stage.id] = Object.fromEntries(Object.entries(snapshot.assignments[stage.id] || {})
            .filter(([, role]) => rolePanels.has(role)));
        });
      }
      if (state.version < 21) {
        const index = state.scenarioIndex;
        const preset = Object.keys(state.scenarioStart.assignments.release).length > 0;
        upgradeRelease(state.scenarioStart.assignments, index, preset);
        upgradeRelease(state.assignments, index, preset || state.scenarioComplete || state.progress.release === 'done');
        upgradeRelease(state.firstTeam, 1, true);
        upgradeRelease(state.previousQuarterTeam, 11, true);
        upgradeRelease(state.lastReleaseTeam, 12, true);
        for (const [task, draft] of Object.entries(state.drafts || {})) {
          const number = Number(task);
          upgradeRelease(draft.assignments, number, !draft.skipped && ![1, 7, 8].includes(number));
        }
        if (!state.scenarioComplete && state.progress.release === 'blocked') {
          state.status = 'Состав релиза изменился. Проверьте назначения на пяти местах перед выпуском.';
          state.tone = '';
        }
      }
      if (state.version < 22) {
        const index = state.scenarioIndex;
        splitSavedRelease(state.scenarioStart.assignments, index, true);
        splitSavedRelease(state.assignments, index, state.hotfixTriggered || state.waveIndex >= hotfixWaveIndex);
        for (const [task, draft] of Object.entries(state.drafts || {})) {
          splitSavedRelease(draft.assignments, Number(task), !draft.skipped);
        }
      }
      if (state.version === 22) {
        // Version 22 kept a separate QA seat. Preserve custom portrait order
        // by removing the tester by role, even if the player moved him.
        const migrate = (team, index) => {
          if (!fixes[index] || !team?.repeatRelease) return;
          const old = team.repeatRelease;
          const roles = Object.values(old).filter(role => role !== 'tester');
          team.repeatRelease = carryRelease(team.release, index);
          const slots = repeatRoles(index);
          if (roles.length === slots.length) {
            team.repeatRelease = Object.fromEntries(slots.map((slot, i) => [slot, roles[i]]));
          }
        };
        migrate(state.scenarioStart.assignments, state.scenarioIndex);
        migrate(state.assignments, state.scenarioIndex);
        for (const [task, draft] of Object.entries(state.drafts || {})) migrate(draft.assignments, Number(task));
      }
      if (state.version < 23 && fixes[state.scenarioIndex] && state.progress.release === 'blocked') {
        state.status = 'Проверьте состав команды на этапе «Релиз».';
      }
      if (state.hiredRole && !rolePanels.has(state.hiredRole)) state.hiredRole = null;
      return state;
    } catch (_) { storageAvailable = false; return null; }
  }
  function paragraph(text, className = '') {
    const p = document.createElement('p');
    p.textContent = text;
    p.className = className;
    return p;
  }

  function renderRoleArticle(roleId, title = articleTitle, content = articleContent) {
    const panel = rolePanels.get(roleId);
    const state = presence[roleId];
    title.textContent = participantName(roleId);
    content.replaceChildren();
    content.scrollTop = 0;
    if (isAutomated(roleId)) {
      const item = currentAutomation();
      const photo = portraitFrame(roleId);
      photo.classList.add('is-automated');
      content.append(photo, paragraph('Сотрудника заменил ИИ', 'team-flow-presence is-automated'),
        paragraph(item.stage ? `Этап «${stageById.get(item.stage).title}». ${item.work}` : item.work),
        paragraph(item.remaining), paragraph(`Стоимость ИИ — ${money(item.cost)} в месяц.`, 'team-flow-article__hint'));
      return;
    }
    const image = document.createElement('img');
    image.draggable = false;
    image.src = panel.querySelector('img').getAttribute('src');
    image.alt = panel.querySelector('img').alt;
    image.dataset.role = roleId;
    image.classList.toggle('is-absent', state !== 'active');
    if (panel.querySelector('.stage-panel__team-crop')) {
      content.append(portraitFrame(roleId));
    } else content.append(image);
    if (scenarioIndex === 13 && roleId === 'devops') {
      content.append(paragraph(currentAutomation() ? 'Контроффер принят. Оклад 370 000 ₽ в месяц.' : 'Есть оффер на 370 000 ₽ в месяц. Только у меня есть доступ для миграции.', 'team-flow-article__hint'));
    }
    if (scenarioIndex === 12 && roleId === 'tester') {
      const previousSalary = salaryRounds[11].find(item => item.role === roleId).salary;
      content.append(paragraph(`${money(previousSalary + raiseAmount)} в месяц. Повышение в прошлом квартале.`, 'team-flow-article__hint'));
    }
    if (isSalaryRound()) {
      const request = salaryRounds[scenarioIndex].find(item => item.role === roleId);
      if (request) {
        const salary = request.salary + (payDecisions[roleId] === 'raise' ? raiseAmount : 0);
        const note = state === 'left' ? roleForm(roleId, 'Принял внешний оффер', 'Приняла внешний оффер') : payDecisions[roleId] === 'later' ? 'Пересмотр в следующем квартале' : money(salary) + ' в месяц';
        content.append(paragraph(note, 'team-flow-article__hint'));
      }
    }
    const presenceLine = paragraph(state === 'active' ? 'В команде' : state === 'sick' ? 'На больничном' : 'Вне команды', `team-flow-presence${state === 'active' ? '' : ' is-absent'}`);
    const meta = document.createElement('div');
    meta.className = 'team-flow-article__meta';
    meta.append(presenceLine);
    const topic = panel.querySelector('.team-topic-chip');
    if (topic) {
      const chip = topic.cloneNode(true);
      meta.append(chip);
    }
    content.append(meta);
    panel.querySelectorAll('p').forEach(p => content.append(p.cloneNode(true)));
    if (state === 'sick') content.append(paragraph('На карте портрет отмечен значком больничного. Нажмите на значок замены и выберите коллегу.', 'team-flow-article__hint'));
    if (state === 'left') content.append(paragraph(scenarioIndex === 7 && ['developer', 'business-analyst', 'release-manager'].includes(roleId)
      ? 'Эта позиция свободна. Можно нанять только одного человека. Остальные задачи распределите между коллегами.'
      : 'Место на карте освободилось. Если замены нет, релиз остановится на этом этапе.', 'team-flow-article__hint'));
  }

  const explanations = [
    null,
    ['Первый релиз', 'Соберите команду', 'Магазину нужен работающий заказ. Сначала договоритесь о правилах, затем подготовьте экран, код и проверки. В конце команда выпускает версию и передаёт её поддержке.', 'На одном этапе у каждого участника своя обязанность. Порядок портретов не важен. Этапы, которые идут одновременно, требуют разных людей.'],
    ['Каталог не открывается', 'Ошибка 500 после обновления', 'Сервер не смог обработать запрос. Сравните ожидаемый ответ API с фактическим и найдите причину ошибки в обработчике.', 'После исправления повторите проблемный запрос. Затем убедитесь, что из каталога по-прежнему можно перейти к товару и положить его в корзину.'],
    ['Устаревший экран', 'Оплата работает, оформление устарело', 'Сначала выясните, какой вариант экрана утвердили. Обновите макет и перенесите изменения в интерфейс.', 'Сравните экран с макетом и отдельно проверьте, что покупатель по-прежнему может оплатить заказ.'],
    ['Скидка на доставку', 'Сверьте расчёт с условиями акции', 'Товар стоит 1 000 ₽, доставка — 200 ₽. Скидка 10 % действует только на товар. Покупатель должен заплатить 1 100 ₽. Если применить скидку ко всей сумме, получится 1 080 ₽.', 'Уточните правило и исправьте формулу. Проверьте этот заказ ещё раз, затем попробуйте заказ без скидки.'],
    ['Замена дизайнера', 'Дизайнер на больничном', 'Готовые кнопки и поля уже есть в дизайн-системе. Нужно собрать из них экран и описать, что увидит покупатель при ошибке.', 'Проверьте, кому знакомы компоненты и кто свободен, пока идут системный анализ и подготовка проверок.'],
    ['Загрузка команды', 'Один человек на двух этапах', 'Подготовка проверок, дизайн и системный анализ идут параллельно. Если за две задачи отвечает один человек, одна из них будет ждать.', 'Назначьте ведущего планирования. Затем проверьте параллельные этапы. По правилам тренажёра один сотрудник может взять на себя не более двух дополнительных обязанностей за релиз.'],
    ['Найм', 'Одна вакансия на три роли', 'Ушли бэкенд-разработчица, бизнес-аналитик и релиз-менеджер. Денег хватит на один найм. Найдите работу, которую никто из оставшихся сотрудников выполнить не может.', 'Обязанности ушедших коллег распределите между доступными людьми. Учитывайте приёмку, организацию выпуска и передачу в поддержку. Выбор кандидата можно изменить.'],
    ['Демонстрация', 'Показ заказчику перед выпуском', 'Приёмка подтверждает выполнение требований. На демонстрации команда показывает рабочий сценарий, отвечает на вопросы заказчика и записывает замечания.', 'После показа менеджер проекта остаётся с заказчиком. Для организации выпуска понадобится другой участник.'],
    ['Две команды', 'Когда заказ действительно подтверждён?', 'Магазин принимает оплату, а служба доставки бронирует время. Оплата может пройти ещё до ответа службы доставки. Обещать покупателю выбранный интервал пока рано.', 'Красные значки показывают разногласия. После общей встречи проверьте три состояния бронирования — ожидание, подтверждение и отказ. Расставлять людей в верхнем ряду не нужно.'],
    ['Ошибка шлюза', 'Оформление заказа возвращает 502', 'В этом случае сервис переехал, а шлюз по-прежнему отправляет запросы по старому адресу. Код магазина не менялся.', 'Сверьте новый адрес, исправьте маршрут и повторите запрос. Проверьте соседние маршруты и доступность оформления после обновления настроек.'],
    ['Прибавка к зарплате', 'Четыре просьбы, одна прибавка', 'Два сотрудника готовы подождать, у двух есть предложения о работе. Сравните последствия ухода каждого из них для ближайшего выпуска.', 'Сначала посмотрите, на каких этапах заменить человека некем. После решения проверьте портреты на карте и перераспределите обязанности.'],
    ['Новый квартал', 'Возврат товара и новый экран', 'Нужно согласовать с заказчиком новые условия возврата и собрать экран из уже готовых компонентов. Решите, какую работу коллеги смогут подхватить.', 'Проверьте, кто вправе согласовать новые правила на приёмке. Учтите, что релиз-менеджер уже покинул команду.'],
    ['ИИ и бюджет', 'Как сохранить доступ к рабочей базе', 'Для выпуска нужно перенести данные. В этой команде доступ к рабочей базе есть только у DevOps-инженера. На его прибавку нужно найти 90 000 ₽ в месяц.', 'Вычтите из зарплаты сотрудника стоимость автоматизации. Даже если денег хватает, проверьте, какие действия останутся за людьми и какие стенды доступны ИИ.']
  ];
  const info = document.getElementById('release-info');
  const infoButton = window.QAToDevTeamFlowFrame.mountInfo(frame, info, () => {
    const [title, goal, example, guidance] = explanations[scenarioIndex];
    document.getElementById('release-info-title').textContent = `Задание ${scenarioIndex} · ${title}`;
    const body = info.querySelector('.methodology-info__body');
    const heading = document.createElement('strong');
    heading.textContent = goal;
    const steps = document.createElement('h5');
    steps.textContent = 'Что сделать на карте';
    body.replaceChildren(heading, paragraph(example), steps, paragraph(taskHelp()), paragraph(guidance));
    if (branchEnabled()) {
      body.append(paragraph('После срочного исправления (Hotfix) выполните повторную проверку и регресс. Состав выпуска изменится. После выкладки проведите короткую проверку основных функций (Smoke).'));
    }
    body.append(paragraph('Нажмите на этап, чтобы увидеть обязанности участников и примеры инструментов.'));
  });

  // Ключ — обязанность на этапе. Исполнитель может меняться по правилам задания.
  const stageWork = {
    idea: {
      owner: ['Выбрать проблему покупателя и определить, какой результат нужен к выпуску', 'Jira', 'Confluence'],
      'scrum-master': ['Проверить загрузку команды и помочь распределить параллельные задачи', 'Jira', 'Confluence']
    },
    business: { 'business-analyst': ['Уточнить у заказчика условия и записать их на примерах заказов', 'Confluence', 'Jira'] },
    design: { designer: ['Подготовить макет экрана и показать состояния загрузки, успеха и ошибки', 'Figma', 'Jira'] },
    system: { 'system-analyst': ['Описать поля запроса, формат ответа и коды ошибок сервиса', 'Swagger', 'Confluence'] },
    development: {
      developer: ['Реализовать серверные правила и обработку запросов', 'Spring Boot', 'IntelliJ IDEA'],
      'frontend-developer': ['Связать элементы экрана с API и показать результат покупателю', 'React', 'DevTools']
    },
    'test-design': { tester: ['Подобрать тестовые данные и записать шаги и ожидаемые результаты', 'Confluence', 'TestRail'] },
    unit: { tester: ['Вызвать готовый компонент на стенде и сверить результат с ожидаемым', 'Postman', 'Swagger'] },
    integration: {
      tester: ['Сравнить запросы и ответы сервисов с контрактом', 'Postman', 'Swagger'],
      developer: ['Проверить, что магазин правильно обработал ответ доставки', 'Kibana', 'Postman'],
      'frontend-developer': ['Сверить надпись на экране со статусом бронирования', 'React', 'DevTools']
    },
    'system-test': { tester: ['Пройти путь от корзины до подтверждения заказа и повторить его со сбоем оплаты', 'Selenium', 'TestRail'] },
    acceptance: {
      tester: ['Показать результаты проверок и оставшиеся риски', 'Jira', 'TestRail'],
      'business-analyst': ['Сверить поведение продукта с согласованными правилами', 'Confluence', 'TestRail'],
      owner: ['Решить, достигнута ли цель и можно ли принять результат', 'Jira', 'Confluence']
    },
    demo: {
      owner: ['Объяснить заказчику, какую проблему решает обновление', 'Confluence', 'Jira'],
      'business-analyst': ['Разобрать спорные условия и записать уточнения', 'Confluence', 'Jira'],
      'project-manager': ['Договориться о сроках доработок и назначить ответственных', 'Jira', 'Confluence'],
      tester: ['Подготовить заказ на стенде и показать рабочий сценарий', 'Postman', 'DevTools']
    },
    retro: {
      'scrum-master': ['Дать слово обеим командам и помочь выбрать улучшение процесса', 'Confluence', 'Jira'],
      'project-manager': ['Зафиксировать сроки и ответственных за исправления', 'Jira', 'Confluence'],
      'release-manager': ['Согласовать порядок обновления двух сервисов и план отката', 'GitLab CI', 'Confluence']
    },
    release: {
      developer: ['Проверить, что в сборку вошли нужные серверные изменения', 'Git', 'GitLab CI'],
      'frontend-developer': ['Проверить версию интерфейса и совместимость с API', 'GitLab CI', 'Swagger'],
      'release-manager': ['Согласовать окно выпуска и подготовить план отката', 'Jira', 'Confluence'],
      'project-manager': ['Согласовать время выпуска и порядок действий при сбое', 'Jira', 'Confluence'],
      tester: ['Подтвердить результаты проверок именно для этой сборки', 'GitLab CI', 'TestRail'],
      devops: ['Развернуть проверенную сборку и проверить запуск сервиса', 'Kubernetes', 'Grafana'],
      'system-analyst': ['Сверить контракт API с версией сервиса перед выпуском', 'Swagger', 'Confluence'],
      designer: ['Сверить экран оплаты в сборке с утверждённым макетом', 'Figma', 'DevTools'],
      'business-analyst': ['Сверить сумму заказа с согласованными условиями акции', 'Confluence', 'TestRail']
    },
    smoke: { tester: ['Сразу после выкладки проверить, что каталог открывается и заказ можно оформить', 'Selenium', 'Postman'] },
    regression: { tester: ['Повторить связанные проверки корзины, оплаты и доставки', 'Selenium', 'TestRail'] },
    support: { 'release-manager': ['Передать поддержке список изменений, известные проблемы и порядок обращения к команде', 'Confluence', 'Jira'] },
    'delivery-plan': { owner: ['Выбрать, какие интервалы доставки можно предложить покупателю', 'Jira', 'Confluence'] },
    'delivery-rules': { 'business-analyst': ['Зафиксировать, в какой момент время закрепляется за покупателем', 'Confluence', 'Jira'] },
    'delivery-design': { designer: ['Показать, что увидит покупатель, если интервал занят', 'Figma', 'Confluence'] },
    'delivery-api': { developer: ['Вернуть магазину фактический статус бронирования', 'Spring Boot', 'Swagger'] }
  };
  const fixWork = {
    2: {
      developer: ['Исправить обработку запроса каталога, который приводит к ошибке 500', 'IntelliJ IDEA', 'Spring Boot'],
      'system-analyst': ['Сверить ответ каталога с контрактом API', 'Swagger', 'Confluence']
    },
    3: {
      designer: ['Уточнить макет экрана оплаты', 'Figma', 'Jira'],
      'frontend-developer': ['Обновить компоненты экрана оплаты', 'React', 'Figma']
    },
    4: {
      'business-analyst': ['Записать пример заказа, в котором доставка оплачивается полностью', 'Confluence', 'TestRail'],
      developer: ['Исключить стоимость доставки из расчёта скидки', 'Spring Boot', 'JUnit 5']
    },
    10: {
      'system-analyst': ['Сверить адрес сервиса с описанием API', 'Swagger', 'Confluence'],
      devops: ['Обновить маршрут шлюза и проверить доступность сервиса', 'Kubernetes', 'Grafana']
    }
  };
  const confirmWork = {
    2: ['Повторить запрос каталога и проверить, что вместо ошибки 500 вернулся список товаров', 'Postman', 'Kibana'],
    3: ['Открыть экран оплаты и сравнить его с новым макетом', 'Figma', 'DevTools'],
    4: ['Проверить, что скидка уменьшила цену товаров, а стоимость доставки осталась прежней', 'Postman', 'TestRail'],
    10: ['Повторить оформление заказа и убедиться, что шлюз больше не возвращает ошибку 502', 'Postman', 'Kibana']
  };

  function contribution(stage, slot, role) {
    if (isAutomated(role) && currentAutomation().stage === stage.id) {
      const tools = { business: ['Confluence', 'Jira'], system: ['Swagger', 'Confluence'], 'test-design': ['GitLab CI', 'TestRail'] };
      return [currentAutomation().work, ...tools[stage.id]];
    }
    if (stage.id === 'hotfix') return fixWork[scenarioIndex][slot];
    if (stage.id === 'retesting') return confirmWork[scenarioIndex];
    if (stage.id === 'design' && role !== 'designer') return ['Собрать экран из готовых компонентов и сверить состояния с требованиями', 'Figma', 'Confluence'];
    if (stage.id === 'support' && scenarioIndex === 7) return ['Распределить обращения и договориться с поддержкой о сроках ответа', 'Jira', 'Confluence'];
    if (stage.id === 'integration' && scenarioIndex === 9) {
      if (slot === 'tester') return ['Проверить путь от выбора интервала до подтверждения доставки', 'Postman', 'Swagger'];
      if (role === 'system-analyst') return [slot === 'developer' ? 'Проверить формат ответа службы доставки' : 'Сверить статусы API с состояниями экрана', 'Swagger', 'Confluence'];
    }
    if (stage.id === 'acceptance' && scenarioIndex === 12 && slot === 'business-analyst') {
      return ['Согласовать с заказчиком новые правила возврата и сверить их с результатом', 'Confluence', 'TestRail'];
    }
    if (stage.id === 'release' && slot === 'devops') {
      if (scenarioIndex === 13) return ['Перенести данные в рабочую базу и проверить результат миграции', 'PostgreSQL', 'GitLab CI'];
      if (scenarioIndex === 10 && repeatingRelease()) return ['Применить новый маршрут шлюза и проверить доступность сервиса', 'Kubernetes', 'Grafana'];
    }
    return stageWork[stage.id][slot];
  }

  function stageDuties(stage) {
    // Карту службы доставки показываем для контекста, ею управляет соседняя команда.
    const slots = stage.peer ? Object.keys(stageWork[stage.id]) : stageRoles(stage);
    const { mapping } = matchStageRoles(stage);
    const used = new Set(Object.values(mapping).filter(role => presence[role] === 'active'));
    const entries = slots.map(slot => {
      const available = stage.peer ? [slot] : allowedRoles(stage, slot).filter(role => presence[role] === 'active');
      const assigned = !stage.peer && available.includes(mapping[slot]) && slots.find(key => mapping[key] === mapping[slot]) === slot;
      const example = available.find(role => !used.has(role));
      const role = assigned ? mapping[slot] : example || slot;
      used.add(role);
      const [duty, ...tools] = contribution(stage, slot, role);
      const suffix = stage.peer ? ' · доставка' : !assigned && !example ? ' · нужен специалист' : '';
      const name = assigned || example ? participantName(role) : roleNames.get(role);
      return { role, name: name + suffix, duty, tools };
    });
    return window.QAToDevTeamFlowFrame.dutyList(entries);
  }

  function renderStageArticle(stage) {
    articleContent.scrollTop = 0;
    articleTitle.textContent = stage.title;
    let { detail, hint } = stage;
    if (stage.id === 'idea' && hasPlanning(scenarioIndex)) {
      detail = 'На планировании команда выбирает, что успеет сделать к выпуску, и распределяет работу.';
      hint = scenarioIndex === 6
        ? 'Кто расставит приоритеты, а кто поможет распределить нагрузку на встрече?'
        : 'Кто определит, что важно покупателю, и поможет двум командам составить общий план?';
    }
    if (stage.id === 'release') {
      if (repeatingRelease()) {
        detail = 'После регресса команда выпускает только исправление. Затем на рабочей версии снова проверяют основные функции.';
        hint = {
          2: 'Кто исправлял серверную часть каталога и сверял ответы API?',
          3: 'Кто работал над экраном оплаты и сверял его с макетом?',
          4: 'Кто уточнял правила акции и исправлял расчёт скидки?',
          10: 'Кто сверял адрес сервиса и менял настройки шлюза?'
        }[scenarioIndex] + ' Подумайте, кто организует выпуск и применит изменения.';
      } else if (scenarioIndex === 8) {
        hint = 'После показа ещё нужно обсудить замечания с заказчиком. Кому можно передать организацию выпуска?';
      } else if (scenarioIndex === 13) {
        hint += ' Для переноса данных нужен доступ к рабочей базе.';
      }
    }
    if (stage.id === 'support' && scenarioIndex === 7) hint = 'Кто договорится с поддержкой о сроках и распределит обращения?';
    if (stage.id === 'acceptance' && scenarioIndex === 12) hint = 'Кто покажет, как работает возврат, согласует новые правила с заказчиком и примет работу?';
    if (stage.id === 'hotfix') {
      hint = {
        2: 'Кто выяснит, какой ответ ждёт каталог от API, и исправит обработку запроса на сервере?',
        3: 'Кто уточнит, как должен выглядеть экран оплаты, и обновит его в браузере?',
        4: 'Кто уточнит условия акции и изменит формулу скидки на сервере?',
        10: 'Кто сверит адрес сервиса с документацией и обновит настройки шлюза?'
      }[scenarioIndex] || hint;
    }
    if (stage.id === 'smoke' && smokeNeedsHotfix) hint = 'После повторного выпуска проверьте, можно ли снова пройти основной сценарий.';
    const automation = currentAutomation();
    if (automation?.stage === stage.id) hint = automation.work + ' ' + automation.remaining;
    articleContent.replaceChildren(paragraph(detail));
    if (scenarioIndex === 9) {
      if (stage.peer) articleTitle.textContent = `Доставка · ${stage.title}`;
      const item = stage.handoff || handoffs.find(link => link.local === stage.id);
      const resolved = progress.retro === 'done';
      if (item) {
        hint = resolved ? item.agreement : item.conflict;
      } else if (stage.id === 'retro' && resolved) {
        hint = 'Теперь команды сверяют требования, макет и ответы API до начала разработки.';
      } else if (stage.id === 'integration') {
        hint = 'Кто проверит ответ службы доставки, обработку на сервере и статус на экране? При pending покупатель ждёт, при booked видит подтверждение, при unavailable выбирает другое время.';
      } else if (stage.id === 'acceptance') {
        hint += ' Магазин должен подтверждать доставку только после бронирования.';
      }
    }
    articleContent.append(paragraph(hint, 'team-flow-article__hint'));
    const label = document.createElement('h5');
    label.textContent = stage.peer ? 'Команда доставки' : 'Кто что делает';
    const note = stage.peer ? 'Этих участников назначает служба доставки.'
      : 'Для свободных мест показан пример. Инструменты в вашей команде могут отличаться.';
    articleContent.append(label, stageDuties(stage), paragraph(note));
  }

  function openArticle(type, id) {
    selected = { type, id };
    article.hidden = false;
    if (type === 'role') renderRoleArticle(id);
    else renderStageArticle(stageById.get(id));
    scheduleSave();
  }
  function refreshArticle() {
    if (selected) openArticle(selected.type, selected.id);
  }

  function portrait(role) {
    const image = document.createElement('img');
    image.draggable = false;
    image.src = 'img/cover/Team_QAtoDev.jpg';
    image.alt = '';
    image.dataset.role = role;
    return image;
  }
  function portraitFrame(role) {
    const frame = document.createElement('span');
    frame.className = 'team-flow-photo';
    frame.append(portrait(role));
    return frame;
  }
  function presenceBadge(state) {
    const badge = document.createElement('span');
    badge.className = `team-flow-presence-badge is-${state}`;
    badge.setAttribute('aria-hidden', 'true');
    badge.innerHTML = state === 'sick'
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h16v12H4zM9 8V5h6v3M12 11v6M9 14h6"></path></svg>'
      : state === 'new'
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"></path></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 4H5v16h5M13 8l4 4-4 4M9 12h8"></path></svg>';
    return badge;
  }
  const iconPaths = {
    plus: 'M4 12H20M12 4V20',
    minus: 'M4 12H20',
    close: 'M5 5L19 19M19 5L5 19',
    check: 'M4 12L9.5 18L20 6',
    replace: 'M4 8H20M16 4L20 8L16 12M20 16H4M8 12L4 16L8 20'
  };
  function flowIcon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('team-flow-icon');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', iconPaths[name]);
    svg.append(path);
    return svg;
  }
  frame.querySelectorAll('[data-flow-icon]').forEach(control => control.append(flowIcon(control.dataset.flowIcon)));

  function chooseSlot(stage, slot) {
    if (running) return;
    pendingSlot = { stageId: stage.id, slot, candidate: null };
    openPicker();
  }
  function renderStageSlots(stage) {
    const container = stageSlots.get(stage.id);
    container.replaceChildren();
    if (stage.id === 'release' || stage.id === 'demo') container.dataset.seats = stageRoles(stage).length;
    for (const key of stageRoles(stage)) {
      const slot = document.createElement('div');
      slot.className = 'team-flow-slot';
      const role = assignedRole(stage, key);
      const state = role ? presence[role] : null;
      const possibleReplacement = [...rolePanels.keys()].some(candidate => presence[candidate] === 'active' && allowedRoles(stage, key).includes(candidate));
      if (role && state !== 'left') {
        const avatar = document.createElement('button');
        avatar.type = 'button';
        avatar.className = `team-flow-avatar${state === 'sick' ? ' is-sick' : ''}`;
        avatar.classList.toggle('is-automated', isAutomated(role));
        avatar.setAttribute('aria-label', `${participantName(role)} — открыть описание и выбрать замену`);
        avatar.append(portraitFrame(role));
        if (role === hiredRole) {
          avatar.classList.add('is-new-hire');
          avatar.setAttribute('aria-label', `${roleNames.get(role)} — ${roleForm(role, 'новый сотрудник', 'новая сотрудница')}, открыть карточку`);
        }
        avatar.setAttribute('aria-haspopup', 'dialog');
        avatar.disabled = running;
        avatar.addEventListener('click', () => chooseSlot(stage, key));
        slot.append(avatar);
        if (state === 'sick') slot.append(presenceBadge('sick'));
      }
      if (!role || state === 'left' || state === 'sick') {
        if (!role || possibleReplacement) {
          const choose = document.createElement('button');
          choose.type = 'button';
          choose.className = `team-flow-slot__choose${state === 'sick' ? ' is-small' : ''}`;
          choose.append(flowIcon(role ? 'replace' : 'plus'));
          choose.setAttribute('aria-label', `Выбрать участника для этапа «${stage.title}»`);
          choose.addEventListener('click', () => chooseSlot(stage, key));
          slot.append(choose);
        } else if (state === 'left') {
          const vacant = document.createElement('span');
          vacant.className = 'team-flow-slot__vacant';
          vacant.setAttribute('aria-label', 'Место свободно, доступной замены нет');
          vacant.append(flowIcon('minus'));
          slot.append(vacant);
        }
      } else {
        const change = document.createElement('button');
        change.type = 'button';
        change.className = 'team-flow-slot__choose is-small';
        change.append(flowIcon('replace'));
        change.setAttribute('aria-label', `Заменить участника на этапе «${stage.title}»`);
        change.addEventListener('click', () => chooseSlot(stage, key));
        slot.append(change);
      }
      const trigger = slot.querySelector('.team-flow-slot__choose');
      if (trigger) {
        trigger.disabled = running;
        trigger.setAttribute('aria-haspopup', 'dialog');
      }
      container.append(slot);
    }
  }
  function renderRoster() {
    stages.forEach(stage => {
      stageButtons.get(stage.id).querySelector('strong').textContent = stage.title;
      renderStageSlots(stage);
      stageButtons.get(stage.id).classList.toggle('is-branch-inactive', !visibleStage(stage));
      stageSlots.get(stage.id).classList.toggle('is-branch-inactive', !visibleStage(stage));
      stageButtons.get(stage.id).hidden = !visibleStage(stage);
      stageSlots.get(stage.id).hidden = !visibleStage(stage);
    });
    const visiblePaths = new Set(activeEdges().map(([from, to]) => `${from}:${to}`));
    edgePaths.forEach((path, key) => path.classList.toggle('is-branch-hidden', !visiblePaths.has(key)));
    teamButton.disabled = running;
    refreshArticle();
    updateControls();
  }
  function renderProgress() {
    const resolved = progress.retro === 'done';
    for (const { marker, line, title } of conflictLinks) {
      marker.hidden = scenarioIndex !== 9;
      line.classList.toggle('is-branch-hidden', scenarioIndex !== 9);
      line.classList.toggle('is-resolved', resolved);
      marker.classList.toggle('is-resolved', resolved);
      const icon = resolved ? 'check' : 'close';
      if (marker.dataset.flowIcon !== icon) {
        marker.dataset.flowIcon = icon;
        marker.replaceChildren(flowIcon(icon));
      }
      marker.title = `${title} · ${resolved ? 'Согласовано' : 'Открыть конфликт'}`;
      marker.setAttribute('aria-label', marker.title);
    }
    if (scenarioIndex === 9 && selected?.type === 'stage' && stageById.get(selected.id)?.joint) refreshArticle();
    stages.forEach(stage => {
      const button = stageButtons.get(stage.id);
      ['processing', 'done', 'blocked'].forEach(value => button.classList.toggle(`is-${value}`, progress[stage.id] === value));
      if (stage.kind === 'work' && !stage.optional) {
        button.querySelector('small').textContent = stage.peer ? 'Доставка' : stage.id === 'retro' ? 'Обе команды'
          : scenarioIndex === 9 && stage.x < 1180 ? 'Магазин' : 'Этап';
      }
      const needsHotfix = stage.id === 'smoke' && progress.smoke === 'done' && smokeNeedsHotfix;
      button.classList.toggle('is-review', needsHotfix);
      if (stage.kind === 'test') button.querySelector('small').textContent = {
        idle: stage.id === 'regression' ? 'Проверка других функций' : stage.id === 'retesting' ? 'На тестовом стенде' : stage.optional ? 'Если найден баг' : 'Тестирование',
        processing: 'Проверка', done: 'Пройдено', blocked: 'Остановлено'
      }[progress[stage.id]];
      if (stage.id === 'release' && repeatingRelease()) {
        button.querySelector('small').textContent = 'После Hotfix';
      }
      if (progress[stage.id] === 'idle' && currentAutomation() && stageRoles(stage).some(slot => isAutomated(assignedRole(stage, slot)))) button.querySelector('small').textContent = 'Участвует ИИ';
      if (needsHotfix) button.querySelector('small').textContent = 'Не пройдено';
    });
    updateControls();
  }
  function syncEdgeProgress() {
    edgePaths.forEach((path, key) => {
      const [from, to] = key.split(':');
      path.classList.remove('is-flowing', 'is-done', 'is-blocked', 'is-review');
      if (key === 'smoke:hotfix') path.setAttribute('marker-end', `url(#team-flow-${hotfixTriggered ? 'review' : 'feedback'}-arrow)`);
      if (key === 'smoke:hotfix' && hotfixTriggered && branchEnabled()) {
        path.classList.add('is-review');
        return;
      }
      if (!activeEdges().some(edge => edge[0] === from && edge[1] === to) || progress[from] !== 'done') return;
      if (progress[to] === 'done') path.classList.add('is-done');
      else if (progress[to] === 'blocked') path.classList.add('is-blocked');
    });
  }
  function qualityBand(score) {
    if (score === 100) return 'green';
    if (score >= 90) return 'yellow';
    if (score >= 80) return 'orange';
    return 'red';
  }
  function renderTaskButtons() {
    for (const group of [taskBar, completionTasks]) {
      for (const button of group.children) {
        const task = Number(button.dataset.task);
        const done = completedTasks.has(task);
        const score = bestScores[task];
        button.classList.toggle('is-completed', done);
        if (score != null) button.dataset.quality = qualityBand(score);
        else delete button.dataset.quality;
        if (task === scenarioIndex) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
        const result = score != null ? `Лучшее качество релиза — ${score}%`
          : done ? 'Выполнено до введения оценок' : 'Не выполнено';
        button.title = `Задание ${task} · ${result}`;
        button.setAttribute('aria-label', button.title);
      }
    }
  }
  function renderScenario() {
    renderTaskButtons();
    scenarioLine.replaceChildren(`${scenarioIndex}/${scenarioCount} · `);
    const topic = scenarioTopics[scenarioIndex];
    if (topic) {
      const chip = document.createElement('span');
      chip.className = 'team-topic-chip';
      chip.dataset.topic = topic.topic;
      chip.textContent = topic.label;
      scenarioLine.append(chip, ' ');
    }
    const blankCopy = {
      5: 'Дизайнер на больничном. Распределите работу без неё и проведите релиз.',
      6: 'Соберите команду. Не назначайте одного человека на два одновременных этапа.'
    };
    scenarioLine.append((skippedAhead(scenarioIndex) && blankCopy[scenarioIndex]) || scenarioCopy[scenarioIndex]);
  }
  function updateControls() {
    payButton.hidden = !isSalaryRound() && scenarioIndex !== 13;
    payButton.textContent = scenarioIndex === 13 ? 'ИИ и бюджет' : 'Зарплаты';
    infoButton.disabled = running || scenarioComplete;
    payButton.disabled = running || scenarioComplete;
    runButton.disabled = running || scenarioComplete;
    runButton.textContent = branchEnabled() && waveIndex === hotfixWaveIndex ? '▶ Начать исправление'
      : waveIndex > 0 && waveIndex < waves.length ? '▶ Продолжить релиз' : '▶ Запустить релиз';
    resetButton.disabled = !running && waveIndex === (startsAfterSmoke() ? hotfixWaveIndex : 0) && !scenarioComplete && !observedOverloadFailure && !hiredRole && !validPayPlan(payDecisions)
      && JSON.stringify({ assignments, presence }) === JSON.stringify({ assignments: scenarioStart?.assignments, presence: scenarioStart?.presence });
  }
  // Use the strongest risk in the final team. Slot order and failed attempts do not affect the score.
  function releaseQuality(index = scenarioIndex, team = assignments) {
    const hotfix = fixes[index];
    const has = (id, role) => Object.values(id === 'release' && hotfix ? team.repeatRelease || {} : team[id] || {}).includes(role);
    const automation = index === 13 ? currentAutomation() : null;
    if (automation?.role === 'business-analyst') {
      return [75, 'ИИ может неверно понять заказчика. Тогда команда реализует и проверит не то, что он просил.'];
    }
    if (automation?.role === 'system-analyst') {
      return [85, 'ИИ описал API по примерам. Если в них не было редкой ошибки, команда могла её не учесть.'];
    }
    if (hotfix && has('retesting', hotfix[1])) {
      return [85, 'Один человек исправлял и проверял ошибку. Так легче дважды пропустить одну и ту же проблему.'];
    }
    if (index === 9 && !has('integration', 'frontend-developer')) {
      return [90, 'Команда проверяла доставку без фронтенд-разработчика. На экране мог остаться неверный статус заказа.'];
    }
    if (!hotfix && index !== 9 &&
        ['developer', 'frontend-developer'].some(role => has('integration', role) && has('development', role))) {
      return [90, 'Разработчик проверял собственный код. Так легче пропустить ошибку в обмене данными.'];
    }
    if (!hotfix && has('business', 'business-analyst') && has('test-design', 'business-analyst')) {
      return [90, 'Бизнес-аналитик подготовила и требования, и проверки. Она могла пропустить одно и то же условие дважды.'];
    }
    if (!hotfix && has('design', 'business-analyst') && has('acceptance', 'business-analyst')) {
      return [92, 'Бизнес-аналитик сама проверила экран, который описала. Она могла не заметить пропущенный сценарий.'];
    }
    if (has('release', 'devops') && has('smoke', 'devops')) {
      return [92, 'Один человек выпустил и проверил версию. Так проще пропустить ошибку в настройках.'];
    }
    if (salaryRounds[index] && has('release', 'project-manager') && has('support', 'project-manager')) {
      return [95, 'Менеджер проекта отвечала и за выпуск, и за передачу в поддержку. Она могла забыть упомянуть важную деталь.'];
    }
    if (automation?.role === 'scrum-master') {
      return [100, 'ИИ подготовил протоколы встреч. Требования, разработка и проверки остались у людей.'];
    }
    return [100, hotfix
      ? 'Тестировщик проверил исправление, остальные функции и новую версию после выпуска.'
      : 'Все проверки прошли. Команда распределила задачи без лишнего риска.'];
  }
  function showQuality() {
    const [score, reason] = releaseQuality();
    qualityPanel.hidden = false;
    qualityPanel.dataset.quality = qualityBand(score);
    bestScores[scenarioIndex] = Math.max(bestScores[scenarioIndex] ?? 0, score);
    qualityPanel.querySelector('#team-flow-quality-score').textContent = score + '%';
    qualityPanel.querySelector('.team-flow-quality__track span').style.width = score + '%';
    qualityPanel.querySelector('#team-flow-quality-reason').textContent = reason;
  }
  function showCompletion(focus = false) {
    completionTitle.textContent = `Задание ${scenarioIndex} выполнено`;
    const next = nextTask();
    const courseCompleted = completedTasks.size === scenarioCount;
    showQuality();
    renderTaskButtons();
    const automation = currentAutomation();
    const outcome = automation ? ` После оплаты ИИ и повышения осталось ${money(savings(automation))} в месяц.` : '';
    completionText.textContent = completionCopy[scenarioIndex] + outcome + (courseCompleted ? ' Все задания выполнены!' : '');
    completionNext.textContent = 'Следующее задание';
    completionRetry.hidden = false;
    completionNext.hidden = !next;
    completionTasks.hidden = false;
    completion.hidden = false;
    placeFullscreenButton();
    frame.classList.add('is-overlay-open');
    frame.querySelector('.team-flow-header').inert = true;
    workspace.inert = true;
    completion.querySelector('.team-flow-complete__card').scrollTop = 0;
    if (focus) (next ? completionNext : completionRetry).focus({ preventScroll: true });
  }
  function showIntro() {
    qualityPanel.hidden = true;
    completionTitle.textContent = 'Начните с первого задания';
    completionText.textContent = 'Нажмите «+» над этапом и выберите участника. Когда заполните карту, запустите релиз.';
    completionNext.textContent = 'Перейти к заданию 1';
    completionRetry.hidden = true;
    completionNext.hidden = false;
    completionTasks.hidden = true;
    completion.hidden = false;
    placeFullscreenButton();
    frame.classList.add('is-overlay-open');
    frame.querySelector('.team-flow-header').inert = true;
    workspace.inert = true;
  }
  function hideCompletion() {
    completion.hidden = true;
    placeFullscreenButton();
    frame.classList.remove('is-overlay-open');
    frame.querySelector('.team-flow-header').inert = false;
    workspace.inert = false;
    viewport.focus({ preventScroll: true });
  }
  function resetProgress() {
    stages.forEach(stage => { progress[stage.id] = 'idle'; });
    smokeNeedsHotfix = false;
    hotfixTriggered = false;
    edgePaths.forEach(path => path.classList.remove('is-flowing', 'is-done', 'is-blocked', 'is-review'));
    edgePaths.get('smoke:hotfix')?.setAttribute('marker-end', 'url(#team-flow-feedback-arrow)');
    waveIndex = 0;
    renderProgress();
  }
  function beginHotfix() {
    smokeNeedsHotfix = true;
    hotfixTriggered = true;
    assignments.repeatRelease ??= carryRelease(assignments.release, scenarioIndex);
    progress.release = 'idle';
  }
  function startAfterFailedSmoke() {
    if (!startsAfterSmoke()) return;
    for (let i = 0; i < hotfixWaveIndex; i += 1) waves[i].forEach(id => { progress[id] = 'done'; });
    waveIndex = hotfixWaveIndex;
    beginHotfix();
    renderProgress();
    syncEdgeProgress();
  }
  function invalidateFrom(stageId) {
    const affected = waves.findIndex(wave => wave.includes(stageId));
    if (affected < 0 || affected > waveIndex) return;
    if (affected <= hotfixWaveIndex - 1) {
      smokeNeedsHotfix = false;
      hotfixTriggered = false;
    }
    waveIndex = affected;
    for (let i = affected; i < waves.length; i += 1) waves[i].forEach(id => { progress[id] = 'idle'; });
    edgePaths.forEach(path => path.classList.remove('is-flowing', 'is-done', 'is-blocked', 'is-review'));
    renderProgress();
    syncEdgeProgress();
  }
  function rosterChanged(message, stageId = null) {
    if (running) { runToken += 1; running = false; resetProgress(); startAfterFailedSmoke(); }
    if (scenarioComplete) scenarioComplete = false;
    if (repeatingRelease() && (stageId === 'release' || stageId === 'smoke')) {
      // Editing the second pass must not replay the original release or the failed Smoke.
      const affected = stageId === 'release' ? repeatReleaseIndex : repeatSmokeIndex;
      if (waveIndex >= affected) {
        waveIndex = affected;
        smokeNeedsHotfix = true;
        for (let i = affected; i < waves.length; i += 1) waves[i].forEach(id => { progress[id] = 'idle'; });
        renderProgress();
        syncEdgeProgress();
      }
    } else if (stageId) {
      invalidateFrom(stageId);
    } else {
      resetProgress();
      startAfterFailedSmoke();
    }
    renderRoster();
    renderProgress();
    setStatus(message + '.');
    scheduleSave();
  }
  function showJointMap(smooth = true) {
    const scale = Math.max(.36, Math.min(.86, viewport.clientWidth / 1370, viewport.clientHeight / 800));
    motion.focus(665, 136, smooth, scale);
  }
  function enterScenario(next) {
    if (next === scenarioIndex && !scenarioComplete) return;
    if (!scenarioComplete && (hiredRole || validPayPlan(payDecisions) || JSON.stringify(assignments) !== JSON.stringify(scenarioStart.assignments))) {
      drafts.set(scenarioIndex, { ...currentSnapshot(), hiredRole, payDecisions, skipped: skippedAhead(scenarioIndex) });
    }
    runToken += 1;
    running = false;
    pendingSlot = null;
    hiredRole = null;
    selected = null;
    article.hidden = true;
    hideCompletion();
    scenarioIndex = next;
    waves = scenarioWaves(next);
    scenarioComplete = false;
    observedOverloadFailure = false;
    scenarioStart = initialTeam(next);
    restoreSnapshot(scenarioStart);
    const draft = drafts.get(next);
    restorePayPlan(draft?.payDecisions);
    if (draft) {
      // Keep the learner's choices when earlier tasks unlock additional presets.
      for (const stage of stages) {
        if (startsAfterSmoke() && draft.skipped && !stage.optional && !['release', 'smoke', 'support'].includes(stage.id)) continue;
        Object.assign(assignments[stage.id], draft.assignments[stage.id]);
      }
      if (draft.assignments.repeatRelease) {
        assignments.repeatRelease = { ...draft.assignments.repeatRelease };
        // A skipped task may now have a completed predecessor. Only update the inherited QA seat.
        const previous = previousHotfix(next);
        if (draft.skipped && previous && assignments.repeatRelease[fixes[next][1]] === 'tester') {
          assignments.repeatRelease[fixes[next][1]] = previous.specialist;
        }
      }
      if (next === 7) {
        Object.assign(presence, draft.presence);
        hiredRole = draft.hiredRole;
      }
      drafts.delete(next);
    }
    resetProgress();
    startAfterFailedSmoke();
    renderScenario();
    renderRoster();
    renderProgress();
    setStatus(taskHelp());
    syncViewportSize();
    const focus = stageById.get(skippedAhead(next) ? 'idea' : startsAfterSmoke() ? 'smoke' : next === 8 ? 'acceptance' : hasPlanning(next) ? 'idea' : 'business');
    if (next === 9) showJointMap();
    else if (next === 8 && !skippedAhead(next)) {
      const scale = Math.min(.86, viewport.clientWidth / 620, viewport.clientHeight / 660);
      motion.focus(1840, 382, true, scale);
    } else motion.focus(focus.x, focus.y, true);
    saveState();
  }
  function scenarioFinished() {
    scenarioComplete = true;
    completedTasks.add(scenarioIndex);
    if (repeatingRelease()) {
      const { mapping } = matchStageRoles(stageById.get('release'));
      hotfixTeams[scenarioIndex] = {
        specialist: mapping[hotfixSpecialist()], coordinator: mapping['release-manager'],
        retesting: assignments.retesting.tester
      };
    }
    if (scenarioIndex === 1) firstTeam = copy(assignments);
    if (scenarioIndex === 7) seventhRelease = { ...assignments.release };
    if (scenarioIndex === 12) lastReleaseTeam = copy(assignments);
    if (scenarioIndex === 11) previousQuarterTeam = copy(assignments);
    setStatus(`Задание ${scenarioIndex} выполнено.`, 'success');
    showCompletion(true);
    updateControls();
    saveState();
  }

  function makePath(from, to) {
    const start = stageById.get(from);
    const end = stageById.get(to);
    if (to === 'demo') return 'M 1638 578 C 1536 540, 1520 290, 1606 290';
    if (from === 'demo') return 'M 1802 290 C 1900 290, 1975 300, 1975 375';
    if (from === 'delivery-api') return 'M 1007 -190 C 1340 -190, 1410 180, 1272 180';
    if (from === 'retro') return 'M 1180 219 L 1180 465';
    if (from === 'smoke' && to === 'hotfix') return 'M 2240 571 C 2240 210, 2185 75, 2077 60';
    if (from === 'hotfix' && to === 'retesting') return 'M 1883 60 C 1780 60, 1710 63, 1710 129';
    if (from === 'retesting' && to === 'regression') return 'M 1802 275 C 1828 275, 1848 275, 1873 275';
    if (from === 'regression' && to === 'release') return 'M 1975 314 V 375';
    if (start.x === end.x) {
      const side = start.x + 92;
      return `M ${side} ${start.y} C ${side + 64} ${start.y + 48}, ${side + 64} ${end.y - 48}, ${side} ${end.y}`;
    }
    const sx = start.x + 92;
    const ex = end.x - 92;
    const bend = Math.max(16, Math.min(70, (ex - sx) * .32));
    return `M ${sx} ${start.y} C ${sx + bend} ${start.y}, ${ex - bend} ${end.y}, ${ex} ${end.y}`;
  }

  const conflictLinks = handoffs.map(({ local, peer, title, x }) => {
    const top = stageById.get(peer).y + 39;
    const bottom = stageById.get(local).y - 138;
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    line.setAttribute('d', `M ${x} ${top} V ${bottom}`);
    line.classList.add('team-flow-conflict-line');
    lines.append(line);
    const marker = document.createElement('button');
    marker.type = 'button';
    marker.className = 'team-flow-conflict';
    marker.style.left = `${x}px`;
    marker.style.top = `${(top + bottom) / 2}px`;
    marker.addEventListener('click', () => openArticle('stage', peer));
    nodesRoot.append(marker);
    return { marker, line, title };
  });
  edges.forEach(([from, to]) => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', makePath(from, to));
    if (from === 'demo' || to === 'demo') path.setAttribute('marker-end', 'url(#team-flow-feedback-arrow)');
    if (['hotfix', 'retesting', 'regression'].includes(from) || ['hotfix', 'retesting', 'regression'].includes(to)) {
      path.classList.add('is-hotfix');
      path.setAttribute('marker-end', 'url(#team-flow-feedback-arrow)');
    }
    lines.append(path);
    edgePaths.set(`${from}:${to}`, path);
  });
  stages.forEach(stage => {
    const node = document.createElement('button');
    node.type = 'button';
    node.className = 'team-flow-node';
    node.dataset.stage = stage.id;
    node.dataset.kind = stage.kind;
    if (stage.joint) node.dataset.team = stage.peer ? 'delivery' : 'joint';
    if (stage.optional) node.dataset.optional = 'true';
    node.style.left = `${stage.x}px`;
    node.style.top = `${stage.y}px`;
    const eyebrow = document.createElement('small');
    eyebrow.textContent = stage.id === 'regression' ? 'Проверка других функций'
      : stage.id === 'retesting' ? 'На тестовом стенде'
        : stage.id === 'hotfix' ? 'Подготовка исправления'
        : stage.optional ? 'Если найден баг' : stage.kind === 'test' ? 'Тестирование' : 'Этап';
    const name = document.createElement('strong');
    name.textContent = stage.title;
    node.append(eyebrow, name);
    node.addEventListener('click', () => openArticle('stage', stage.id));
    nodesRoot.append(node);
    stageButtons.set(stage.id, node);

    const avatars = document.createElement('div');
    avatars.className = 'team-flow-avatars';
    avatars.style.left = `${stage.x}px`;
    const twoRows = stage.id === 'release' || stage.id === 'demo';
    avatars.classList.toggle('is-two-row', twoRows);
    avatars.style.top = `${stage.y - (twoRows ? 217 : 130)}px`;
    nodesRoot.append(avatars);
    stageSlots.set(stage.id, avatars);
  });
  function closePicker() {
    pendingSlot = null;
    picker.close();
  }
  function hireMember(role) {
    if (scenarioIndex !== 7 || presence[role] !== 'left' || running || scenarioComplete) return;
    const previous = hiredRole;
    if (previous) {
      presence[previous] = 'left';
      for (const stage of stages) {
        const people = assignments[stage.id];
        for (const key of Object.keys(people)) {
          if (people[key] === previous) delete people[key];
        }
      }
    }
    hiredRole = role;
    presence[role] = 'active';
    const scrollTop = roster.scrollTop;
    rosterChanged(previous ? `${roleNames.get(role)} ${roleForm(role, 'нанят', 'нанята')}. Места прежнего сотрудника на карте свободны` : `${roleNames.get(role)} ${roleForm(role, 'принят', 'принята')} в команду`);
    renderPicker();
    selectMember(role);
    fitPickerTitle();
    roster.scrollTop = scrollTop;
    roster.querySelector('.is-new-hire').focus();
    saveState();
  }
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
    'scrum-master': 'Ведёт планирование и ретроспективы. Помогает команде выявлять препятствия и распределять нагрузку.'
  };
  function selectMember(role) {
    for (const button of roster.querySelectorAll('.team-flow-roster__person')) {
      button.setAttribute('aria-pressed', String(button.dataset.role === role));
    }
    const automation = isAutomated(role) && currentAutomation();
    const available = role && presence[role] === 'active';
    const status = !role || available ? '' : presence[role] === 'sick' ? 'На больничном' : 'Вне команды';
    if (role) {
      renderRoleArticle(role, memberTitle, memberContent);
      const brief = automation ? automation.work + ' ' + automation.remaining : roleBriefs[role];
      memberBrief.textContent = status ? status + '. ' + brief : brief;
    } else {
      memberTitle.textContent = 'Кого назначить?';
      memberBrief.textContent = 'Нажмите на портрет, чтобы узнать об обязанностях участника.';
      memberContent.replaceChildren(paragraph(memberBrief.textContent));
    }
    memberDetails.hidden = false;
    picker.classList.add('has-details');
    if (!pendingSlot) return;
    const current = assignedRole(stageById.get(pendingSlot.stageId), pendingSlot.slot);
    const canHire = scenarioIndex === 7 && presence[role] === 'left';
    pendingSlot.candidate = available || canHire ? role : null;
    confirmMember.disabled = !canHire && (!available || current === role);
    confirmMember.textContent = canHire ? 'Нанять' : current ? 'Заменить' : 'Назначить';
    choiceStatus.textContent = status || (current && current === role ? 'Уже на этом этапе' :
      role ? participantName(role) : 'Выберите участника');
  }
  confirmMember.addEventListener('click', () => {
    const target = pendingSlot;
    const role = target?.candidate;
    if (!role || running) return;
    if (scenarioIndex === 7 && presence[role] === 'left') return hireMember(role);
    if (presence[role] !== 'active') return;
    const stage = stageById.get(target.stageId);
    if (assignedRole(stage, target.slot) === role) return;
    closePicker();
    stageTeam(stage)[target.slot] = role;
    rosterChanged(`${participantName(role)} ${isAutomated(role) ? 'назначен' : roleForm(role, 'назначен', 'назначена')} на этап «${stage.title}»`, stage.id);
    const index = stageRoles(stage).indexOf(target.slot);
    stageSlots.get(stage.id).children[index].querySelector('.team-flow-slot__choose')?.focus({ preventScroll: true });
  });
  function fitPickerTitle() {
    const line = pickerTitle.querySelector('.team-flow-picker__line');
    if (!line || !picker.open || !pickerTitle.clientWidth) return;
    line.style.removeProperty('font-size');
    const scale = pickerTitle.clientWidth / line.getBoundingClientRect().width;
    if (scale < 1) line.style.fontSize = `${scale * .99}em`;
  }
  new ResizeObserver(fitPickerTitle).observe(pickerTitle);
  document.fonts.ready.then(fitPickerTitle);

  function renderPicker() {
    picker.classList.toggle('has-hiring', scenarioIndex === 7);
    const stage = pendingSlot && stageById.get(pendingSlot.stageId);
    const currentRole = stage && assignedRole(stage, pendingSlot.slot);
    pickerActions.hidden = !stage;
    memberDetails.hidden = !stage;
    picker.classList.toggle('has-details', Boolean(stage));
    pickerTitle.textContent = 'IT Команда';
    if (stage) {
      const line = document.createElement('span');
      line.className = 'team-flow-picker__line';
      const prompt = document.createElement('span');
      const qualifier = document.createElement('span');
      qualifier.className = 'team-flow-picker__qualifier';
      const replacing = Boolean(currentRole);
      qualifier.textContent = replacing ? 'на этапе' : 'на этап';
      prompt.append(replacing ? 'Заменить участника ' : 'Выберите участника ', qualifier);
      line.append(prompt);
      const chip = document.createElement('span');
      chip.className = 'team-flow-picker__stage';
      chip.textContent = stage.title;
      line.append(chip);
      pickerTitle.replaceChildren(line);
    }
    roster.replaceChildren();
    for (const role of gameRoleIds) {
      const state = presence[role];
      const card = document.createElement('div');
      card.className = 'team-flow-roster__card';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'team-flow-roster__person';
      button.dataset.role = role;
      if (isAutomated(role)) {
        button.classList.add('is-automated');
        button.setAttribute('aria-label', participantName(role));
      }
      const photo = portraitFrame(role);
      const label = document.createElement('span');
      label.textContent = roleNames.get(role);
      const portraitBox = document.createElement('span');
      portraitBox.className = 'team-flow-roster__portrait';
      const tick = document.createElement('span');
      tick.className = 'team-flow-roster__tick';
      tick.append(flowIcon('check'));
      portraitBox.append(photo, tick);
      button.append(portraitBox, label);
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-controls', memberDetails.id);
      if (role === hiredRole) {
        button.classList.add('is-new-hire');
        button.setAttribute('aria-label', `${roleNames.get(role)} — ${roleForm(role, 'новый сотрудник', 'новая сотрудница')}`);
      }
      if (state !== 'active') button.classList.add('is-absent');
      if (state === 'sick') {
        portraitBox.classList.add('is-sick');
        portraitBox.append(presenceBadge('sick'));
        const caption = document.createElement('small');
        caption.textContent = 'На больничном';
        button.append(caption);
      }
      button.addEventListener('click', () => selectMember(role));
      card.append(button);
      if (scenarioIndex === 7 && state === 'left') {
        const hire = document.createElement('button');
        hire.type = 'button';
        hire.className = 'team-flow-roster__hire';
        const action = document.createElement('span');
        action.textContent = 'Нанять';
        hire.classList.toggle('is-replacement', Boolean(hiredRole));
        hire.append(flowIcon(hiredRole ? 'replace' : 'plus'), action);
        hire.setAttribute('aria-label', hiredRole
          ? `Нанять «${roleNames.get(role)}» вместо «${roleNames.get(hiredRole)}»`
          : `Нанять сотрудника «${roleNames.get(role)}»`);
        hire.title = hire.getAttribute('aria-label');
        hire.addEventListener('click', () => hireMember(role));
        card.append(hire);
      }
      roster.append(card);
    }
    if (stage) selectMember(currentRole);
    roster.scrollTop = 0;
  }
  function openPicker() {
    selected = null;
    article.hidden = true;
    renderPicker();
    picker.showModal();
    fitPickerTitle();
    const current = roster.querySelector('[aria-pressed="true"]');
    (current || roster.querySelector('button:enabled'))?.focus({ preventScroll: true });
    scheduleSave();
  }
  teamButton.addEventListener('click', openPicker);
  document.getElementById('team-flow-picker-close').addEventListener('click', closePicker);
  picker.addEventListener('cancel', event => {
    event.preventDefault();
    closePicker();
  });
  picker.addEventListener('click', event => {
    if (event.target !== picker) return;
    const rect = picker.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closePicker();
  });

  const payTitle = document.getElementById('team-flow-pay-title');
  const payIntro = payDialog.querySelector('.team-flow-pay__intro');
  const salaryIntro = payIntro.textContent;
  function decisionCard(role, checked, updateSelection) {
    const card = document.createElement('label');
    card.className = 'team-flow-pay__card';
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'team-flow-raise';
    radio.value = role;
    radio.checked = checked;
    radio.addEventListener('change', updateSelection);
    const header = document.createElement('span');
    header.className = 'team-flow-pay__person';
    const name = document.createElement('strong');
    name.textContent = roleNames.get(role);
    header.append(radio, portraitFrame(role), name);
    card.append(header);
    return { card, header };
  }
  const split = payDialog.querySelector('.team-flow-split');
  split.querySelector('.team-flow-split__parts > div').prepend(portraitFrame('devops'));
  const splitAmounts = split.querySelectorAll('strong');
  const splitBars = split.querySelectorAll('.team-flow-split__bar span');
  const salaryScale = Math.max(...automationOptions.map(option => option.salary));
  function renderSalarySplit(item) {
    const amounts = [retentionCost, item?.cost, item ? savings(item) : null];
    amounts.forEach((value, index) => {
      splitAmounts[index].textContent = value == null ? '—' : money(value);
      splitBars[index].style.width = (100 * (value ?? 0) / salaryScale) + '%';
    });
    split.querySelector('.team-flow-split__total').textContent = item
      ? `Оклад за месяц · ${roleNames.get(item.role)} · ${money(item.salary)}`
      : 'Выберите сотрудника, чтобы увидеть распределение его оклада';
  }
  function showAutomationOptions(selectedRole) {
    payTitle.textContent = 'Кого уволить?';
    payIntro.textContent = 'DevOps-инженеру нужна прибавка. Выберите, кого уволить. Из его зарплаты оплатим прибавку и работу ИИ.';
    split.hidden = false;
    payList.setAttribute('aria-label', 'Кого уволить');
    payList.replaceChildren();
    applyPay.textContent = 'Заменить на ИИ';
    const updateSelection = () => {
      const current = payList.querySelector('input:checked');
      const item = automationFor({ role: current?.value });
      applyPay.disabled = !item || savings(item) < 0;
      renderSalarySplit(item);
      payBudget.textContent = item ? `${roleNames.get(item.role)} покинет команду` : 'Выберите одну карточку';
      applyPay.onclick = () => applyAutomation(item);
    };
    for (const item of automationOptions) {
      const { card } = decisionCard(item.role, selectedRole === item.role, updateSelection);
      const work = document.createElement('span');
      work.textContent = item.work;
      card.append(work, item.remaining);
      payList.append(card);
    }
    updateSelection();
    payList.scrollTop = 0;
  }
  function applyAutomation(item) {
    const plan = { role: item?.role };
    if (!validPayPlan(plan)) return;
    payDialog.close();
    if (plan.role === payDecisions.role) return;
    restorePayPlan(plan);
    selected = null;
    article.hidden = true;
    rosterChanged(`${roleNames.get(item.role)} — теперь эту роль выполняет ИИ. Проверьте назначения на карте`);
    saveState();
  }
  function openPayDialog() {
    if (running || scenarioComplete) return;
    if (scenarioIndex === 13) {
      showAutomationOptions(payDecisions.role);
      payDialog.showModal();
      return;
    }
    if (!isSalaryRound()) return;
    split.hidden = true;
    payTitle.textContent = 'Пересмотр зарплат';
    payIntro.textContent = salaryIntro;
    payList.setAttribute('aria-label', 'Кому повысить зарплату');
    applyPay.textContent = 'Повысить зарплату';
    const payRequests = salaryRounds[scenarioIndex];
    const updateSelection = () => {
      const current = payList.querySelector('input:checked');
      payBudget.textContent = current ? roleNames.get(current.value) : `Бюджет — ${money(raiseAmount)}`;
      applyPay.disabled = !current;
    };
    payList.replaceChildren();
    for (const { role, salary, offer, message } of payRequests) {
      const { card, header } = decisionCard(role, payDecisions[role] === 'raise', updateSelection);
      const tag = document.createElement('span');
      tag.className = 'team-topic-chip';
      tag.dataset.topic = offer ? 'business' : 'process';
      tag.textContent = offer ? 'Есть оффер' : 'Запрос';
      header.append(tag);
      const amount = document.createElement('span');
      amount.className = 'team-flow-pay__amount';
      amount.textContent = `${money(salary)} → ${money(salary + raiseAmount)}`;
      const request = document.createElement('span');
      request.textContent = message;
      card.append(amount, request);
      payList.append(card);
    }
    updateSelection();
    applyPay.onclick = () => {
      const current = payList.querySelector('input:checked');
      if (!current) return;
      const plan = Object.fromEntries(payRequests.map(({ role }) => [role, role === current.value ? 'raise' : 'later']));
      payDialog.close();
      if (payRequests.every(({ role }) => plan[role] === payDecisions[role])) return;
      restorePayPlan(plan);
      selected = null;
      article.hidden = true;
      const departed = gameRoleIds.filter(role => presence[role] === 'left').map(role => roleNames.get(role));
      const raised = payRequests.find(({ role }) => plan[role] === 'raise');
      rosterChanged(`${roleNames.get(raised.role)} ${roleForm(raised.role, 'получил', 'получила')} прибавку. Вне команды — ${joinList(departed)}`);
      saveState();
    };
    payDialog.showModal();
    payList.scrollTop = 0;
  }
  payButton.addEventListener('click', openPayDialog);
  document.getElementById('team-flow-pay-close').addEventListener('click', () => payDialog.close());

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const wait = ms => new Promise(resolve => setTimeout(resolve, reducedMotion.matches ? 45 : ms));
  async function runRelease() {
    if (running || scenarioComplete) return;
    if ((isSalaryRound() || scenarioIndex === 13) && !validPayPlan(payDecisions)) {
      openPayDialog();
      return;
    }
    if (waveIndex === waves.length) resetProgress();
    pendingSlot = null;
    article.hidden = true;
    selected = null;
    running = true;
    renderRoster();
    const token = ++runToken;
    updateControls();
    scheduleSave();
    while (waveIndex < waves.length) {
      if (waves === regularWaves && !branchEnabled() && waveIndex >= hotfixWaveIndex && waveIndex <= repeatSmokeIndex) { waveIndex += 1; continue; }
      const wave = waves[waveIndex].map(id => stageById.get(id)).filter(visibleStage);
      if (!wave.length) { waveIndex += 1; continue; }
      const center = wave.reduce((sum, stage) => ({ x: sum.x + stage.x, y: sum.y + stage.y }), { x: 0, y: 0 });
      const peer = wave.find(stage => stage.peer);
      setStatus(peer ? `Магазин — ${wave.filter(stage => !stage.peer).map(stage => stage.title).join(', ')}. Доставка — ${peer.title}.`
        : wave[0].id === 'demo' ? 'Команда показывает заказчику новую функцию на тестовом стенде.'
        : wave[0].id === 'retro' ? 'Команды обсуждают, как выпустить обновление вместе.'
        : wave[0].id === 'regression' ? 'Идёт регресс. Проверяем, работают ли остальные функции.'
        : wave[0].id === 'release' && repeatingRelease() ? 'Команда выпускает проверенное исправление.'
        : wave.length === 1
        ? `Команда выполняет этап «${wave[0].title}».`
        : `Команда одновременно выполняет этапы ${joinList(wave.map(stage => `«${stage.title}»`))}.`);
      // A wrapped status can resize the fullscreen map. Apply it before starting the pan.
      syncViewportSize();
      motion.focus(center.x / wave.length, center.y / wave.length - (['release', 'demo'].includes(wave[0].id) ? 89 : 0), true);
      const incomingEdges = activeEdges().filter(([from, to]) => wave.some(stage => stage.id === to)
        && (to !== 'release' || (waveIndex === repeatReleaseIndex ? from === 'regression' : from !== 'regression')));
      const incoming = incomingEdges.map(([from, to]) => edgePaths.get(`${from}:${to}`));
      incoming.forEach(path => { path.classList.remove('is-blocked'); path.classList.add('is-flowing'); });
      await wait(650);
      if (token !== runToken) return;
      incoming.forEach(path => path.classList.remove('is-flowing'));
      wave.forEach(stage => { progress[stage.id] = 'processing'; });
      renderProgress();
      await wait(340);
      if (token !== runToken) return;
      const problems = wave.map(stage => ({ stage, problem: stageProblem(stage, wave) }));
      const first = problems.find(item => item.problem);
      problems.forEach(({ stage, problem }) => {
        progress[stage.id] = problem ? 'blocked' : 'done';
        incomingEdges.filter(([, to]) => to === stage.id).forEach(([from, to]) => {
          const path = edgePaths.get(`${from}:${to}`);
          path.classList.remove('is-blocked', 'is-done');
          path.classList.add(problem ? 'is-blocked' : 'is-done');
        });
      });
      if (!first && wave.some(stage => stage.id === 'smoke') && branchEnabled()) {
        if (waveIndex === hotfixWaveIndex - 1) {
          beginHotfix();
          renderStageSlots(stageById.get('release'));
        } else if (waveIndex === repeatSmokeIndex) {
          smokeNeedsHotfix = false;
        }
      }
      renderProgress();
      syncEdgeProgress();
      if (first) {
        running = false;
        renderRoster();
        if (scenarioIndex === 6 && first.problem.type === 'parallel') {
          observedOverloadFailure = true;
        }
        setStatus(first.problem.message, 'error');
        updateControls();
        saveState();
        return;
      }
      waveIndex += 1;
      saveState();
      if (wave[0].id === 'retro') {
        setStatus('Команды договорились. Теперь проверим, как покупатель бронирует доставку.', 'success');
        await wait(1600);
        if (token !== runToken) return;
      }
      await wait(170);
      if (token !== runToken) return;
    }
    running = false;
    scenarioFinished();
  }

  function zoomBy(factor) {
    const current = motion.snapshot();
    const nextScale = Math.max(mapOverview().scale, Math.min(1.6, current.scale * factor));
    const centerX = viewport.clientWidth / 2;
    const centerY = viewport.clientHeight / 2;
    if (!reducedMotion.matches) {
      canvas.classList.add('is-zooming');
      clearTimeout(zoomTimer);
      zoomTimer = setTimeout(() => canvas.classList.remove('is-zooming'), 350);
    }
    motion.restore({
      x: centerX - (centerX - current.x) * nextScale / current.scale,
      y: centerY - (centerY - current.y) * nextScale / current.scale,
      scale: nextScale
    });
  }

  runButton.addEventListener('click', runRelease);
  completionNext.addEventListener('click', () => {
    if (!introDismissed) {
      introDismissed = true;
      hideCompletion();
      saveState();
      return;
    }
    const next = nextTask();
    if (next) enterScenario(next);
  });
  completionRetry.addEventListener('click', () => enterScenario(scenarioIndex));
  for (const group of [taskBar, completionTasks]) {
    for (const task of taskNumbers) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.task = String(task);
      button.textContent = String(task);
      button.addEventListener('click', () => enterScenario(task));
      group.append(button);
    }
  }
  frame.addEventListener('wheel', event => {
    if (picker.open || info.open || payDialog.open || !completion.hidden || !mapScrollActive || viewport.contains(event.target) || articleContent.contains(event.target)) return;
    event.preventDefault();
  }, { passive: false });
  frame.addEventListener('touchmove', event => {
    if (picker.open || info.open || payDialog.open || !completion.hidden || !mapScrollActive || viewport.contains(event.target) || articleContent.contains(event.target)) return;
    event.preventDefault();
  }, { passive: false });
  frame.addEventListener('keydown', event => {
    if (picker.open || info.open || payDialog.open) return;
    if (event.key === 'Escape' && frame.classList.contains('is-expanded')) {
      if (document.fullscreenElement !== frame) setExpanded(false);
      return;
    }
    if (!completion.hidden) return;
    if (event.key === 'Escape') {
      setMapScrollActive(false);
      return;
    }
    if (!mapScrollActive || viewport.contains(event.target)) return;
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(event.key)) event.preventDefault();
  });
  function resetScenario() {
    runToken += 1;
    running = false;
    pendingSlot = null;
    hideCompletion();
    restoreSnapshot(scenarioStart);
    restorePayPlan(null);
    selected = null;
    article.hidden = true;
    hiredRole = null;
    observedOverloadFailure = false;
    scenarioComplete = false;
    resetProgress();
    startAfterFailedSmoke();
    renderRoster();
    renderScenario();
    setStatus(taskHelp());
    if (scenarioIndex === 9) {
      syncViewportSize();
      showJointMap();
    }
    saveState();
  }
  resetButton.addEventListener('click', resetScenario);
  document.getElementById('team-flow-article-close').addEventListener('click', () => {
    article.hidden = true;
    selected = null;
    scheduleSave();
  });
  document.getElementById('team-flow-zoom-in').addEventListener('click', () => zoomBy(1.18));
  document.getElementById('team-flow-zoom-out').addEventListener('click', () => zoomBy(1 / 1.18));
  viewport.addEventListener('pointerdown', () => {
    clearTimeout(zoomTimer);
    canvas.classList.remove('is-zooming');
  }, true);
  viewport.addEventListener('keydown', event => {
    if (!mapScrollActive) return;
    if (event.key === '+' || event.key === '=') { event.preventDefault(); zoomBy(1.18); }
    else if (event.key === '-') { event.preventDefault(); zoomBy(1 / 1.18); }
    else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault();
      const current = motion.snapshot();
      motion.restore({ x: current.x + (event.key === 'ArrowLeft' ? 65 : event.key === 'ArrowRight' ? -65 : 0), y: current.y + (event.key === 'ArrowUp' ? 65 : event.key === 'ArrowDown' ? -65 : 0), scale: current.scale });
    }
  });
  const saved = loadState();
  if (saved) {
    scenarioIndex = saved.scenarioIndex;
    waves = scenarioWaves(scenarioIndex);
    introDismissed = saved.introDismissed ?? (scenarioIndex > 1 || saved.waveIndex > 0
      || Object.values(saved.assignments).some(roles => Object.keys(roles).length > 0)
      || Object.values(saved.presence).some(state => state !== 'active'));
    scenarioStart = saved.scenarioStart;
    restoreSnapshot(saved);
    restorePayPlan(saved.payDecisions);
    stages.forEach(stage => { progress[stage.id] = saved.progress[stage.id] === 'processing' ? 'idle' : saved.progress[stage.id]; });
    waveIndex = Math.max(0, Math.min(waves.length, Number(saved.waveIndex) || 0));
    hotfixTriggered = saved.hotfixTriggered ?? (scenarioIndex > 1 && waveIndex >= hotfixWaveIndex);
    if (repeatingRelease()) {
      assignments.repeatRelease ??= carryRelease(assignments.release, scenarioIndex);
      if (waveIndex < repeatReleaseIndex) progress.release = 'idle';
    }
    smokeNeedsHotfix = saved.smokeNeedsHotfix ?? (hotfixTriggered && waveIndex <= repeatSmokeIndex && progress.smoke === 'done');
    observedOverloadFailure = Boolean(saved.observedOverloadFailure);
    hiredRole = saved.hiredRole || null;
    scenarioComplete = Boolean(saved.scenarioComplete);
    lastReleaseTeam = saved.lastReleaseTeam || (scenarioIndex === 12 && scenarioComplete ? copy(assignments) : null);
    previousQuarterTeam = saved.previousQuarterTeam || (scenarioIndex === 11 && scenarioComplete ? copy(assignments) : null);
    seventhRelease = saved.seventhRelease || (scenarioIndex === 7 && scenarioComplete ? { ...assignments.release } : null);
    firstTeam = saved.firstTeam || (scenarioIndex === 1 && scenarioComplete ? copy(assignments) : null);
    const savedTeams = { 1: firstTeam, 11: previousQuarterTeam, 12: lastReleaseTeam };
    // Before v17 tasks were unlocked strictly in order.
    for (const task of taskNumbers) {
      const done = saved.version < 17 ? (saved.courseCompleted && task <= 10) || task < scenarioIndex : saved.completedTasks?.includes(task);
      if (done || (scenarioComplete && task === scenarioIndex)) {
        completedTasks.add(task);
        const score = saved.bestScores?.[task];
        if (Number.isInteger(score) && score > 0 && score <= 100) bestScores[task] = score;
        else if (savedTeams[task]) bestScores[task] = releaseQuality(task, savedTeams[task])[0];
      }
      const draft = saved.drafts?.[task];
      if (task !== scenarioIndex && draft?.assignments && draft.presence) drafts.set(task, draft);
    }
    for (const index of taskNumbers) {
      const team = saved.hotfixTeams?.[index];
      if (fixes[index] && completedTasks.has(index) && team?.specialist === fixes[index][1] &&
          ['project-manager', 'release-manager'].includes(team.coordinator)) hotfixTeams[index] = team;
    }
    carryTesters(scenarioStart.assignments, scenarioIndex);
    if (!scenarioComplete) carryTesters(assignments, scenarioIndex);
    if (!saved.hotfixTeams) {
      // Only replace an old automatic preset, never a manually edited slot.
      function updatePreset(team, index) {
        const previous = previousHotfix(index);
        const slot = fixes[index]?.[1];
        if (previous && team?.repeatRelease?.[slot] === 'tester') team.repeatRelease[slot] = previous.specialist;
      }
      updatePreset(scenarioStart.assignments, scenarioIndex);
      if (!scenarioComplete) updatePreset(assignments, scenarioIndex);
      for (const [index, draft] of drafts) updatePreset(draft.assignments, index);
    }
    let staleBlock = false;
    stages.forEach(stage => {
      if (progress[stage.id] !== 'blocked') return;
      const wave = waves.find(item => item.includes(stage.id))?.map(id => stageById.get(id)) || [stage];
      if (stageProblem(stage, wave)) return;
      progress[stage.id] = 'idle';
      staleBlock = true;
    });
    selected = saved.selected && (saved.selected.type === 'role' ? rolePanels.has(saved.selected.id)
      : stageById.has(saved.selected.id) && visibleStage(stageById.get(saved.selected.id))) ? saved.selected : null;
    if (scenarioIndex === 9 && !saved.camera) showJointMap(false);
    else motion.restore(saved.camera || { x: 0, y: 0, scale: .78 });
    if (staleBlock) { statusLine.textContent = 'Теперь роли подходят. Нажмите «Продолжить релиз».'; statusLine.dataset.tone = ''; }
    else if (saved.status && saved.copyVersion === 3) {
      statusLine.textContent = saved.status;
      statusLine.dataset.tone = saved.tone || '';
    } else if (saved.status) {
      // Rebuild saved hints from the current wording, including errors left open before an update.
      const blocked = (waves[waveIndex] || []).map(id => stageById.get(id)).filter(Boolean);
      const problem = blocked.filter(stage => progress[stage.id] === 'blocked')
        .map(stage => stageProblem(stage, blocked)).find(Boolean);
      statusLine.textContent = problem?.message || (scenarioComplete ? `Задание ${scenarioIndex} выполнено.` : taskHelp());
      statusLine.dataset.tone = problem ? 'error' : scenarioComplete ? 'success' : '';
    }
  } else {
    scenarioStart = currentSnapshot();
    motion.restore({ x: 0, y: 0, scale: Math.max(.52, Math.min(.78, viewport.clientWidth / 900)) });
    motion.focus(500, 320, false);
    statusLine.textContent = scenarioHelp[1];
  }
  restoring = false;
  renderScenario();
  renderRoster();
  renderProgress();
  syncEdgeProgress();
  if (scenarioComplete) showCompletion();
  else if (!introDismissed) showIntro();
  if (!storageAvailable) setStatus('Не удалось сохранить прогресс. После обновления страницы он может пропасть.', 'error');
  else saveState();
})();
