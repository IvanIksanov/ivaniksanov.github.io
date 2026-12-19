// Механика камеры для схем: сопротивление у границ, инерция жеста и плавный возврат.
// Формулы движения совпадают с картой вопросов; содержимое и допустимую область задаёт страница.
window.createMapMotion = function createMapMotion({
  viewport, canvas, getContentBounds, onChange, touchPanGain = 1, minScale = .7,
  maxScale = 1.6, zoomElasticity = 0, getOverview, shouldHandleWheel = () => true, use2d = false
}) {
  const camera = { x: 0, y: 0, scale: 1 };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  let frame = 0;
  let followFrame = 0;
  let followTarget = null;
  let settleTimer = 0;
  let wheelMotion = null;
  let pointerMotion = null;
  const pointers = new Map();
  let pinch = null;
  let zoomAnchor = null;
  let stepTarget = null;
  let dragged = false;
  let suppressClick = false;

  const minimumScale = () => getOverview ? getOverview().scale : minScale;
  function gestureScale(value) {
    const min = minimumScale();
    const edge = clamp(value, min, maxScale);
    // Натяжение пропорционально границе, в том числе на маленькой карте телефона.
    if (!zoomElasticity || reduced.matches || value === edge) return edge;
    return resist(value, min, maxScale, edge * zoomElasticity);
  }
  function anchoredScale(from, scale, point) {
    return {
      x: point.x - (point.x - from.x) * scale / from.scale,
      y: point.y - (point.y - from.y) * scale / from.scale,
      scale
    };
  }
  function bounds(scale = camera.scale) {
    const box = getContentBounds();
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    const contentWidth = (box.right - box.left) * scale;
    const contentHeight = (box.bottom - box.top) * scale;
    const centeredX = width / 2 - (box.left + box.right) * scale / 2;
    const centeredY = height / 2 - (box.top + box.bottom) * scale / 2;
    // At the overview limit, keep the full diagram above any overlaid controls.
    const overview = getOverview?.();
    if (overview && !overview.freePan && scale <= overview.scale) {
      return { x: [centeredX, centeredX], y: [overview.y, overview.y], overshootX: 24, overshootY: 24 };
    }
    const x = contentWidth <= width ? [centeredX - Math.min(180, width * .32), centeredX + Math.min(180, width * .32)]
      : [width / 2 - box.right * scale - 80, width / 2 - box.left * scale + 80];
    const y = contentHeight <= height ? [centeredY - Math.min(200, height * .27), centeredY + Math.min(200, height * .27)]
      : [height / 2 - box.bottom * scale - 60, height / 2 - box.top * scale + 60];
    return { x, y, overshootX: Math.max(1, Math.min(width * .45, contentWidth * .9)), overshootY: Math.max(1, Math.min(height * .45, contentHeight * .9)) };
  }
  function resist(value, min, max, overshoot) {
    const edge = clamp(value, min, max);
    const distance = value - edge;
    return edge + distance / (1 + Math.abs(distance) / overshoot);
  }
  function unresist(value, min, max, overshoot) {
    const edge = clamp(value, min, max);
    const distance = value - edge;
    if (!distance) return value;
    const fraction = Math.min(Math.abs(distance) / overshoot, 1 - 1e-6);
    return edge + distance / (1 - fraction);
  }
  function draw() {
    canvas.style.transform = use2d
      ? `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})`
      : `translate3d(${camera.x}px, ${camera.y}px, 0) scale(${camera.scale})`;
    onChange?.();
  }
  function stop() {
    cancelAnimationFrame(frame);
    cancelAnimationFrame(followFrame);
    frame = followFrame = 0;
    followTarget = null;
    stepTarget = null;
    clearTimeout(settleTimer);
  }
  function animateTo(target, duration = 520, onFinish) {
    stop();
    if (reduced.matches) { Object.assign(camera, target); draw(); onFinish?.(); return; }
    const start = { ...camera };
    const startAt = performance.now();
    function tick(now) {
      const t = clamp((now - startAt) / duration, 0, 1);
      const ease = (1 - Math.cos(Math.PI * t)) / 2;
      camera.x = start.x + (target.x - start.x) * ease;
      camera.y = start.y + (target.y - start.y) * ease;
      camera.scale = start.scale + (target.scale - start.scale) * ease;
      draw();
      if (t < 1) frame = requestAnimationFrame(tick);
      else { frame = 0; onFinish?.(); }
    }
    frame = requestAnimationFrame(tick);
  }
  function settle(delay = 0) {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      const scale = clamp(camera.scale, minimumScale(), maxScale);
      const limit = bounds(scale);
      const target = scale !== camera.scale && zoomAnchor
        ? anchoredScale(camera, scale, zoomAnchor) : { ...camera, scale };
      target.x = clamp(target.x, ...limit.x);
      target.y = clamp(target.y, ...limit.y);
      if (scale !== camera.scale) animateTo(target, 290);
      else if (Math.hypot(target.x - camera.x, target.y - camera.y) > .25) animateTo(target);
    }, delay);
  }
  function focus(x, y, smooth = true, targetScale = camera.scale) {
    const scale = clamp(targetScale, minimumScale(), maxScale);
    const limit = bounds(scale);
    const target = {
      x: clamp(viewport.clientWidth / 2 - x * scale, ...limit.x),
      y: clamp(viewport.clientHeight / 2 - y * scale, ...limit.y),
      scale
    };
    if (smooth) animateTo(target);
    else { stop(); Object.assign(camera, target); draw(); }
  }
  function restore(saved) {
    stop();
    if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
      camera.x = saved.x;
      camera.y = saved.y;
      camera.scale = clamp(saved.scale || 1, minimumScale(), maxScale);
      const limit = bounds();
      camera.x = clamp(camera.x, ...limit.x);
      camera.y = clamp(camera.y, ...limit.y);
      draw();
    }
  }
  function snapshot() { return { ...camera }; }
  function zoomBy(factor) {
    const from = stepTarget || camera;
    const scale = gestureScale(clamp(from.scale, minimumScale(), maxScale) * factor);
    zoomAnchor = { x: viewport.clientWidth / 2, y: viewport.clientHeight / 2 };
    const target = anchoredScale(from, scale, zoomAnchor);
    const limit = bounds(scale);
    target.x = clamp(target.x, ...limit.x);
    target.y = clamp(target.y, ...limit.y);
    animateTo(target, 170, () => {
      stepTarget = null;
      settle();
    });
    if (!reduced.matches) stepTarget = target;
  }
  function zoom(delta, point) {
    zoomAnchor = point;
    const next = gestureScale(camera.scale * Math.exp(clamp(-delta * .008, -10, 10)));
    Object.assign(camera, anchoredScale(camera, next, point));
    const limit = bounds();
    camera.x = resist(camera.x, ...limit.x, limit.overshootX);
    camera.y = resist(camera.y, ...limit.y, limit.overshootY);
    draw();
    settle(zoomElasticity ? 110 : 180);
  }
  function follow(now) {
    if (!followTarget) return;
    const ease = 1 - Math.exp(-Math.min(now - (follow.previous || now), 34) / 190);
    follow.previous = now;
    camera.x += (followTarget.x - camera.x) * ease;
    camera.y += (followTarget.y - camera.y) * ease;
    draw();
    if (Math.hypot(followTarget.x - camera.x, followTarget.y - camera.y) > .3) followFrame = requestAnimationFrame(follow);
    else { Object.assign(camera, followTarget); followTarget = null; followFrame = 0; draw(); }
  }
  function move(dx, dy, smooth = false) {
    const limit = bounds();
    const origin = followTarget || camera;
    const next = { x: resist(unresist(origin.x, ...limit.x, limit.overshootX) + dx, ...limit.x, limit.overshootX),
      y: resist(unresist(origin.y, ...limit.y, limit.overshootY) + dy, ...limit.y, limit.overshootY) };
    if (smooth && !reduced.matches) {
      followTarget = next;
      if (!followFrame) { follow.previous = performance.now(); followFrame = requestAnimationFrame(follow); }
    } else { camera.x = next.x; camera.y = next.y; draw(); }
  }
  function coast(vx, vy) {
    const speed = Math.hypot(vx, vy);
    if (speed < .12 || reduced.matches) { settle(); return; }
    const distance = Math.min(65, speed * 75);
    const limit = bounds();
    const target = {
      x: resist(unresist(camera.x, ...limit.x, limit.overshootX) + vx / speed * distance, ...limit.x, limit.overshootX),
      y: resist(unresist(camera.y, ...limit.y, limit.overshootY) + vy / speed * distance, ...limit.y, limit.overshootY),
      scale: camera.scale
    };
    animateTo(target, 210);
    settle(245);
  }
  viewport.addEventListener('pointerdown', event => {
    if (event.target.closest('input, textarea, select')) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    stop();
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch = { camera: { ...camera }, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, distance: Math.hypot(a.x - b.x, a.y - b.y) };
      pointerMotion = null;
      dragged = true;
      viewport.classList.add('is-dragging');
      return;
    }
    pointerMotion = { x: event.clientX, y: event.clientY, at: performance.now(), vx: 0, vy: 0, travel: 0 };
    dragged = false;
  });
  viewport.addEventListener('pointermove', event => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pinch && pointers.size > 1) {
      const [a, b] = [...pointers.values()];
      const scale = gestureScale(pinch.camera.scale * Math.hypot(a.x - b.x, a.y - b.y) / Math.max(pinch.distance, 1));
      const rect = viewport.getBoundingClientRect();
      const x = (a.x + b.x) / 2 - rect.left;
      const y = (a.y + b.y) / 2 - rect.top;
      zoomAnchor = { x, y };
      camera.scale = scale;
      camera.x = x - (pinch.x - rect.left - pinch.camera.x) * scale / pinch.camera.scale;
      camera.y = y - (pinch.y - rect.top - pinch.camera.y) * scale / pinch.camera.scale;
      const limit = bounds();
      camera.x = resist(camera.x, ...limit.x, limit.overshootX);
      camera.y = resist(camera.y, ...limit.y, limit.overshootY);
      draw();
      return;
    }
    if (!pointerMotion) return;
    const dx = event.clientX - pointerMotion.x;
    const dy = event.clientY - pointerMotion.y;
    if (!dragged && Math.hypot(dx, dy) < 4) return;
    dragged = true;
    if (!viewport.hasPointerCapture(event.pointerId)) viewport.setPointerCapture(event.pointerId);
    viewport.classList.add('is-dragging');
    const now = performance.now();
    const elapsed = Math.max(now - pointerMotion.at, 1);
    pointerMotion.vx = pointerMotion.vx * .45 + dx / elapsed * .55;
    pointerMotion.vy = pointerMotion.vy * .45 + dy / elapsed * .55;
    pointerMotion.travel += Math.hypot(dx, dy);
    pointerMotion.x = event.clientX; pointerMotion.y = event.clientY; pointerMotion.at = now;
    const isTouch = event.pointerType === 'touch';
    move(dx * (isTouch ? touchPanGain : 1), dy * (isTouch ? touchPanGain : 1), !isTouch && event.pointerType !== 'mouse');
  });
  function release(event) {
    if (!pointers.delete(event.pointerId)) return;
    if (pinch) {
      pinch = null;
      if (pointers.size === 1 && getOverview?.().freePan) {
        const [point] = pointers.values();
        pointerMotion = { ...point, at: performance.now(), vx: 0, vy: 0, travel: 0 };
        dragged = true;
        return;
      }
      pointerMotion = null;
      viewport.classList.remove('is-dragging');
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 120);
      settle();
      return;
    }
    if (!pointerMotion) return;
    viewport.classList.remove('is-dragging');
    cancelAnimationFrame(followFrame); followFrame = 0; followTarget = null;
    if (dragged) {
      suppressClick = true;
      settle(zoomElasticity || pointerMotion.travel >= 180 ? 0 : 850);
      setTimeout(() => { suppressClick = false; }, 120);
    }
    pointerMotion = null;
    dragged = false;
  }
  viewport.addEventListener('pointerup', release);
  viewport.addEventListener('pointercancel', release);
  viewport.addEventListener('click', event => { if (suppressClick) { event.preventDefault(); event.stopPropagation(); suppressClick = false; } }, true);
  viewport.addEventListener('wheel', event => {
    if (!shouldHandleWheel(event)) return;
    event.preventDefault();
    if (pointerMotion || pinch) return;
    if (event.ctrlKey || event.metaKey) {
      stop();
      const rect = viewport.getBoundingClientRect();
      zoom(event.deltaY, { x: event.clientX - rect.left, y: event.clientY - rect.top });
      return;
    }
    if (zoomElasticity && frame) stop();
    const now = performance.now();
    if (!wheelMotion || now - wheelMotion.at > 240) wheelMotion = { at: now, vx: 0, vy: 0, travel: 0 };
    const elapsed = Math.max(12, now - wheelMotion.at);
    wheelMotion.vx = wheelMotion.vx * .55 - event.deltaX / elapsed * .45;
    wheelMotion.vy = wheelMotion.vy * .55 - event.deltaY / elapsed * .45;
    wheelMotion.travel += Math.hypot(event.deltaX, event.deltaY);
    wheelMotion.at = now;
    move(-event.deltaX, -event.deltaY, true);
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      cancelAnimationFrame(followFrame); followFrame = 0; followTarget = null;
      wheelMotion = null;
      settle();
    }, 180);
  }, { passive: false });
  return { focus, restore, snapshot, settle, stop, zoomBy };
};
