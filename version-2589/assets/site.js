(function () {
    function setupMobileMenu() {
        var button = document.querySelector('[data-menu-button]');
        var nav = document.querySelector('[data-mobile-nav]');
        if (!button || !nav) {
            return;
        }
        button.addEventListener('click', function () {
            nav.classList.toggle('is-open');
        });
    }

    function setupHero() {
        var hero = document.querySelector('[data-hero]');
        if (!hero) {
            return;
        }
        var slides = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-slide]'));
        var dots = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-dot]'));
        var current = 0;
        function activate(index) {
            current = index;
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle('is-active', slideIndex === index);
            });
            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle('is-active', dotIndex === index);
            });
        }
        dots.forEach(function (dot, index) {
            dot.addEventListener('click', function () {
                activate(index);
            });
        });
        if (slides.length > 1) {
            window.setInterval(function () {
                activate((current + 1) % slides.length);
            }, 5200);
        }
    }

    function setupCategoryFilter() {
        var form = document.querySelector('[data-filter-form]');
        var input = document.querySelector('[data-filter-input]');
        if (!form || !input) {
            return;
        }
        var cards = Array.prototype.slice.call(document.querySelectorAll('[data-card]'));
        function applyFilter() {
            var query = input.value.trim().toLowerCase();
            cards.forEach(function (card) {
                var text = ((card.getAttribute('data-title') || '') + ' ' + (card.getAttribute('data-meta') || '')).toLowerCase();
                card.classList.toggle('is-hidden', query && text.indexOf(query) === -1);
            });
        }
        form.addEventListener('submit', function (event) {
            event.preventDefault();
            applyFilter();
        });
        input.addEventListener('input', applyFilter);
    }

    function makeResultCard(item) {
        var tags = item.tags.slice(0, 3).map(function (tag) {
            return '<span>' + escapeHtml(tag) + '</span>';
        }).join('');
        return '<a class="movie-card" href="' + escapeHtml(item.file) + '">' +
            '<span class="movie-cover"><img src="./' + item.cover + '.jpg" alt="' + escapeHtml(item.title) + '" loading="lazy"><span class="movie-play">▶</span></span>' +
            '<span class="movie-info"><span class="movie-meta">' + escapeHtml(item.region) + ' · ' + escapeHtml(item.type) + ' · ' + escapeHtml(item.year) + '</span>' +
            '<strong>' + escapeHtml(item.title) + '</strong>' +
            '<span class="movie-desc">' + escapeHtml(item.oneLine) + '</span>' +
            '<span class="movie-tags">' + tags + '</span></span></a>';
    }

    function escapeHtml(value) {
        return String(value || '').replace(/[&<>"']/g, function (char) {
            return {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            }[char];
        });
    }

    function setupSearchPage() {
        var input = document.getElementById('searchInput');
        var results = document.getElementById('searchResults');
        if (!input || !results || !window.SEARCH_INDEX) {
            return;
        }
        var params = new URLSearchParams(window.location.search);
        var initial = params.get('q') || '';
        input.value = initial;
        var fallback = document.querySelector('[data-search-fallback]');
        var fallbackHead = document.querySelector('.search-fallback-head');
        function render() {
            var query = input.value.trim().toLowerCase();
            if (!query) {
                results.innerHTML = '';
                if (fallback) {
                    fallback.classList.remove('is-hidden');
                }
                if (fallbackHead) {
                    fallbackHead.classList.remove('is-hidden');
                }
                return;
            }
            var matched = window.SEARCH_INDEX.filter(function (item) {
                return item.searchText.indexOf(query) !== -1;
            }).slice(0, 96);
            results.innerHTML = matched.map(makeResultCard).join('');
            if (fallback) {
                fallback.classList.toggle('is-hidden', matched.length > 0);
            }
            if (fallbackHead) {
                fallbackHead.classList.toggle('is-hidden', matched.length > 0);
            }
        }
        input.addEventListener('input', render);
        render();
    }

    function setupPlayers() {
        var players = Array.prototype.slice.call(document.querySelectorAll('[data-player]'));
        players.forEach(function (box) {
            var video = box.querySelector('video');
            var button = box.querySelector('[data-play-button]');
            if (!video || !button) {
                return;
            }
            var stream = video.getAttribute('data-stream');
            var started = false;
            function start() {
                if (!stream) {
                    return;
                }
                box.classList.add('is-playing');
                if (started) {
                    video.play();
                    return;
                }
                started = true;
                if (video.canPlayType('application/vnd.apple.mpegurl')) {
                    video.src = stream;
                    video.play();
                    return;
                }
                if (window.Hls && window.Hls.isSupported()) {
                    var hls = new window.Hls({
                        enableWorker: true,
                        lowLatencyMode: true
                    });
                    hls.loadSource(stream);
                    hls.attachMedia(video);
                    hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
                        video.play();
                    });
                    hls.on(window.Hls.Events.ERROR, function (event, data) {
                        if (!data || !data.fatal) {
                            return;
                        }
                        if (data.type === window.Hls.ErrorTypes.NETWORK_ERROR) {
                            hls.startLoad();
                        }
                        if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
                            hls.recoverMediaError();
                        }
                    });
                }
            }
            button.addEventListener('click', start);
            video.addEventListener('click', function () {
                if (!started) {
                    start();
                }
            });
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        setupMobileMenu();
        setupHero();
        setupCategoryFilter();
        setupSearchPage();
        setupPlayers();
    });
}());
