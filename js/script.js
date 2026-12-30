(() => {
  document.body.insertAdjacentHTML(
    'beforeend',
    '<div id="progress" aria-hidden="true"></div><button id="top-btn" type="button" aria-label="Back to top" hidden>↑</button>'
  );

  const bar = document.getElementById('progress');
  const up = document.getElementById('top-btn');
  const links = [...document.querySelectorAll('nav div a')];

  const onScroll = () => {
    const docHeight = document.documentElement.scrollHeight;
    const max = docHeight - innerHeight;
    bar.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + '%';
    up.hidden = scrollY < 600;

    const atBottom = scrollY + innerHeight >= docHeight - 40;
    let active = null;
    if (atBottom && links.length) {
      active = links[links.length - 1];
    } else {
      for (const a of links) {
        const target = a.hash ? document.querySelector(a.hash) : null;
        if (!target) continue;
        const r = target.getBoundingClientRect();
        if (r.top < innerHeight / 2 && r.bottom > innerHeight / 2) {
          active = a;
          break;
        }
      }
    }

    links.forEach(a => {
      if (a === active) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  };

  let queued = false;
  addEventListener(
    'scroll',
    () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          onScroll();
        });
      }
    },
    { passive: true }
  );
  onScroll();

  up.onclick = () => scrollTo({ top: 0 });

  // Project category filters driven by data-category attributes
  const grid = document.querySelector('#work .grid');
  const cards = [...grid.children];
  const row = document.createElement('div');
  row.className = 'filters';
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', 'Filter projects by category');

  ['All', 'School', 'Business'].forEach(label => {
    const b = document.createElement('button');
    const key = label.toLowerCase();
    b.type = 'button';
    b.textContent = label;
    b.setAttribute('aria-pressed', key === 'all');
    b.onclick = () => {
      row.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
      grid.classList.toggle('filtered', key !== 'all');
      cards.forEach(c => {
        c.hidden = key !== 'all' && (c.dataset.category || '').toLowerCase() !== key;
        c.classList.add('in');
      });
    };
    row.append(b);
  });
  grid.before(row);
})();

// Light and dark mode: saved choice first, then device preference
let accentColor = '#4ade80';
const updateAccent = () => {
  accentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#4ade80';
};

(() => {
  const root = document.documentElement;
  const btn = document.createElement('button');
  const sun =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/></svg>';
  const moon =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/></svg>';
  const mql = matchMedia('(prefers-color-scheme: light)');

  const getSaved = () => {
    try {
      return localStorage.getItem('theme');
    } catch (e) {
      return null;
    }
  };

  const set = t => {
    root.dataset.theme = t;
    btn.innerHTML = t === 'light' ? moon : sun;
    btn.setAttribute('aria-label', 'Switch to ' + (t === 'light' ? 'dark' : 'light') + ' mode');
    updateAccent();
  };

  btn.id = 'theme-btn';
  btn.type = 'button';
  btn.onclick = () => {
    const t = root.dataset.theme === 'light' ? 'dark' : 'light';
    set(t);
    try {
      localStorage.setItem('theme', t);
    } catch (e) {}
  };

  mql.addEventListener('change', e => {
    if (!getSaved()) set(e.matches ? 'light' : 'dark');
  });

  set(getSaved() || root.dataset.theme || (mql.matches ? 'light' : 'dark'));
  document.querySelector('nav div').append(btn);
})();

// Cursor follower, lit card edges, and 3D tilt (mouse only)
if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
  const allowMotion = matchMedia('(prefers-reduced-motion:no-preference)').matches;

  // Single pointermove handler per card/tile for both edge glow and 3D tilt
  document.querySelectorAll('#work .card, #inside .tile').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', px * 100 + '%');
      c.style.setProperty('--my', py * 100 + '%');
      if (allowMotion) {
        const x = px - 0.5;
        const y = py - 0.5;
        c.style.transform = `perspective(1000px) rotateX(${-y * 9}deg) rotateY(${x * 11}deg) translateY(-6px)`;
      }
    });
    if (allowMotion) {
      c.addEventListener('pointerleave', () => {
        c.style.transform = '';
      });
    }
  });

  const contact = document.getElementById('contact');
  if (contact) {
    contact.addEventListener('pointermove', e => {
      const r = contact.getBoundingClientRect();
      contact.style.setProperty('--mx', ((e.clientX - r.left) / r.width) * 100 + '%');
      contact.style.setProperty('--my', ((e.clientY - r.top) / r.height) * 100 + '%');
    });
  }

  if (allowMotion) {
    const hero = document.querySelector('.hero');
    addEventListener(
      'pointermove',
      e => {
        if (scrollY > innerHeight) return;
        hero.style.setProperty('--ry', (e.clientX / innerWidth - 0.5) * 24 + 'deg');
        hero.style.setProperty('--rx', (0.5 - e.clientY / innerHeight) * 18 + 'deg');
      },
      { passive: true }
    );

    document.body.insertAdjacentHTML('beforeend', '<canvas id="cur-dust" aria-hidden="true"></canvas>');
    const cv = document.getElementById('cur-dust');
    const ctx = cv.getContext('2d');
    let bits = [];
    let raf = 0;

    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      cv.width = innerWidth * d;
      cv.height = innerHeight * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    size();
    addEventListener('resize', size);

    const add = (x, y, n, speed) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283;
        const v = Math.random() * speed;
        bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 0.8 + Math.random(), life: 1 });
      }
      if (bits.length > 60) bits.splice(0, bits.length - 60);
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const tick = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.fillStyle = accentColor;
      bits = bits.filter(p => (p.life -= 0.035) > 0);
      bits.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        ctx.globalAlpha = p.life * 0.45;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * p.life, 0, 6.283);
        ctx.fill();
      });
      raf = bits.length ? requestAnimationFrame(tick) : 0;
    };

    let last = 0;
    addEventListener(
      'pointermove',
      e => {
        if (e.timeStamp - last < 28) return;
        last = e.timeStamp;
        add(e.clientX, e.clientY, 1, 0.45);
      },
      { passive: true }
    );
  }
}

// Reveal sections once as they enter the viewport (excluding above-the-fold .hero)
if ('IntersectionObserver' in window) {
  const show = new IntersectionObserver(
    entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          show.unobserve(e.target);
        }
      });
    },
    { threshold: 0.08 }
  );

  document
    .querySelectorAll('h2, #work .eyebrow, #inside .eyebrow, .sub, #about .lead, .card, .tile')
    .forEach((el, i) => {
      el.style.setProperty('--d', (i % 3) * 0.05 + 's');
      el.classList.add('reveal');
      show.observe(el);
    });
} else {
  document
    .querySelectorAll('h2, #work .eyebrow, #inside .eyebrow, .sub, #about .lead, .card, .tile')
    .forEach(el => el.classList.add('in'));
}

// Interactive project tour modal
(() => {
  const d = document.getElementById('tour');
  const $ = id => document.getElementById('t-' + id);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let list = [];
  let info = {};
  let i = 0;
  let timers = [];
  let playing = false;
  let at = [50, 50];

  const stop = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const restart = (el, cls) => {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  };
  const move = (el, x, y) => {
    el.style.translate = x + '% ' + y + '%';
  };

  // Scene 0 is the opening title; list.length + 1 is the end card
  async function show(n) {
    stop();
    const end = list.length + 1;
    i = Math.max(0, Math.min(n, end));
    const isCard = i === 0 || i === end;
    const cam = $('cam');
    const cur = $('cur');

    $('prev').disabled = i <= 0;
    $('next').disabled = i >= end;
    $('card').classList.toggle('on', isCard);
    $('fill').style.width = (i / end) * 100 + '%';
    cur.className = '';

    if (isCard) {
      $('cap').textContent = '';
      $('kick').textContent = i ? 'Ready when you are' : 'Introducing';
      $('big').textContent = info.name;
      $('sub').textContent = i ? 'Press “Try it live” to use it yourself.' : info.line;
      restart($('card'), 'go');
      if (!i) $('img').src = list[0].src;
      if (playing && !i) later(() => show(1), 2600);
      if (i === end) {
        playing = false;
        $('play').textContent = 'Replay';
      }
      return;
    }

    const s = list[i - 1];
    const me = i;
    const im = $('img');
    cam.style.transition = 'none';
    cam.style.scale = 1;
    im.src = s.src;
    im.alt = s.alt;
    try {
      await im.decode();
    } catch (e) {}
    if (me !== i || !d.open) return;

    $('cap').textContent = s.alt;
    restart($('cap'), 'go');
    restart(im, 'go');
    void cam.offsetWidth;
    cam.style.transition = '';

    const x = +s.dataset.x;
    const y = +s.dataset.y;
    const has = !!s.dataset.x;
    move(cur, ...at);
    if (has) {
      cam.style.transformOrigin = x + '% ' + y + '%';
      later(() => {
        cur.className = 'on';
        move(cur, x, y);
        at = [x, y];
      }, 500);
      later(() => {
        if (!calm) cam.style.scale = 1.35;
      }, 900);
      later(() => {
        cur.className = 'on tap';
      }, 2300);
    } else if (!calm) {
      later(() => {
        cam.style.transformOrigin = '50% 30%';
        cam.style.scale = 1.12;
      }, 300);
    }
    if (playing) later(() => show(i + 1), 3500);
  }

  function setPlaying(on) {
    playing = on;
    if (!on) {
      stop();
      $('play').textContent = 'Play';
      return;
    }
    $('play').textContent = 'Pause';
    if (i === list.length + 1) {
      i = 0;
      show(0);
    } else {
      later(() => show(i + 1), i === 0 ? 1500 : 2200);
    }
  }

  document.querySelectorAll('#inside .tile').forEach((tile, k) => {
    const t = document.querySelectorAll('template.tour')[k];
    if (!t) return;
    const heading = tile.querySelector('h3');
    const name = heading.textContent;
    const line = tile.querySelector('.cap p:last-child').textContent;
    const tag = tile.querySelector('.tag').textContent;

    const watch = document.createElement('span');
    watch.className = 'watch';
    watch.id = 'tile-w-' + k;
    watch.textContent = '▶ Watch the ad';
    heading.id = 'tile-h-' + k;
    tile.querySelector('.cap').append(watch);

    tile.tabIndex = 0;
    tile.setAttribute('role', 'button');
    tile.setAttribute('aria-labelledby', `${heading.id} ${watch.id}`);

    const open = () => {
      list = [...t.content.querySelectorAll('img')];
      info = { name, line };
      i = 0;
      at = [50, 60];
      d.style.setProperty('--tone', tile.style.getPropertyValue('--tone'));
      $('shot').classList.toggle('phone', t.dataset.device === 'phone');
      $('title').textContent = tag;
      $('link').href = t.dataset.url;
      d.showModal();
      playing = !calm;
      $('play').textContent = playing ? 'Pause' : 'Play';
      show(0);
    };

    tile.addEventListener('click', open);
    tile.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });

  $('close').onclick = () => d.close();
  d.addEventListener('close', stop);
  d.addEventListener('click', e => {
    if (e.target === d) d.close();
  });
  $('prev').onclick = () => show(i - 1);
  $('next').onclick = () => show(i + 1);
  $('play').onclick = () => {
    if (i === list.length + 1) setPlaying(true);
    else setPlaying(!playing);
  };
})();
