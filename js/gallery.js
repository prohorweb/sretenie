/* Галерея: список альбомов, карусель на главной и сетка на странице «Галерея». Без библиотек.
   Чтобы добавить альбом, допишите объект в GALLERY_ALBUMS (порядок в списке — порядок на странице).
   Поля: id, title; по желанию trunc ('mid' — обрыв посреди слова, 'word' — после целого слова: к названию добавится [уточнить]),
   cover (путь к обложке), alt, count (число снимков), note (подпись под названием).
   Если cover нет — карточка с надписью «фото будет добавлено».
   Если count нет — выводится «фотографий [уточнить]».
   Один и тот же список — в карусели на главной и на странице gallery.html. */
(function () {
  var GALLERY_ALBUMS = [
{
      id: 'a06',
      title: 'ПАСХА 2026',
      count: 89,
      cover: 'img/gallery/06.webp',
      alt: 'ПАСХА 2026'
    },
{
      id: 'a07',
      title: 'Сретение 2026',
      count: 27,
      cover: 'img/gallery/07.webp',
      alt: 'Сретение 2026'
    },
{
      id: 'a16',
      title: 'ПАСХА 2025',
      count: 96,
      cover: 'img/gallery/16.webp',
      alt: 'ПАСХА 2025'
    },
{
      id: 'a17',
      title: 'Сретение 2025',
      count: 36,
      cover: 'img/gallery/17.webp',
      alt: 'Сретение 2025'
    },
{
      id: 'a19',
      title: 'Богоявление 2025',
      count: 43,
      cover: 'img/gallery/19.webp',
      alt: 'Богоявление 2025'
    },
{
      id: 'a21',
      title: 'Рождество Богородицы 2024',
      count: 21,
      cover: 'img/gallery/21.webp',
      alt: 'Рождество Богородицы 2024'
    },
{
      id: 'a25',
      title: 'ПАСХА 2024',
      count: 82,
      cover: 'img/gallery/25.webp',
      alt: 'ПАСХА 2024'
    },
{
      id: 'a26',
      title: 'Богоявление 2024',
      count: 20,
      cover: 'img/gallery/26.webp',
      alt: 'Богоявление 2024'
    },
{
      id: 'a32',
      title: 'Соборное служение',
      count: 54,
      cover: 'img/gallery/32.webp',
      alt: 'Соборное служение'
    },
{
      id: 'a34',
      title: 'Великий Пяток 2023 г',
      count: 16,
      cover: 'img/gallery/34.webp',
      alt: 'Великий Пяток 2023 г'
    },
{
      id: 'a35',
      title: 'Сретение, 2023 год',
      count: 25,
      cover: 'img/gallery/35.webp',
      alt: 'Сретение, 2023 год'
    },
{
      id: 'a36',
      title: 'Крестный ход 2022',
      count: 18,
      cover: 'img/gallery/36.webp',
      alt: 'Крестный ход 2022'
    }
  ];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function photoWord(n) {
    var n10 = n % 10, n100 = n % 100;
    if (n100 >= 11 && n100 <= 14) return 'фотографий';
    if (n10 === 1) return 'фотография';
    if (n10 >= 2 && n10 <= 4) return 'фотографии';
    return 'фотографий';
  }

  function titleHTML(a) {
    var t = esc(a.title);
    if (a.trunc === 'word') t += '\u00a0';
    if (a.trunc) t += '<mark class="todo">[уточнить]</mark>';
    return t;
  }

  function cardHTML(a) {
    var im;
    if (a.cover) {
      im = '<div class="im"><img src="' + esc(a.cover) + '" alt="' + esc(a.alt || a.title) + '" loading="lazy"' +
        (a.pos ? ' style="object-position:' + esc(a.pos) + '"' : '') + '></div>';
    } else {
      im = '<div class="im"><div class="ph"><svg aria-hidden="true" style="color:#B8914A"><use href="#emb"></use></svg>фото будет добавлено</div></div>';
    }
    var note = a.note ? '<span class="cap">' + a.note + '</span>' : '';
    var count;
    if (a.count != null && a.count !== '') {
      var n = Number(a.count);
      count = '<span class="n">' + esc(String(n)) + '\u00a0' + photoWord(n) + '</span>';
    } else {
      count = '<span class="n">фотографий <mark class="todo">[уточнить]</mark></span>';
    }
    return '<a class="alb" href="#" data-soon title="Страница появится позже">' +
      im + '<b>' + titleHTML(a) + '</b>' + note + count + '</a>';
  }

  function prefersReduced() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function enableSwipe(el, onPrev, onNext) {
    var x0 = null, y0 = null, axis = null;
    el.addEventListener('dragstart', function (e) { e.preventDefault(); });
    el.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      x0 = e.clientX; y0 = e.clientY; axis = null;
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
    });
    el.addEventListener('pointermove', function (e) {
      if (x0 == null) return;
      var dx = e.clientX - x0, dy = e.clientY - y0;
      if (axis == null && Math.abs(dx) + Math.abs(dy) > 10) {
        axis = Math.abs(dx) > Math.abs(dy) ? 'h' : 'v';
      }
      if (axis === 'h') e.preventDefault();
    });
    function end(e) {
      if (x0 == null) return;
      var dx = (e.clientX || 0) - x0;
      if (axis === 'h' && Math.abs(dx) > 40) {
        if (dx < 0) onNext(); else onPrev();
      }
      x0 = null; axis = null;
    }
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', function () { x0 = null; axis = null; });
  }

  function fill(container, asListItems, limit) {
    if (!container) return;
    var list = GALLERY_ALBUMS;
    if (limit != null) list = list.slice(0, limit);
    var html = list.map(function (a) {
      var inner = cardHTML(a);
      return asListItems ? '<li class="gals-item" data-id="' + esc(a.id) + '">' + inner + '</li>' : inner;
    }).join('');
    container.innerHTML = html;
  }

  var grid = document.getElementById('gallery-all');
  if (grid) fill(grid, false);

  (function initCarousel() {
    var box = document.querySelector('#albums .gals');
    if (!box) return;
    var track = box.querySelector('.gals-track');
    var prev = box.querySelector('.arr.prev');
    var next = box.querySelector('.arr.next');
    var viewport = box.querySelector('.gals-viewport');
    fill(track, true);
    var items = [].slice.call(track.querySelectorAll('.gals-item'));
    var i = 0, vis = 4, gap = 24;
    if (!items.length) return;

    items.forEach(function (it) {
      var a = it.querySelector('a');
      if (a) a.setAttribute('draggable', 'false');
    });

    function visibleCount() {
      if (window.matchMedia('(max-width:640px)').matches) return 1;
      if (window.matchMedia('(max-width:1099px)').matches) return 2;
      return 4;
    }
    function currentGap() { return vis === 1 ? 16 : 24; }
    function peekPx() { return vis === 1 ? 56 : 0; }
    function maxIndex() { return Math.max(0, items.length - vis); }

    function apply() {
      var first = items[0];
      var step = first ? first.getBoundingClientRect().width + gap : 0;
      track.style.transform = 'translateX(' + (-i * step) + 'px)';
      if (prefersReduced()) track.style.transition = 'none';
      prev.disabled = i <= 0;
      next.disabled = i >= maxIndex();
      items.forEach(function (it, k) {
        var on = k >= i && k < i + vis;
        it.querySelectorAll('b, span').forEach(function (el) {
          if (vis === 1) el.style.visibility = on ? '' : 'hidden';
          else el.style.visibility = '';
        });
      });
    }

    function layout() {
      vis = visibleCount();
      gap = currentGap();
      var w = viewport.clientWidth;
      var peek = peekPx();
      var iw = (w - peek - gap * (vis - 1)) / vis;
      track.style.gap = gap + 'px';
      items.forEach(function (it) {
        it.style.flex = '0 0 ' + iw + 'px';
        it.style.width = iw + 'px';
      });
      if (i > maxIndex()) i = maxIndex();
      apply();
    }

    function go(to) {
      i = Math.max(0, Math.min(maxIndex(), to));
      apply();
    }

    prev.addEventListener('click', function () { go(i - 1); });
    next.addEventListener('click', function () { go(i + 1); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); }
      else if (e.key === 'Home') { e.preventDefault(); go(0); }
      else if (e.key === 'End') { e.preventDefault(); go(maxIndex()); }
    });
    if (!box.hasAttribute('tabindex')) box.setAttribute('tabindex', '0');
    enableSwipe(viewport, function () { go(i - 1); }, function () { go(i + 1); });
    window.addEventListener('resize', layout);
    layout();
  })();
})();
