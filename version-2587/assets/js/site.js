(function () {
  var toggle = document.querySelector('[data-mobile-toggle]');
  var panel = document.querySelector('[data-mobile-panel]');

  if (toggle && panel) {
    toggle.addEventListener('click', function () {
      panel.classList.toggle('open');
    });
  }

  var backTop = document.querySelector('[data-back-top]');
  if (backTop) {
    backTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  var hero = document.querySelector('[data-hero]');
  if (hero) {
    var slides = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-slide]'));
    var dots = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-dot]'));
    var prev = hero.querySelector('[data-hero-prev]');
    var next = hero.querySelector('[data-hero-next]');
    var index = 0;
    var timer = null;

    function show(nextIndex) {
      if (!slides.length) {
        return;
      }
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle('active', i === index);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle('active', i === index);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(index + 1);
      }, 5200);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () {
        show(i);
        start();
      });
    });

    if (prev) {
      prev.addEventListener('click', function () {
        show(index - 1);
        start();
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        show(index + 1);
        start();
      });
    }

    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', start);
    show(0);
    start();
  }

  var cardFilter = document.querySelector('[data-card-filter]');
  var typeFilter = document.querySelector('[data-type-filter]');
  var yearFilter = document.querySelector('[data-year-filter]');
  var cards = Array.prototype.slice.call(document.querySelectorAll('[data-movie-card]'));

  function applyCardFilters() {
    var keyword = cardFilter ? cardFilter.value.trim().toLowerCase() : '';
    var type = typeFilter ? typeFilter.value : '';
    var year = yearFilter ? yearFilter.value : '';

    cards.forEach(function (card) {
      var searchText = (card.getAttribute('data-search') || '').toLowerCase();
      var cardType = card.getAttribute('data-type') || '';
      var cardYear = card.getAttribute('data-year') || '';
      var matched = true;

      if (keyword && searchText.indexOf(keyword) === -1) {
        matched = false;
      }

      if (type && cardType !== type) {
        matched = false;
      }

      if (year && cardYear !== year) {
        matched = false;
      }

      card.classList.toggle('hidden-card', !matched);
    });
  }

  if (cards.length) {
    [cardFilter, typeFilter, yearFilter].forEach(function (control) {
      if (control) {
        control.addEventListener('input', applyCardFilters);
        control.addEventListener('change', applyCardFilters);
      }
    });
  }

  var searchResults = document.querySelector('[data-search-results]');
  if (searchResults && window.SEARCH_MOVIES) {
    var params = new URLSearchParams(window.location.search);
    var query = params.get('q') || '';
    var input = document.querySelector('[data-search-input]');
    var status = document.querySelector('[data-search-status]');

    if (input) {
      input.value = query;
    }

    function renderSearch(value) {
      var term = value.trim().toLowerCase();
      var pool = window.SEARCH_MOVIES;
      var result = term ? pool.filter(function (movie) {
        return movie.text.toLowerCase().indexOf(term) !== -1;
      }) : pool.slice(0, 72);

      result = result.slice(0, 180);

      if (status) {
        status.textContent = term ? '搜索结果：' + result.length + ' 部相关影片' : '热门影片推荐';
      }

      searchResults.innerHTML = result.map(function (movie) {
        return '<article class="movie-card">' +
          '<a class="card-cover" href="' + movie.url + '">' +
          '<img src="' + movie.cover + '" alt="' + escapeHtml(movie.title) + '" loading="lazy">' +
          '<span class="cover-shade"></span><span class="play-mark">▶</span><span class="year-mark">' + escapeHtml(movie.year) + '</span>' +
          '</a>' +
          '<div class="card-body">' +
          '<h3><a href="' + movie.url + '">' + escapeHtml(movie.title) + '</a></h3>' +
          '<p>' + escapeHtml(movie.oneLine) + '</p>' +
          '<div class="card-meta"><a href="' + movie.categoryUrl + '">' + escapeHtml(movie.category) + '</a><span>' + escapeHtml(movie.type) + '</span></div>' +
          '<div class="tag-row"><span class="tag">' + escapeHtml(movie.region) + '</span><span class="tag">' + escapeHtml(movie.genre) + '</span></div>' +
          '</div>' +
          '</article>';
      }).join('');
    }

    function escapeHtml(value) {
      return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    renderSearch(query);
  }

  var scrollPlayer = document.querySelector('[data-scroll-player]');
  if (scrollPlayer) {
    scrollPlayer.addEventListener('click', function (event) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      var playButton = document.querySelector('[data-player-button]');
      if (playButton) {
        window.setTimeout(function () {
          playButton.click();
        }, 360);
      }
    });
  }
}());
