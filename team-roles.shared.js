// Shared role data for the team-flow games and the hidden #team source panels.
(function () {
  const roles = [
  {
    "id": "owner",
    "title": "Владелец продукта",
    "gender": "male",
    "photo": {
      "src": "img/cover/product_owner.jpg",
      "alt": "Обсуждение идеи продукта",
      "className": "",
      "style": "",
      "loading": ""
    },
    "topic": {
      "id": "product",
      "label": "Продукт · цели"
    },
    "paragraphs": [
      "Эту роль также называют Product Owner. Владелец продукта определяет, какую пользу продукт должен принести пользователям, расставляет приоритеты в бэклоге и решает, какие задачи команда возьмёт в работу.",
      "<strong>Вместе с тестировщиком:</strong> уточняет ожидаемый результат и критерии приёмки задачи.",
      "<strong>Как бывает в команде:</strong> кажется, что владелец продукта постоянно на встречах. Он обсуждает с заказчиком цели продукта, а с соседними командами — общую функцию, которую нужно внедрить без конфликтов между сервисами."
    ]
  },
  {
    "id": "business-analyst",
    "title": "Бизнес-аналитик",
    "gender": "female",
    "photo": {
      "src": "img/cover/book_store.webp",
      "alt": "Анализ потребностей бизнеса",
      "className": "",
      "style": "",
      "loading": ""
    },
    "topic": {
      "id": "business",
      "label": "Бизнес-логика"
    },
    "paragraphs": [
      "Выясняет потребности бизнеса и пользователей, описывает бизнес-процессы и правила, по которым должен работать продукт.",
      "<strong>Вместе с тестировщиком:</strong> разбирает пользовательские сценарии и спорные места в требованиях. Например, после найденной на Smoke лишней скидки на доставку исправит ошибочное бизнес-требование и передаст его разработчику.",
      "<strong>Как бывает в команде:</strong> её тоже трудно поймать между встречами, но она поможет разобраться в недочёте требований. Иногда уже готовое поведение оказывается полезнее первоначального замысла — тогда команда согласует изменение требований, а не просто объявляет ошибку нормой."
    ]
  },
  {
    "id": "designer",
    "title": "Дизайнер",
    "gender": "female",
    "photo": {
      "src": "img/cover/designer.jpg",
      "alt": "Проектирование будущего продукта",
      "className": "",
      "style": "",
      "loading": ""
    },
    "topic": {
      "id": "interface",
      "label": "Дизайн · интерфейс"
    },
    "paragraphs": [
      "Продумывает пользовательский путь и создаёт макеты интерфейса: расположение элементов, состояния экранов и поведение при разных действиях.",
      "<strong>Вместе с тестировщиком:</strong> уточняет ожидаемый вид и поведение интерфейса, в том числе ошибки и пустые состояния. Если макет экрана оплаты остался в старом стиле, обновит его под новую дизайн-систему и передаст разработчику.",
      "<strong>Как бывает в команде:</strong> дизайнер приносит три макета, команда голосует в чате за понравившийся и обсуждает, какой вариант удобнее пользователю. Тестировщик заодно спрашивает, как будут выглядеть ошибки и пустой экран."
    ]
  },
  {
    "id": "system-analyst",
    "title": "Системный аналитик",
    "gender": "male",
    "photo": {
      "src": "img/cover/SA_step.png",
      "alt": "Проектирование работы системы",
      "className": "",
      "style": "",
      "loading": ""
    },
    "topic": {
      "id": "backend",
      "label": "Бэкенд · API"
    },
    "paragraphs": [
      "Переводит бизнес-требования в детали реализации: описывает данные, интерфейсы, интеграции и поведение системы в разных ситуациях.",
      "<strong>Вместе с тестировщиком:</strong> уточняет ответы API, ограничения и пограничные случаи для проверок. Например, поможет найти причину ошибки 500 после изменения API.",
      "<strong>Как бывает в команде:</strong> документация ещё не успела за изменениями, и не все детали описаны. Аналитик помогает выяснить, через какой endpoint идёт запрос, что вернёт сервер и какие данные должны оказаться в базе."
    ]
  },
  {
    "id": "developer",
    "title": "Бэкенд-разработчик",
    "gender": "female",
    "photo": {
      "src": "img/cover/DEV_step.png",
      "alt": "Разработка функциональности",
      "className": "",
      "style": "",
      "loading": ""
    },
    "topic": {
      "id": "development",
      "label": "Сервер · код"
    },
    "paragraphs": [
      "Пишет серверную логику и API, работает с базой данных, исправляет ошибки и проверяет свою реализацию.",
      "<strong>Вместе с тестировщиком:</strong> воспроизводит баги, обсуждает причины и проверяет исправления.",
      "<strong>Как бывает в команде:</strong> исправила один баг, а рядом неожиданно появились три новых. Это повод проверить связанные сценарии и вместе найти причину. Если она занята срочным исправлением, лучше прийти с чёткими шагами воспроизведения и выбрать подходящий момент для обсуждения."
    ]
  },
  {
    "id": "frontend-developer",
    "title": "Фронтенд-разработчик",
    "gender": "male",
    "photo": {
      "src": "img/cover/Team_QAtoDev.jpg",
      "alt": "Фронтенд-разработчик в команде",
      "className": "stage-panel__team-crop",
      "style": "object-position: 92% 55%",
      "loading": "lazy"
    },
    "topic": {
      "id": "interface",
      "label": "Интерфейс · браузер"
    },
    "paragraphs": [
      "Превращает макеты в работающие страницы: пишет код интерфейса, показывает данные от API и настраивает действия пользователя.",
      "<strong>Вместе с тестировщиком:</strong> проверяет поведение кнопок и форм, ошибки на экране и работу страницы на разных размерах экрана.",
      "<strong>Как бывает в команде:</strong> на компьютере кнопка выглядит хорошо, а на телефоне перекрывает текст. Тестировщик показывает проблему, дизайнер уточняет макет, а фронтенд-разработчик исправляет отображение."
    ]
  },
  {
    "id": "tester",
    "title": "Тестировщик",
    "gender": "male",
    "photo": {
      "src": "img/cover/TST_step.png",
      "alt": "Проверка продукта",
      "className": "",
      "style": "",
      "loading": ""
    },
    "topic": {
      "id": "testing",
      "label": "Проверки · регресс"
    },
    "paragraphs": [
      "Изучает требования, готовит сценарии и данные, проверяет продукт, описывает дефекты и повторно проверяет исправления.",
      "<strong>Вместе с командой:</strong> заранее замечает неоднозначности и помогает понять, готова ли функция к выпуску.",
      "<strong>Как бывает в команде:</strong> большую функцию делят на части между тестировщиками. Один из них становится <strong>feature lead</strong>: держит в голове всю функцию, ходит на синхронизации и собирает общую картину, пока коллеги глубоко проверяют свои части."
    ]
  },
  {
    "id": "release-manager",
    "title": "Релиз-менеджер",
    "gender": "male",
    "photo": {
      "src": "img/cover/release-master.jpg",
      "alt": "Подготовка выпуска продукта",
      "className": "",
      "style": "",
      "loading": ""
    },
    "topic": {
      "id": "release",
      "label": "Релиз · выпуск"
    },
    "paragraphs": [
      "Координирует выпуск новой версии: согласует состав релиза, время развёртывания, проверки и план отката на случай проблемы.",
      "<strong>Вместе с тестировщиком:</strong> сверяет результаты проверок перед релизом и после него.",
      "<strong>Как бывает в команде:</strong> на утреннем <strong>дейли</strong> — короткой командной планёрке — напоминает, сколько времени осталось до релиза и какие задачи ещё не готовы. Со стороны может казаться, что он всех подгоняет, но ему важно увидеть риск заранее."
    ]
  },
  {
    "id": "project-manager",
    "title": "Менеджер проекта",
    "gender": "female",
    "photo": {
      "src": "img/cover/Team_QAtoDev.jpg",
      "alt": "Менеджер проекта в команде",
      "className": "stage-panel__team-crop",
      "style": "object-position: 100% 8%",
      "loading": "lazy"
    },
    "topic": {
      "id": "process",
      "label": "План · сроки"
    },
    "paragraphs": [
      "Помогает команде планировать работу: следит за сроками, зависимостями задач и договорённостями между участниками проекта.",
      "<strong>Вместе с тестировщиком:</strong> учитывает время на проверки и помогает заранее сообщить о риске, если задача задерживается.",
      "<strong>Как бывает в команде:</strong> одна команда ждёт API от другой, а срок уже близко. Менеджер проекта помогает согласовать новый план. Приоритеты продукта определяет владелец продукта, а сам выпуск координирует релиз-менеджер."
    ]
  },
  {
    "id": "devops",
    "title": "DevOps-инженер",
    "gender": "male",
    "photo": {
      "src": "img/cover/Team_QAtoDev.jpg",
      "alt": "DevOps-инженер в команде",
      "className": "stage-panel__team-crop",
      "style": "object-position: 75% 14%",
      "loading": "lazy"
    },
    "topic": {
      "id": "backend",
      "label": "Сборка · стенды"
    },
    "paragraphs": [
      "Помогает автоматически собирать и развёртывать приложение, настраивает окружения и наблюдение за работой системы. Конкретные задачи зависят от команды.",
      "<strong>Вместе с тестировщиком:</strong> выясняет, какая версия попала на тестовый стенд, доступны ли нужные сервисы и не связана ли ошибка с окружением.",
      "<strong>Как бывает в команде:</strong> проверка не проходит, хотя бэкенд-разработчик уже исправила код. DevOps-инженер помогает обнаружить, что на стенде ещё работает старая версия приложения."
    ]
  },
  {
    "id": "scrum-master",
    "title": "Scrum-мастер",
    "gender": "male",
    "photo": {
      "src": "img/cover/scrum-master.jpg",
      "alt": "Команда обсуждает работу над продуктом",
      "className": "",
      "style": "",
      "loading": ""
    },
    "topic": {
      "id": "process",
      "label": "Команда · процесс"
    },
    "paragraphs": [
      "Помогает команде замечать помехи и улучшать совместную работу. Может сопровождать несколько команд или совмещать эту роль с работой тестировщика либо релиз-менеджера; совмещение с владельцем продукта тоже встречается, но может привести к конфликту интересов.",
      "<strong>Как бывает в команде:</strong> предлагает на <strong>ретроспективе спринта</strong> записать на зелёных карточках, что удалось, а на красных — что мешало, и выбрать улучшение на следующий спринт. Иногда предлагает мозговой штурм. Когда релиз уже близко и все заняты, встречу лучше провести коротко и по делу — релиз-менеджер наверняка напомнит о сроках."
    ]
  }
];

  const escapeHtml = value => String(value ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const byId = new Map(roles.map(role => [role.id, role]));

  function panelHtml(role, index) {
    const attrs = [`src="${escapeHtml(role.photo.src)}"`, `alt="${escapeHtml(role.photo.alt)}"`];
    if (role.photo.className) attrs.push(`class="${escapeHtml(role.photo.className)}"`);
    if (role.photo.style) attrs.push(`style="${escapeHtml(role.photo.style)}"`);
    if (role.photo.loading) attrs.push(`loading="${escapeHtml(role.photo.loading)}"`);
    const paragraphs = role.paragraphs.map(text => `<p>${text}</p>`).join('');
    return `<article class="stage-panel${index === 0 ? ' is-active' : ''}" data-stage="${escapeHtml(role.id)}" role="tabpanel" data-gender="${escapeHtml(role.gender)}"><img ${attrs.join(' ')}><div class="stage-panel__heading"><h4>${escapeHtml(role.title)}</h4><span class="team-topic-chip" data-topic="${escapeHtml(role.topic.id)}">${escapeHtml(role.topic.label)}</span></div>${paragraphs}</article>`;
  }

  function mount(target = '#team-data') {
    const container = typeof target === 'string' ? document.querySelector(target) : target;
    if (!container) return document.getElementById('team');
    if (document.getElementById('team')) return document.getElementById('team');
    const section = document.createElement('section');
    section.id = 'team';
    section.className = 'article';
    section.hidden = true;
    section.innerHTML = `<div class="stage-details-frame"><div class="stage-details">${roles.map(panelHtml).join('')}</div></div>`;
    container.replaceWith(section);
    return section;
  }

  function roleForm(roleId, male, female) {
    const role = byId.get(roleId);
    return role && role.gender === 'female' ? female : male;
  }

  function plainText(html) {
    const area = document.createElement('div');
    area.innerHTML = html;
    return area.textContent || '';
  }

  window.QAToDevTeamRoles = { roles, byId, roleForm, mount, plainText };
})();
