(function () {
    function ready(callback) {
        if (document.readyState !== "loading") {
            callback();
        } else {
            document.addEventListener("DOMContentLoaded", callback);
        }
    }

    function text(value) {
        return String(value || "").toLowerCase().trim();
    }

    ready(function () {
        var toggle = document.querySelector("[data-mobile-toggle]");
        var panel = document.querySelector("[data-mobile-panel]");

        if (toggle && panel) {
            toggle.addEventListener("click", function () {
                panel.classList.toggle("is-open");
            });
        }

        document.querySelectorAll("[data-header-search]").forEach(function (form) {
            form.addEventListener("submit", function (event) {
                var input = form.querySelector("input[name='q']");
                if (!input || !input.value.trim()) {
                    event.preventDefault();
                    if (input) {
                        input.focus();
                    }
                }
            });
        });

        initHero();
        initCardFilters();
        initSearchPage();
    });

    function initHero() {
        var hero = document.querySelector("[data-hero]");
        if (!hero) {
            return;
        }

        var slides = Array.prototype.slice.call(hero.querySelectorAll("[data-hero-slide]"));
        var dots = Array.prototype.slice.call(hero.querySelectorAll("[data-hero-target]"));
        var index = 0;
        var timer = null;

        function show(nextIndex) {
            index = nextIndex;
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle("is-active", slideIndex === index);
            });
            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle("is-active", dotIndex === index);
            });
        }

        function start() {
            if (timer || slides.length <= 1) {
                return;
            }
            timer = setInterval(function () {
                show((index + 1) % slides.length);
            }, 5000);
        }

        function stop() {
            if (timer) {
                clearInterval(timer);
                timer = null;
            }
        }

        dots.forEach(function (dot) {
            dot.addEventListener("click", function () {
                var nextIndex = Number(dot.getAttribute("data-hero-target"));
                if (!Number.isNaN(nextIndex)) {
                    show(nextIndex);
                    stop();
                    start();
                }
            });
        });

        hero.addEventListener("mouseenter", stop);
        hero.addEventListener("mouseleave", start);
        show(0);
        start();
    }

    function initCardFilters() {
        var searchInput = document.querySelector(".js-card-search");
        var yearSelect = document.querySelector(".js-year-filter");
        var typeSelect = document.querySelector(".js-type-filter");
        var cards = Array.prototype.slice.call(document.querySelectorAll("[data-card]"));

        if (!cards.length || (!searchInput && !yearSelect && !typeSelect)) {
            return;
        }

        function apply() {
            var keyword = text(searchInput && searchInput.value);
            var year = yearSelect ? yearSelect.value : "";
            var type = typeSelect ? typeSelect.value : "";

            cards.forEach(function (card) {
                var matchesKeyword = !keyword || text(card.getAttribute("data-search")).indexOf(keyword) !== -1;
                var cardYear = card.getAttribute("data-year") || "";
                var cardType = card.getAttribute("data-type") || "";
                var matchesYear = !year || cardYear === year;
                var matchesType = !type || cardType === type;
                card.classList.toggle("hidden-card", !(matchesKeyword && matchesYear && matchesType));
            });
        }

        [searchInput, yearSelect, typeSelect].forEach(function (control) {
            if (control) {
                control.addEventListener("input", apply);
                control.addEventListener("change", apply);
            }
        });
    }

    function initSearchPage() {
        var root = document.querySelector("[data-search-results]");
        var form = document.querySelector("[data-search-page-form]");
        var input = document.querySelector("[data-search-page-input]");

        if (!root || !window.SEARCH_INDEX) {
            return;
        }

        var params = new URLSearchParams(window.location.search);
        var initial = params.get("q") || "";
        if (input) {
            input.value = initial;
        }

        function card(item) {
            var tags = (item.tags || []).slice(0, 2).map(function (tag) {
                return "<span>" + escapeHtml(tag) + "</span>";
            }).join("");

            return "<article class=\"movie-card\">" +
                "<a href=\"./" + escapeHtml(item.url) + "\" class=\"movie-link\">" +
                "<div class=\"poster-wrap\">" +
                "<img src=\"" + escapeHtml(item.cover) + "\" alt=\"" + escapeHtml(item.title) + "\" loading=\"lazy\">" +
                "<div class=\"poster-shade\"></div>" +
                "<span class=\"poster-type\">" + escapeHtml(item.type) + "</span>" +
                "<span class=\"poster-region\">" + escapeHtml(item.region) + "</span>" +
                "</div>" +
                "<div class=\"movie-info\">" +
                "<h2>" + escapeHtml(item.title) + "</h2>" +
                "<p>" + escapeHtml(item.oneLine) + "</p>" +
                "<div class=\"movie-meta\"><span>" + escapeHtml(item.year) + "</span><span>" + escapeHtml(item.genre) + "</span></div>" +
                "<div class=\"tag-row\">" + tags + "</div>" +
                "</div>" +
                "</a>" +
                "</article>";
        }

        function render(query) {
            var keyword = text(query);
            var items = window.SEARCH_INDEX.filter(function (item) {
                var content = text([
                    item.title,
                    item.region,
                    item.type,
                    item.year,
                    item.genre,
                    item.oneLine,
                    (item.tags || []).join(" ")
                ].join(" "));
                return keyword && content.indexOf(keyword) !== -1;
            }).slice(0, 240);

            if (!keyword) {
                root.innerHTML = "<div class=\"article-panel\"><h2>影片搜索</h2><p>输入片名、地区、年份、类型或标签，可以快速浏览站内影视内容。</p></div>";
                return;
            }

            if (!items.length) {
                root.innerHTML = "<div class=\"article-panel\"><h2>搜索结果</h2><p>换一个关键词试试，也可以通过分类页继续浏览更多内容。</p></div>";
                return;
            }

            root.innerHTML = "<div class=\"movie-grid compact\">" + items.map(card).join("") + "</div>";
        }

        if (form && input) {
            form.addEventListener("submit", function (event) {
                event.preventDefault();
                var query = input.value.trim();
                var url = new URL(window.location.href);
                url.searchParams.set("q", query);
                window.history.replaceState({}, "", url.toString());
                render(query);
            });
        }

        render(initial);
    }

    function escapeHtml(value) {
        return String(value || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }
})();
