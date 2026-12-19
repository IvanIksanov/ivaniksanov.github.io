// One directory for all scrolling pages. Full-screen tools remain link destinations.
(() => {
  const mount = document.currentScript;
  if (!mount || document.getElementById('site-footer') || window.self !== window.top) return;

  const sections = [
    ['Обучение', [
      ['hwois.html', 'Кто такой тестировщик?'],
      ['roadmap.html', 'Roadmap'],
      ['roadmap-tests.html', 'Тесты по QA'],
      ['course.html?chapter=1', 'Клиент и сервер'],
      ['course.html?chapter=2', 'Микросервисы'],
      ['course.html?chapter=3', 'Инфраструктура'],
      ['course.html?chapter=4', 'Автотесты и нагрузка']
    ]],
    ['Практика', [
      ['practice.html', 'Все задания'],
      ['algorithms.html', 'Алгоритмы'],
      ['methodologies.html', 'Методологии'],
      ['swagger_api.html', 'API в Swagger'],
      ['loginSandbox.html', 'Форма входа'],
      ['pageBooks.html', 'Книжная полка'],
      ['flappy.html', 'Flappy Bird'],
      ['five-letters.html', 'Слова из 5 букв']
    ]],
    ['Собеседование', [
      ['resume.html', 'Конструктор резюме'],
      ['questions.html', 'Вопросы и ответы'],
      ['questions-map.html', 'Карта вопросов'],
      ['interview.html', 'Мок-собеседование']
    ]]
  ];

  // Telegram: Simple Icons (CC0). Setka: simplified mark based on https://setka.ru/brand.
  const footer = document.createElement('footer');
  footer.id = 'site-footer';
  footer.innerHTML = `
    <div class="sf-inner">
      <div class="sf-head">
        <a class="sf-brand" href="./" aria-label="QAtoDev, главная">
          <img src="img/QAtoDev_(Flappy_Bird_style).png" alt="" width="32" height="32">QAtoDev
        </a>
        <p>Песочница для тестировщиков. Изучайте теорию, решайте задачи и готовьтесь к собеседованиям.</p>
        <div class="sf-social">
          <a href="https://t.me/QAtoDev" target="_blank" rel="noopener noreferrer" aria-label="Telegram-канал QAtoDev" title="Telegram">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12a12 12 0 0 0 12-12A12 12 0 0 0 12 0zm4.962 7.224c.1-.002.321.023.465.14a.5.5 0 0 1 .171.325c.016.093.036.306.02.472c-.18 1.898-.962 6.502-1.36 8.627c-.168.9-.499 1.201-.82 1.23c-.696.065-1.225-.46-1.9-.902c-1.056-.693-1.653-1.124-2.678-1.8c-1.185-.78-.417-1.21.258-1.91c.177-.184 3.247-2.977 3.307-3.23c.007-.032.014-.15-.056-.212s-.174-.041-.249-.024q-.159.037-5.061 3.345q-.72.495-1.302.48c-.428-.008-1.252-.241-1.865-.44c-.752-.245-1.349-.374-1.297-.789q.04-.324.893-.663q5.247-2.286 6.998-3.014c3.332-1.386 4.025-1.627 4.476-1.635"/>
            </svg>
          </a>
          <a href="https://set.ki/channel/PJnPK69" target="_blank" rel="noopener noreferrer" aria-label="QAtoDev в Сетке" title="Сетка">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M5.2 2.2Q5.3 1.5 5.6 2.4L5.9 3.5C7 5 13.8 5 18.5 4.5L19 8.7Q15.6 9.1 12.5 10.1L17.3 10.6L17.9 14.7C15.3 14.7 12.9 16.3 10.9 16.8Q18.4 17.1 23.2 18.1L23.6 21.8Q23.6 22.4 23.1 22C20 20.1 8.4 20.3 1.1 20.7L.4 16.7Q4.8 15.6 8.8 13.3L2.9 14.2L1.7 10.3Q5.1 8.5 8.8 7.3C5.7 7.5 5.8 6.1 5.2 2.2Z"/>
            </svg>
          </a>
        </div>
      </div>
      <nav aria-label="Разделы QAtoDev">
        ${sections.map(([title, links]) => `
          <div class="sf-group">
            <h2>${title}</h2>
            <div class="sf-links">
              ${links.map(([href, text]) => `<a href="${href}">${text}</a>`).join('')}
            </div>
          </div>`).join('')}
        <div class="sf-group sf-docs">
          <h2>Документы</h2>
          <div class="sf-links">
            <a href="privacy-policy.html">Политика обработки данных</a>
            <a href="personal-data-consent.html">Согласие на обработку данных</a>
          </div>
        </div>
      </nav>
      <div class="sf-legal">© ${new Date().getFullYear()} QAtoDev</div>
    </div>`;

  mount.replaceWith(footer);
})();
