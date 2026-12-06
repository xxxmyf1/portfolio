/* =========================================================
   Myf1.dev — общий скрипт для всех страниц
   ========================================================= */

const CONFIG = {
  /* Ваш Discord ID (ПКМ по себе в Discord → «Копировать ID пользователя»;
     сначала включите режим разработчика в настройках Discord).
     Чтобы статус показывался, зайдите на сервер https://discord.gg/lanyard —
     через него работает бесплатный API Lanyard.
     Пока поле пустое, плитка просто зовёт на ваш Discord-сервер. */
  discordUserId: '1253282387043946587',
};

document.documentElement.classList.add('js');

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Появление при прокрутке ---------- */
(() => {
  const items = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  items.forEach((el) => io.observe(el));
})();

/* ---------- Подсветка за курсором ---------- */
document.querySelectorAll('.glow').forEach((el) => {
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });
});

/* ---------- Хотбар навыков ---------- */
(() => {
  const hotbar = document.querySelector('.hotbar');
  if (!hotbar) return;

  const slots = [...hotbar.querySelectorAll('.slot')];
  const filled = slots.filter((s) => !s.classList.contains('slot-empty'));

  const tip = document.createElement('div');
  tip.className = 'mc-tooltip';
  tip.setAttribute('role', 'tooltip');
  tip.innerHTML = '<div class="mc-tooltip-title"></div><div class="mc-tooltip-desc"></div><div class="mc-tooltip-mod">Myf1.dev</div>';
  document.body.appendChild(tip);
  const tipTitle = tip.querySelector('.mc-tooltip-title');
  const tipDesc = tip.querySelector('.mc-tooltip-desc');

  function placeTip(x, y) {
    const pad = 12;
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    let left = x + pad;
    let top = y - h - pad;
    if (left + w > window.innerWidth - 8) left = x - w - pad;
    if (left < 8) left = 8;
    if (top < 8) top = y + pad * 2;
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  }

  function select(slot, point) {
    slots.forEach((s) => s.classList.toggle('is-selected', s === slot));
    tipTitle.textContent = slot.dataset.title;
    tipDesc.textContent = slot.dataset.desc;
    tip.classList.add('is-visible');
    if (point) {
      placeTip(point.x, point.y);
    } else {
      const r = slot.getBoundingClientRect();
      placeTip(r.left + r.width / 2, r.top);
    }
  }

  function hide() { tip.classList.remove('is-visible'); }

  filled.forEach((slot) => {
    slot.addEventListener('pointerenter', (e) => select(slot, { x: e.clientX, y: e.clientY }));
    slot.addEventListener('pointermove', (e) => placeTip(e.clientX, e.clientY));
    slot.addEventListener('pointerleave', hide);
    slot.addEventListener('focus', () => select(slot));
    slot.addEventListener('blur', hide);
    slot.addEventListener('click', () => select(slot));
  });

  window.addEventListener('scroll', hide, { passive: true });

  // Клавиши 1–9, как в игре
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return;
    const n = Number(e.key);
    if (n >= 1 && n <= 9) {
      const r = hotbar.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return; // хотбар не на экране
      const slot = slots[n - 1];
      if (slot.classList.contains('slot-empty')) {
        slots.forEach((s) => s.classList.toggle('is-selected', s === slot));
        hide();
      } else {
        select(slot);
      }
    }
  });
})();

/* ---------- Статус Discord (Lanyard) ---------- */
(() => {
  const box = document.querySelector('.discord-status');
  if (!box || !CONFIG.discordUserId) return;

  const nameEl = box.querySelector('.discord-name');
  const stateEl = box.querySelector('.discord-state');
  const avatarImg = box.querySelector('.discord-avatar img');

  const STATUS = {
    online: 'В сети',
    idle: 'Отошёл',
    dnd: 'Не беспокоить',
    offline: 'Не в сети',
  };

  async function update() {
    try {
      const res = await fetch(`https://api.lanyard.rest/v1/users/${CONFIG.discordUserId}`);
      const { success, data } = await res.json();
      if (!success) return;

      const u = data.discord_user;
      nameEl.textContent = u.global_name || u.username;
      if (u.avatar) {
        avatarImg.src = `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png?size=80`;
        avatarImg.classList.remove('pixel');
      }
      box.dataset.status = data.discord_status;

      let state = STATUS[data.discord_status] || '';
      const game = data.activities.find((a) => a.type === 0);
      if (data.listening_to_spotify && data.spotify) {
        state = `Слушает: ${data.spotify.song} — ${data.spotify.artist}`;
      } else if (game) {
        state = `Играет в ${game.name}`;
      }
      stateEl.textContent = state;
    } catch {
      /* нет сети или API недоступен — оставляем как есть */
    }
  }

  update();
  setInterval(update, 60_000);
})();
