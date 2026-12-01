/* Издательство: слайдер «Новинки» и карусель «Избранные издания». Без библиотек. */
(function () {
  var root = document.getElementById('pub');
  if (!root) return;

  /*
    Состав «Избранных изданий».
    Укажите id изданий в нужном порядке (id совпадает с data-id в разметке).
    Если массив не пуст, он задаёт и состав, и порядок.
    Если массив пуст [], в карусель войдут элементы с атрибутом data-featured
    в том порядке, в каком они стоят в разметке.
    Чтобы убрать издание из избранных: удалите его id из списка
    (или снимите data-featured, если список пуст).
  */
  var PUB_FEATURED = ['trudy', 'teologia', 'statyi', 'ed4', 'ed5', 'ed6', 'ed7', 'ed8'];

  function prefersReduced() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function enableSwipe(el, onPrev, onNext) {
    var x0 = null, y0 = null, axis = null, pid = null;
    el.addEventListener('dragstart', function (e) { e.preventDefault(); });
    el.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      x0 = e.clientX; y0 = e.clientY; axis = null; pid = e.pointerId;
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
      x0 = null; axis = null; pid = null;
    }
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', function () { x0 = null; axis = null; pid = null; });
  }

  /* Подложка «Новинки» 5a: из обложки (img или клон заглушки). */
  function initCoverBackdrop(slide) {
    var back = slide.querySelector('.back');
    if (!back) return;
    var pic = back.querySelector('.pic');
    if (!pic) {
      pic = document.createElement('div');
      pic.className = 'pic';
      back.appendChild(pic);
    }
    pic.innerHTML = '';
    pic.classList.remove('from-img');
    var cover = slide.querySelector('.inner .cover');
    if (!cover) return;
    var img = cover.querySelector('img');
    var src = img && (img.currentSrc || img.getAttribute('src'));
    if (src) {
      pic.classList.add('from-img');
      slide.style.setProperty('--cover', 'url("' + src + '")');
    } else {
      pic.appendChild(cover.cloneNode(true));
    }
  }

  /* ---------- Новинки ---------- */
  (function initNovi() {
    var box = root.querySelector('.novi');
    if (!box) return;
    var track = box.querySelector('.novi-track');
    var slides = [].slice.call(box.querySelectorAll('.novi-slide'));
    var prev = box.querySelector('.arr.prev');
    var next = box.querySelector('.arr.next');
    var nav = box.querySelector('.novi-nav');
    var live = box.querySelector('.novi-live');
    var n = slides.length;
    if (!n) return;
    var i = 0;

    slides.forEach(function (s, k) {
      initCoverBackdrop(s);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'dot';
      b.setAttribute('aria-label', 'Издание ' + (k + 1) + ' из ' + n);
      b.addEventListener('click', function () { go(k); });
      nav.appendChild(b);
    });
    var dots = [].slice.call(nav.querySelectorAll('.dot'));

    function titleOf(slide) {
      var t = slide.querySelector('h3');
      return t ? t.textContent.replace(/\s+/g, ' ').trim() : '';
    }

    function go(to) {
      i = (to + n) % n;
      track.style.transform = 'translateX(' + (-i * 100) + '%)';
      if (prefersReduced()) track.style.transition = 'none';
      slides.forEach(function (s, k) {
        var on = k === i;
        s.setAttribute('aria-hidden', on ? 'false' : 'true');
        s.toggleAttribute('inert', !on);
      });
      dots.forEach(function (d, k) {
        if (k === i) d.setAttribute('aria-current', 'true');
        else d.removeAttribute('aria-current');
      });
      if (live) live.textContent = 'Издание ' + (i + 1) + ' из ' + n + ': ' + titleOf(slides[i]);
    }

    prev.addEventListener('click', function () { go(i - 1); });
    next.addEventListener('click', function () { go(i + 1); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); }
      else if (e.key === 'Home') { e.preventDefault(); go(0); }
      else if (e.key === 'End') { e.preventDefault(); go(n - 1); }
    });
    enableSwipe(box.querySelector('.novi-viewport'), function () { go(i - 1); }, function () { go(i + 1); });
    go(0);
  })();

  /* ---------- Избранные издания ---------- */
  (function initPicks() {
    var box = root.querySelector('.picks');
    if (!box) return;
    var track = box.querySelector('.picks-track');
    var prev = box.querySelector('.arr.prev');
    var next = box.querySelector('.arr.next');
    var viewport = box.querySelector('.picks-viewport');
    var all = [].slice.call(track.querySelectorAll('.pick'));
    var i = 0, vis = 4, gap = 24, items = [];

    function applyFeatured() {
      var ids = PUB_FEATURED && PUB_FEATURED.length ? PUB_FEATURED : null;
      if (ids) {
        ids.forEach(function (id) {
          var el = track.querySelector('.pick[data-id="' + id + '"]') ||
                   root.querySelector('.pick[data-id="' + id + '"]');
          if (el) {
            el.hidden = false;
            el.setAttribute('data-featured', '');
            track.appendChild(el);
          }
        });
        all.forEach(function (el) {
          if (ids.indexOf(el.getAttribute('data-id')) === -1) {
            el.hidden = true;
            el.removeAttribute('data-featured');
          }
        });
      } else {
        all.forEach(function (el) {
          el.hidden = !el.hasAttribute('data-featured');
        });
      }
      return [].slice.call(track.querySelectorAll('.pick:not([hidden])'));
    }

    /* 1 на телефоне (360/390), 2 на планшете (768), 4 на десктопе. */
    function visibleCount() {
      if (window.matchMedia('(max-width:640px)').matches) return 1;
      if (window.matchMedia('(max-width:1099px)').matches) return 2;
      return 4;
    }

    function currentGap() {
      return vis === 1 ? 16 : 24;
    }

    function peekPx() {
      return vis === 1 ? 56 : 0;
    }

    function maxIndex() {
      return Math.max(0, items.length - vis);
    }

    function apply() {
      var first = items[0];
      var step = first ? first.getBoundingClientRect().width + gap : 0;
      track.style.transform = 'translateX(' + (-i * step) + 'px)';
      if (prefersReduced()) track.style.transition = 'none';
      prev.disabled = i <= 0;
      next.disabled = i >= maxIndex();
      /* На телефоне с «peek» прячем название у карточек вне кадра,
         чтобы в крае следующей обложки не торчали обрубки строк. */
      items.forEach(function (it, k) {
        var name = it.querySelector('.name');
        if (!name) return;
        var on = k >= i && k < i + vis;
        if (vis === 1) name.style.visibility = on ? '' : 'hidden';
        else name.style.visibility = '';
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

    items = applyFeatured();
    items.forEach(function (it) {
      var a = it.querySelector('a');
      if (a) a.setAttribute('draggable', 'false');
    });
    prev.addEventListener('click', function () { go(i - 1); });
    next.addEventListener('click', function () { go(i + 1); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); }
      else if (e.key === 'Home') { e.preventDefault(); go(0); }
      else if (e.key === 'End') { e.preventDefault(); go(maxIndex()); }
    });
    enableSwipe(viewport, function () { go(i - 1); }, function () { go(i + 1); });
    window.addEventListener('resize', layout);
    layout();
  })();
})();
