const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const context = { window: {} };
vm.runInNewContext(read('roadmap-tree-data.js'), context);
const branches = context.window.qaSkillTree;
const branch = id => branches.find(b => b.id === id);
const available = (step, answers) => step.options.filter(o => !o.reason?.(answers));
const ids = items => Array.from(items, item => item.id);

test('Каждый этап и вариант однозначны, для всех вариантов есть иконки', () => {
  const sprite = read('img/roadmap-tree.svg');
  assert.deepEqual(ids(branches), ['manual', 'auto', 'load', 'security']);
  for (const b of branches) {
    assert.equal(new Set(ids(b.steps)).size, b.steps.length, b.id);
    for (const s of b.steps) {
      assert.equal(new Set(ids(s.options)).size, s.options.length, s.id);
      for (const o of s.options) {
        assert.ok(o.name && o.detail, o.id);
        assert.ok(sprite.includes('id="' + o.icon + '"'), o.icon);
      }
    }
  }
});

test('У каждого направления, этапа и варианта есть краткая поясняющая подсказка', () => {
  for (const b of branches) {
    assert.ok(b.hint && !b.hint.includes('?'), b.id);
    for (const s of b.steps) {
      assert.ok(s.hint && !s.hint.includes('?'), b.id + '/' + s.id);
      for (const o of s.options) {
        assert.ok(o.hint && o.hint !== o.detail, o.id);
        assert.ok(!o.hint.includes('?'), o.id);
      }
    }
  }
});

test('Автоматизация: сначала платформа, для мобильной — тип проекта и язык', () => {
  const b = branch('auto');
  assert.deepEqual(ids(b.steps), ['target', 'language', 'mobile-approach', 'cross-language', 'native-language', 'web', 'api', 'cross-tools', 'native-tools', 'runner', 'ci', 'report']);
  assert.deepEqual(Array.from(b.defaults.target), ['mobile']);
  const [platform, language, approach, crossLanguage, nativeLanguage, web, api, crossTools, nativeTools, runner] = b.steps;
  assert.deepEqual(ids(platform.options), ['web', 'api', 'mobile']);
  assert.ok(language.visible({ target: ['web'] }) && language.visible({ target: ['api'] }) && !language.visible({ target: ['mobile'] }));
  assert.ok(approach.visible({ target: ['mobile'] }) && !approach.visible({ target: ['web'] }));
  const nativeAnswers = { target: ['mobile'], 'mobile-approach': ['native'] };
  const crossAnswers = { target: ['mobile'], 'mobile-approach': ['cross'] };
  assert.ok(crossLanguage.visible(crossAnswers) && !crossLanguage.visible(nativeAnswers));
  assert.ok(nativeLanguage.visible(nativeAnswers) && !nativeLanguage.visible(crossAnswers));
  for (const lang of ids(language.options)) {
    for (const [platformId, toolStep] of [['web', web], ['api', api]]) {
      const answers = { target: [platformId], language: [lang] };
      const tools = ids(available(toolStep, answers));
      assert.ok(tools.length, platformId + '/' + lang);
      answers[toolStep.id] = tools;
      assert.ok(available(runner, answers).length, platformId + '/' + lang);
      if (platformId === 'web') assert.equal(tools.includes('selenide'), ['java', 'kotlin'].includes(lang));
      else assert.equal(tools.includes('requests'), lang === 'python');
    }
  }
  for (const lang of ids(crossLanguage.options)) {
    const answers = { ...crossAnswers, 'cross-language': [lang] };
    assert.ok(available(crossTools, answers).length, lang);
  }
  for (const lang of ids(nativeLanguage.options)) {
    const answers = { ...nativeAnswers, 'native-language': [lang] };
    assert.ok(available(nativeTools, answers).length, lang);
  }
  const crossFor = lang => ids(available(crossTools, { ...crossAnswers, 'cross-language': [lang] }));
  assert.ok(crossFor('python').includes('appium'));
  assert.ok(crossFor('java').includes('appium'));
  assert.ok(crossFor('ts').includes('detox'));
  assert.ok(crossFor('dart').includes('patrol'));
  assert.ok(crossFor('kmp').includes('kmp-test'));
  const nativeFor = lang => ids(available(nativeTools, { ...nativeAnswers, 'native-language': [lang] }));
  assert.ok(nativeFor('kotlin-native').includes('kaspresso'));
  assert.ok(!nativeFor('java-native').includes('kaspresso'));
  assert.ok(nativeFor('java-native').includes('espresso-compose'));
  assert.deepEqual(nativeFor('swift'), ['xctest', 'xctest-ui']);
});

test('В автоматизации после CI появляется этап отчётности с Allure и другими инструментами', () => {
  const b = branch('auto');
  assert.deepEqual(ids(b.steps).slice(-3), ['runner', 'ci', 'report']);
  const report = b.steps.find(s => s.id === 'report');
  assert.ok(ids(report.options).includes('allure'));
  assert.ok(ids(report.options).includes('chaintest'));
  const languages = branch('auto').steps.find(s => s.id === 'language');
  for (const lang of ids(languages.options)) {
    const options = ids(available(report, { language: [lang] }));
    assert.ok(options.includes('allure'), lang);
    assert.ok(options.includes('reportportal'), lang);
    assert.ok(options.includes('junit-xml'), lang);
    assert.equal(options.includes('chaintest'), ['java', 'kotlin'].includes(lang), lang);
  }
  const cross = b.steps.find(s => s.id === 'cross-language');
  for (const lang of ids(cross.options)) {
    const options = ids(available(report, { 'cross-language': [lang] }));
    assert.equal(options.includes('chaintest'), ['java', 'kmp'].includes(lang), lang);
  }
  const native = b.steps.find(s => s.id === 'native-language');
  for (const lang of ids(native.options)) {
    const options = ids(available(report, { 'native-language': [lang] }));
    assert.equal(options.includes('chaintest'), ['java-native', 'kotlin-native'].includes(lang), lang);
  }
});

test('Для отдельного проекта Cypress на TypeScript нужен Cypress CLI', () => {
  const runner = branch('auto').steps.find(s => s.id === 'runner');
  const answers = {language:['ts'], target:['web'], web:['cypress']};
  assert.deepEqual(ids(available(runner, answers)), ['cypress-run']);
});

test('Выбор платформы меняет набор ручных проверок и стандартов безопасности', () => {
  const manual = branch('manual').steps;
  const standard = branch('security').steps.find(s => s.id === 'standard');
  for (const scope of [['web'], ['mobile'], ['api'], ['mobile','api'], ['web','mobile','api']]) {
    const answers = {platform:scope, scope};
    const visible = ids(manual.filter(s => !s.visible || s.visible(answers)));
    for (const platform of ['web','mobile','api']) {
      assert.equal(visible.includes(platform), scope.includes(platform));
    }
    assert.equal(visible.includes('traffic'), scope.includes('mobile') || scope.includes('web'));
    const options = ids(available(standard, answers));
    assert.equal(options.includes('masvs'), scope.includes('mobile'));
    assert.equal(options.includes('asvs'), scope.includes('api') || scope.includes('web'));
  }
});

test('Ручное: форматы API, инструменты, источники и зависимости этапов согласованы', () => {
  const b = branch('manual');
  const step = id => b.steps.find(s => s.id === id);
  assert.deepEqual(ids(step('api-format').options), ['rest', 'soap', 'graphql', 'grpc', 'websocket']);
  const api = step('api');
  const tool = id => api.options.find(o => o.id === id);
  const available = (id, formats) => !tool(id).reason?.({ platform: ['api'], 'api-format': formats });
  assert.ok(available('swagger', ['rest']));
  assert.ok(!available('swagger', ['soap']));
  assert.ok(available('soapui', ['soap']));
  assert.ok(!available('soapui', ['rest']));
  assert.ok(available('graphiql', ['graphql']));
  assert.ok(!available('graphiql', ['rest']));
  assert.ok(available('grpcui', ['grpc']) && available('grpcurl', ['grpc']));
  assert.ok(!available('grpcui', ['websocket']));
  assert.ok(available('wscat', ['websocket']));
  assert.ok(!available('wscat', ['rest']));
  assert.ok(available('postman', ['rest', 'soap', 'graphql', 'grpc', 'websocket'].map(f => f)));
  assert.ok(available('insomnia', ['rest']) && available('insomnia', ['graphql']) && available('insomnia', ['grpc']));
  assert.ok(!available('insomnia', ['soap']) && !available('insomnia', ['websocket']));
  assert.ok(available('curl', ['rest']) && available('curl', ['soap']) && available('curl', ['graphql']));
  assert.ok(!available('curl', ['grpc']) && !available('curl', ['websocket']));
  const requirements = step('requirements');
  const source = id => requirements.options.find(o => o.id === id);
  const sourceAllowed = (id, answers) => !source(id).reason?.(answers);
  assert.ok(sourceAllowed('swagger-spec', { platform: ['api'], 'api-format': ['rest'] }));
  assert.ok(!sourceAllowed('swagger-spec', { platform: ['api'], 'api-format': ['soap'] }));
  assert.ok(sourceAllowed('wsdl', { platform: ['api'], 'api-format': ['soap'] }));
  assert.ok(!sourceAllowed('wsdl', { platform: ['api'], 'api-format': ['rest'] }));
  assert.ok(!sourceAllowed('asyncapi', { platform: ['web'], logs: [] }));
  assert.ok(sourceAllowed('asyncapi', { platform: ['web'], logs: ['kafka'] }));
  assert.ok(sourceAllowed('asyncapi', { platform: ['web'], logs: ['rabbitmq'] }));
  assert.ok(sourceAllowed('asyncapi', { platform: ['api'], 'api-format': ['websocket'] }));
  assert.ok(!sourceAllowed('swagger-spec', { platform: ['web'] }));
  assert.ok(api.mapAvailableOnly && step('traffic').mapAvailableOnly && requirements.mapAvailableOnly);
  assert.ok(!step('logs').options.find(o => o.id === 'monolith').exclusive);
  assert.ok(!step('api').requires({ platform: ['api'] }));
  assert.ok(step('api').requires({ platform: ['api'], 'api-format': ['rest'] }));
  assert.ok(step('logs').requires({ traffic: ['devtools'] }) && step('logs').requires({ api: ['swagger'] }));
  assert.ok(!step('logs').requires({}));
  assert.ok(step('database').requires({ logs: ['elk'] }));
  assert.ok(!step('database').requires({ traffic: ['devtools'] }));
  assert.ok(step('connection').requires({ database: ['postgresql'] }));
  assert.ok(step('design').requires({ connection: ['dbeaver'] }));
  assert.ok(step('requirements').requires({ design: ['limits'] }));
  assert.ok(step('report').requires({ requirements: ['jira-tasks'] }) && step('report').requires({ evidence: ['proof'] }));
  assert.ok(!step('report').requires({}));
});

test('Иконки дерева наследуют цвет темы без фиксированных заливок', () => {
  const sprite = read('img/roadmap-tree.svg');
  for (const [symbol, id] of sprite.matchAll(/<symbol id="([^"]+)"[^>]*>.*?<\/symbol>/gs)) {
    assert.ok(symbol.includes('currentColor'), id);
    assert.doesNotMatch(symbol, /(?:fill|stroke|color)="(?!currentColor"|none")|<[^>]*Gradient/, id);
  }
});

test('Цветные иконки плоские: без градиентов, фильтров и defs, чтобы не ломались после поп-апов', () => {
  for (const file of ['img/roadmap-tree.svg', 'img/roadmap-tree-brands.svg']) {
    const sprite = read(file);
    assert.doesNotMatch(sprite, /<(?:defs|linearGradient|radialGradient|filter|clipPath|mask|use)\b|url\(#/, file);
  }
  const brands = read('img/roadmap-tree-brands.svg');
  for (const [symbol, id] of brands.matchAll(/<symbol id="([^"]+)"[^>]*>.*?<\/symbol>/gs)) {
    assert.ok(symbol.includes('fill="#'), id);
  }
});

test('Аудитор и контур выбираются независимо. CIS Benchmarks доступны для всех областей проверки', () => {
  const security = branch('security').steps;
  const step = id => security.find(s => s.id === id);
  for (const scope of ['network','infra','cloud']) {
    const answers = {scope:[scope], audit:['external'], boundary:['private']};
    assert.ok(ids(step('scope').options).includes(scope));
    assert.deepEqual(ids(available(step('audit'), answers)), ['internal','external']);
    assert.deepEqual(ids(available(step('boundary'), answers)), ['perimeter','private']);
    assert.ok(ids(available(step('method'), answers)).includes('config'));
    const standards = ids(available(step('standard'), answers));
    assert.ok(standards.includes('benchmarks'));
    assert.ok(!standards.includes('asvs') && !standards.includes('masvs'));
  }
  assert.ok(ids(available(step('standard'), {scope:['web']})).includes('benchmarks'));
  const method = security.find(s => s.id === 'method');
  const toolStep = security.find(s => s.id === 'tools');
  assert.deepEqual(ids(toolStep.options), ['zap','burp','nmap','trivy','semgrep','dependency-check']);
  for (const id of ['web','api','mobile','network','infra','cloud','data']) {
    const answers = { scope: [id] };
    assert.ok(ids(available(method, answers)).includes('config'), id);
    assert.ok(ids(available(method, answers)).includes('recovery'), id);
    assert.ok(ids(available(step('standard'), answers)).includes('benchmarks'), id);
    assert.ok(ids(available(toolStep, answers)).length, id);
  }
  assert.ok(ids(available(toolStep, {scope:['web','api']})).includes('zap'));
  assert.ok(ids(available(toolStep, {scope:['network','infra','cloud']})).includes('nmap'));
  assert.ok(ids(available(toolStep, {scope:['data']})).includes('semgrep'));
  assert.ok(!ids(available(toolStep, {scope:['data']})).includes('nmap'));
});
