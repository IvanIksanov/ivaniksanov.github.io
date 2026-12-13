// The snapshot contains plain text and a small set of formatting tokens, never widget HTML.
(() => {
  const section = document.getElementById('tg-links');
  const host = section.querySelector('#tg-preview-embed');
  const title = section.querySelector('#tg-preview-title');
  const original = section.querySelector('#tg-preview-link');
  const buttons = Array.from(section.querySelectorAll('[data-telegram-post]'));
  const dateFormat = new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function link(url, label) {
    const a = element('a', '', label);
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  }

  function image(path, alt, width, height) {
    const img = new Image(width, height);
    img.alt = alt;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.src = 'telegram-posts/' + path;
    return img;
  }

  function appendText(parent, tokens) {
    // Keep line breaks even when Telegram wraps them in inline formatting.
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      if (token === '\n') {
        const first = i;
        while (tokens[i + 1] === '\n') i++;
        if (tokens[first - 1]?.[0] === 'blockquote' || tokens[i + 1]?.[0] === 'blockquote') continue;
        if (parent.tagName === 'A') parent.append(' ');
        else if (i === first) parent.append(document.createElement('br'));
        else parent.append(element('span', 'tg-post-gap'));
        continue;
      }
      if (typeof token === 'string') {
        parent.append(token);
        continue;
      }
      const [tag, value, extra] = token;
      if (tag === 'emoji') {
        parent.append(image('emoji/' + value + '.webp', extra || 'Эмодзи', 20, 20));
      } else {
        const node = tag === 'a' ? link(extra) : element(tag === 'b' ? 'strong' : tag);
        appendText(node, value);
        parent.append(node);
      }
    }
  }

  function show(button) {
    const key = button.dataset.telegramPost;
    if (host.dataset.post === key) return;
    const post = qaTelegramPosts[key];
    title.textContent = button.dataset.title;
    original.href = button.dataset.telegramUrl;
    original.setAttribute('aria-label', 'Открыть пост «' + title.textContent + '» в Telegram');
    for (const item of buttons) {
      item.classList.toggle('is-active', item === button);
      item.setAttribute('aria-pressed', String(item === button));
    }
    host.dataset.post = key;
    if (!post) {
      host.textContent = 'Для этого поста пока доступна только ссылка на Telegram.';
      return;
    }

    const card = element('div', 'tg-post');
    const author = element('div', 'tg-post-author');
    author.append(image('avatar.jpg', '', 34, 34), 'QAtoDev | Тестирование');
    card.append(author);
    if (post.forwarded) {
      const [name, url] = post.forwarded;
      const source = element('div', 'tg-post-source', 'Переслано из ');
      source.append(url ? link(url, name) : name);
      card.append(source);
    }

    if (post.photos.length) {
      const gallery = element('div', 'tg-post-gallery');
      if (post.photos.length === 6) gallery.classList.add('tg-post-gallery-six');
      const id = key.split('/')[1];
      post.photos.forEach(([width, height], index) => {
        const file = id + '-' + index + '.jpg';
        const full = link('telegram-posts/' + file);
        const description = title.textContent + ', изображение ' + (index + 1) + ' из ' + post.photos.length;
        full.setAttribute('aria-label', 'Увеличить в новой вкладке. ' + description);
        full.append(image(file, description, width, height));
        gallery.append(full);
      });
      card.append(gallery);
    }
    if (post.document) {
      const [name, size] = post.document;
      const file = link(original.href);
      file.className = 'tg-post-document';
      file.append(element('strong', '', 'PDF'), element('span', '', name),
        element('small', '', size + ' · Открыть в Telegram ↗'));
      card.append(file);
    }

    const body = element('div', 'tg-post-body');
    appendText(body, post.body);
    const reactions = element('div', 'tg-post-reactions');
    for (const tokens of post.reactions) {
      const badge = element('span');
      appendText(badge, tokens);
      reactions.append(badge);
    }
    const meta = element('div', 'tg-post-meta');
    const time = element('time', '', dateFormat.format(new Date(post.date)));
    time.dateTime = post.date;
    meta.append(element('span', '', 'Просмотры · ' + post.views), time);
    card.append(body, reactions, meta);
    host.replaceChildren(card);
  }

  const panel = section.querySelector('.tg-preview-panel');
  const content = panel.querySelector('.tg-preview-content');
  const picker = section.querySelector('.tg-picker-grid');
  const mobile = matchMedia('(max-width: 599px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const storageKey = 'qatodev.telegram.selectedPost';
  let selected;
  let frame = 0;

  // Scroll only the picker. scrollIntoView would also move the entire page.
  function centerPosition(button, height = picker.clientHeight) {
    const horizontal = mobile.matches;
    const midpoint = horizontal
      ? button.offsetLeft + button.offsetWidth / 2
      : button.offsetTop + button.offsetHeight / 2;
    const size = horizontal ? picker.clientWidth : height;
    const extent = horizontal ? picker.scrollWidth : picker.scrollHeight;
    return Math.max(0, Math.min(extent - size, midpoint - size / 2));
  }

  function centerSelection(smooth = false) {
    const position = centerPosition(selected);
    picker.scrollTo({
      left: mobile.matches ? position : 0,
      top: mobile.matches ? 0 : position,
      behavior: smooth && !reducedMotion.matches ? 'smooth' : 'instant'
    });
  }

  function finishTransition() {
    cancelAnimationFrame(frame);
    frame = 0;
    panel.style.removeProperty('height');
  }

  let followSelection = false;
  function stopFollowing() { followSelection = false; }
  picker.addEventListener('wheel', stopFollowing, { passive: true });
  picker.addEventListener('pointerdown', stopFollowing);

  function select(button) {
    if (!selected || reducedMotion.matches) {
      finishTransition();
      selected = button;
      show(button);
      centerSelection();
      return;
    }

    // Freeze the outer row while the inner content takes its natural height.
    // Measuring with an auto-sized row would clamp scrollTop before the first frame.
    cancelAnimationFrame(frame);
    const from = panel.getBoundingClientRect().height;
    const inset = getComputedStyle(panel);
    const padding = parseFloat(inset.paddingTop) + parseFloat(inset.paddingBottom)
      + parseFloat(inset.borderTopWidth) + parseFloat(inset.borderBottomWidth);
    const scrollFrom = picker.scrollTop;
    const pickerHeight = picker.clientHeight;
    panel.style.height = from + 'px';
    selected = button;
    show(button);
    const to = content.getBoundingClientRect().height + padding;
    const target = centerPosition(button, pickerHeight + to - from);
    followSelection = !mobile.matches;
    if (mobile.matches) centerSelection(true);

    const distance = Math.max(Math.abs(to - from), followSelection ? Math.abs(target - scrollFrom) : 0);
    const duration = Math.min(640, 320 + distance * .35);
    let start;
    function step(now) {
      start ??= now;
      const t = Math.min(1, (now - start) / duration);
      const progress = t * t * (3 - 2 * t);
      panel.style.height = (from + (to - from) * progress) + 'px';
      if (followSelection) picker.scrollTop = scrollFrom + (target - scrollFrom) * progress;
      if (t < 1) frame = requestAnimationFrame(step);
      else finishTransition();
    }
    frame = requestAnimationFrame(step);
  }

  buttons.forEach(button => button.addEventListener('click', () => {
    select(button);
    try {
      localStorage.setItem(storageKey, button.dataset.telegramPost);
    } catch { /* The picker also works when storage is disabled. */ }
  }));

  let saved;
  try { saved = localStorage.getItem(storageKey); } catch { /* Use the default post. */ }
  select(buttons.find(button => button.dataset.telegramPost === saved && qaTelegramPosts[saved])
    || buttons.find(button => button.classList.contains('is-active')) || buttons[0]);

  // Height changes are already handled by step(). Never recenter on its last frame.
  let width = section.clientWidth;
  new ResizeObserver(() => {
    if (section.clientWidth === width) return;
    width = section.clientWidth;
    finishTransition();
    centerSelection();
  }).observe(section);
})();
