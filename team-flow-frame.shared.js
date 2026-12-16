// Central team-flow frame markup shared by hwois.html and methodologies.html.
(function () {
  const iconPaths = {
    plus: 'M4 12H20M12 4V20',
    minus: 'M4 12H20',
    close: 'M5 5L19 19M19 5L5 19',
    check: 'M4 12L9.5 18L20 6',
    replace: 'M4 8H20M16 4L20 8L16 12M20 16H4M8 12L4 16L8 20'
  };

  const escapeHtml = value => String(value ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('team-flow-icon');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', iconPaths[name] || '');
    svg.append(path);
    return svg;
  }

  function render(mount, options = {}) {
    if (!mount) return null;
    const {
      title = 'Команда на пути к релизу',
      scenario = '',
      status = 'Нажмите «+» над этапом, выберите участника и нажмите «Назначить».',
      showPay = true
    } = options;

    const payButton = showPay
      ? '<button id="team-flow-pay" type="button" aria-haspopup="dialog" aria-controls="team-flow-pay-dialog" hidden>Зарплаты</button>'
      : '';
    const payDialog = showPay ? `
            <dialog class="team-flow-picker team-flow-pay" id="team-flow-pay-dialog" aria-labelledby="team-flow-pay-title">
                <div class="team-flow-article__header">
                    <h4 id="team-flow-pay-title">Пересмотр зарплат</h4>
                    <button id="team-flow-pay-close" type="button" aria-label="Закрыть без изменений" data-flow-icon="close"></button>
                </div>
                <p class="team-flow-pay__intro">Выберите, кому добавить 30 000 ₽ в месяц. Те, у кого есть оффер, уйдут без прибавки. Остальные готовы подождать.</p>
                <div class="team-flow-split" aria-live="polite" aria-atomic="true" hidden>
                    <div class="team-flow-split__parts">
                        <div><span>Прибавка DevOps</span><strong></strong></div>
                        <div>
                            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="18" height="14" rx="5"/><path d="M12 7V3M10 3h4M8 12v2m8-2v2m-6 3h4"/></svg>
                            <span>Оплата ИИ</span><strong></strong>
                        </div>
                        <div>
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 8H5a2 2 0 0 1 0-4h13v4M3 6v12a2 2 0 0 0 2 2h15V8"/><path d="M21 12h-5a2 2 0 0 0 0 4h5z"/></svg>
                            <span>Остаток</span><strong></strong>
                        </div>
                    </div>
                    <div class="team-flow-split__bar" aria-hidden="true"><span></span><span></span><span></span></div>
                    <div class="team-flow-split__total"></div>
                </div>
                <div class="team-flow-pay__list" id="team-flow-pay-list" role="radiogroup" aria-label="Кому повысить зарплату"></div>
                <div class="team-flow-pay__footer">
                    <span id="team-flow-pay-budget" role="status"></span>
                    <button type="button" id="team-flow-pay-apply">Повысить зарплату</button>
                </div>
            </dialog>` : '';

    mount.innerHTML = `
<section id="team-flow" class="article" aria-labelledby="team-flow-title">
    <div class="team-flow-frame">
        <div class="team-flow-header">
            <div>
                <h3 id="team-flow-title">${escapeHtml(title)}</h3>
                <p id="team-flow-scenario">${escapeHtml(scenario)}</p>
            </div>
            <div class="team-flow-controls">
                ${payButton}
                <button id="team-flow-run" type="button">▶ Запустить релиз</button>
                <button id="team-flow-reset" type="button">Сброс</button>
            </div>
        </div>
        <div class="team-flow-workspace">
            <div class="team-flow-viewport" id="team-flow-viewport" tabindex="0" aria-label="Карта этапов разработки. Нажмите на карту, чтобы управлять её прокруткой, или перетаскивайте для перемещения">
                <div class="team-flow-canvas" id="team-flow-canvas">
                    <svg class="team-flow-lines" id="team-flow-lines" viewBox="0 0 2700 800" aria-hidden="true">
                        <defs>
                            <marker id="team-flow-feedback-arrow" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" refX="9" refY="6" orient="auto" viewBox="0 0 12 12">
                                <path d="M1 1 L10 6 L1 11 Z"></path>
                            </marker>
                            <marker id="team-flow-review-arrow" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" refX="9" refY="6" orient="auto" viewBox="0 0 12 12">
                                <path d="M1 1 L10 6 L1 11 Z"></path>
                            </marker>
                        </defs>
                    </svg>
                    <div id="team-flow-nodes"></div>
                </div>
            </div>
            <div class="team-flow-toolbar">
                <div class="team-flow-zoom" aria-label="Масштаб и размер карты">
                    <button type="button" id="team-flow-zoom-out" aria-label="Уменьшить карту" data-flow-icon="minus"></button>
                    <button type="button" id="team-flow-zoom-in" aria-label="Увеличить карту" data-flow-icon="plus"></button>
                    <button type="button" id="team-flow-fullscreen" aria-label="На весь экран" title="На весь экран" aria-pressed="false">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path class="expand" d="M14 10 21 3m-7 0h7v7M10 14 3 21m7 0H3v-7"/>
                            <path class="collapse" d="M21 3 14 10m7 0h-7V3M3 21l7-7m-7 0h7v7"/>
                        </svg>
                    </button>
                </div>
                <div class="team-flow-bottom-bar" id="team-flow-bottom-bar">
                    <button type="button" id="team-flow-team" aria-haspopup="dialog" aria-controls="team-flow-picker">IT Команда</button>
                </div>
                <div class="team-flow-tasks" id="team-flow-tasks" role="group" aria-label="Выбрать задание"></div>
            </div>
            ${payDialog}
            <dialog class="team-flow-picker" id="team-flow-picker" aria-labelledby="team-flow-picker-title">
                <div class="team-flow-article__header">
                    <h4 id="team-flow-picker-title">IT Команда</h4>
                    <button type="button" id="team-flow-picker-close" aria-label="Закрыть окно выбора" data-flow-icon="close"></button>
                </div>
                <div class="team-flow-picker__body">
                    <div class="team-flow-picker__team">
                        <div class="team-flow-roster" id="team-flow-roster"></div>
                    </div>
                    <section id="team-flow-member-details" class="team-flow-picker__details" aria-labelledby="team-flow-member-title" hidden>
                        <h5 id="team-flow-member-title" aria-live="polite"></h5>
                        <p id="team-flow-member-brief"></p>
                        <div id="team-flow-member-content" class="team-flow-article__content" tabindex="0"></div>
                    </section>
                </div>
                <div class="team-flow-picker__actions" hidden>
                    <span id="team-flow-choice-status" role="status"></span>
                    <button id="team-flow-confirm-member" type="button" disabled>Назначить</button>
                </div>
            </dialog>
            <aside class="team-flow-article" id="team-flow-article" aria-label="Подробности выбранного элемента" hidden>
                <div class="team-flow-article__header">
                    <h4 id="team-flow-article-title"></h4>
                    <button id="team-flow-article-close" type="button" aria-label="Закрыть подробности" data-flow-icon="close"></button>
                </div>
                <div id="team-flow-article-content" class="team-flow-article__content"></div>
            </aside>
        </div>
        <p class="team-flow-status" id="team-flow-status" role="status" aria-live="polite">${escapeHtml(status)}</p>
        <div class="team-flow-complete" id="team-flow-complete" role="dialog" aria-modal="true" aria-labelledby="team-flow-complete-title" hidden>
            <div class="team-flow-complete__card">
                <span class="team-flow-complete__icon" aria-hidden="true" data-flow-icon="check"></span>
                <h4 id="team-flow-complete-title"></h4>
                <p id="team-flow-complete-text"></p>
                <div class="team-flow-quality" hidden>
                    <div class="team-flow-quality__heading">
                        <strong>Качество релиза</strong>
                        <strong id="team-flow-quality-score"></strong>
                    </div>
                    <div class="team-flow-quality__track" aria-hidden="true"><span></span></div>
                    <p id="team-flow-quality-reason"></p>
                </div>
                <div class="team-flow-complete__actions">
                    <button type="button" id="team-flow-complete-retry">Повторить задание</button>
                    <button type="button" id="team-flow-complete-next"></button>
                </div>
                <div class="team-flow-complete__tasks" id="team-flow-complete-tasks" role="group" aria-label="Выбрать задание" hidden></div>
            </div>
        </div>
    </div>
</section>`;

    return mount.querySelector('#team-flow');
  }

  const toolColors = {
    Jira: '#0052cc', Confluence: '#1667d9', Swagger: '#5d9b21', Figma: '#f24e1e',
    'Spring Boot': '#6db33f', React: '#159cbf', Postman: '#ff6c37', Kibana: '#008b97',
    Kubernetes: '#326ce5', Selenium: '#43b02a', 'JUnit 5': '#dc524a', 'IntelliJ IDEA': '#9256e7',
    Git: '#f05032', 'GitLab CI': '#fc6d26', Grafana: '#f46800', Docker: '#2496ed',
    PostgreSQL: '#336791', Cucumber: '#19a863', DevTools: '#f97316', TestRail: '#65c179'
  };

  function toolLabel(name) {
    const label = document.createElement('span');
    label.className = 'methodology-tool';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.setProperty('--brand', toolColors[name]);
    const use = document.createElementNS(svg.namespaceURI, 'use');
    const id = name.toLowerCase().replaceAll(' ', '').replace('gitlabci', 'gitlab');
    use.setAttribute('href', 'img/methodology-tools.svg?v=2#' + id);
    svg.append(use);
    label.append(svg, name);
    return label;
  }

  function dutyList(entries) {
    const list = document.createElement('ul');
    list.className = 'methodology-duties';
    for (const { role, name, duty, tools } of entries) {
      const row = document.createElement('li');
      const photo = document.createElement('span');
      photo.className = 'team-flow-photo';
      const image = document.createElement('img');
      image.src = 'img/cover/Team_QAtoDev.jpg';
      image.alt = '';
      image.draggable = false;
      image.dataset.role = role;
      photo.append(image);
      const description = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = name;
      const text = document.createElement('p');
      text.textContent = duty;
      const examples = document.createElement('span');
      examples.className = 'methodology-tools';
      examples.append(...tools.map(toolLabel));
      description.append(title, text, examples);
      row.append(photo, description);
      list.append(row);
    }
    return list;
  }

  function mountInfo(frame, info, renderInfo) {
    frame.append(info);
    const infoButton = document.createElement('button');
    infoButton.type = 'button';
    infoButton.className = 'methodology-more';
    infoButton.textContent = 'Подробнее';
    infoButton.setAttribute('aria-haspopup', 'dialog');
    infoButton.setAttribute('aria-controls', info.id);
    frame.querySelector('#team-flow-reset').after(infoButton);
    infoButton.addEventListener('click', () => {
      renderInfo();
      info.showModal();
      info.querySelector('.methodology-info__body').scrollTop = 0;
    });
    info.querySelector('[data-flow-icon="close"]').addEventListener('click', () => info.close());
    info.addEventListener('click', event => {
      if (event.target !== info) return;
      const rect = info.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) info.close();
    });
    return infoButton;
  }

  window.QAToDevTeamFlowFrame = { render, icon, iconPaths, dutyList, mountInfo };
})();
