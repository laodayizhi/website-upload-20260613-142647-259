(function () {
    function ready(callback) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", callback);
            return;
        }
        callback();
    }

    function normalize(value) {
        return String(value || "").toLowerCase().trim();
    }

    ready(function () {
        var navToggle = document.querySelector("[data-nav-toggle]");
        var navMenu = document.querySelector("[data-nav-menu]");
        if (navToggle && navMenu) {
            navToggle.addEventListener("click", function () {
                navMenu.classList.toggle("is-open");
            });
        }

        document.querySelectorAll("[data-search-form]").forEach(function (form) {
            form.addEventListener("submit", function (event) {
                var input = form.querySelector('input[name="q"]');
                if (!input || !input.value.trim()) {
                    event.preventDefault();
                    window.location.href = "./search.html";
                }
            });
        });

        initHeroSlider();
        initFilters();
        applyQueryToSearchPage();
    });

    function initHeroSlider() {
        var slider = document.querySelector("[data-hero-slider]");
        if (!slider) {
            return;
        }
        var slides = Array.prototype.slice.call(slider.querySelectorAll("[data-hero-slide]"));
        var dots = Array.prototype.slice.call(slider.querySelectorAll("[data-hero-dot]"));
        var prev = slider.querySelector("[data-hero-prev]");
        var next = slider.querySelector("[data-hero-next]");
        var current = 0;
        var timer = null;

        function show(index) {
            if (!slides.length) {
                return;
            }
            current = (index + slides.length) % slides.length;
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle("is-active", slideIndex === current);
            });
            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle("is-active", dotIndex === current);
            });
        }

        function restart() {
            if (timer) {
                clearInterval(timer);
            }
            timer = setInterval(function () {
                show(current + 1);
            }, 5600);
        }

        dots.forEach(function (dot) {
            dot.addEventListener("click", function () {
                show(Number(dot.getAttribute("data-hero-dot")) || 0);
                restart();
            });
        });

        if (prev) {
            prev.addEventListener("click", function () {
                show(current - 1);
                restart();
            });
        }

        if (next) {
            next.addEventListener("click", function () {
                show(current + 1);
                restart();
            });
        }

        restart();
    }

    function initFilters() {
        document.querySelectorAll("[data-filter-scope]").forEach(function (scope) {
            var input = scope.querySelector("[data-filter-input]");
            var grid = document.querySelector("[data-card-grid]") || scope.parentElement.querySelector("[data-card-grid]");
            var buttons = Array.prototype.slice.call(scope.querySelectorAll("[data-filter-button]"));
            var emptyState = scope.parentElement.querySelector("[data-empty-state]");
            var activeToken = "all";

            if (!grid) {
                return;
            }

            function cardText(card) {
                return normalize([
                    card.getAttribute("data-title"),
                    card.getAttribute("data-year"),
                    card.getAttribute("data-type"),
                    card.getAttribute("data-region"),
                    card.getAttribute("data-genre"),
                    card.getAttribute("data-tags"),
                    card.textContent
                ].join(" "));
            }

            function update() {
                var query = normalize(input ? input.value : "");
                var token = normalize(activeToken);
                var visibleCount = 0;
                grid.querySelectorAll("[data-card]").forEach(function (card) {
                    var text = cardText(card);
                    var matchedQuery = !query || text.indexOf(query) !== -1;
                    var matchedToken = token === "all" || text.indexOf(token) !== -1;
                    var visible = matchedQuery && matchedToken;
                    card.classList.toggle("is-hidden-by-filter", !visible);
                    if (visible) {
                        visibleCount += 1;
                    }
                });
                if (emptyState) {
                    emptyState.classList.toggle("is-visible", visibleCount === 0);
                }
            }

            if (input) {
                input.addEventListener("input", update);
            }

            buttons.forEach(function (button) {
                button.addEventListener("click", function () {
                    activeToken = button.getAttribute("data-filter-button") || "all";
                    buttons.forEach(function (item) {
                        item.classList.toggle("is-active", item === button);
                    });
                    update();
                });
            });

            update();
        });
    }

    function applyQueryToSearchPage() {
        var params = new URLSearchParams(window.location.search);
        var query = params.get("q");
        if (!query) {
            return;
        }
        document.querySelectorAll("[data-filter-input]").forEach(function (input) {
            input.value = query;
            input.dispatchEvent(new Event("input", { bubbles: true }));
        });
    }

    window.initMoviePlayer = function (source) {
        var video = document.getElementById("movie-player");
        var startButton = document.getElementById("player-start");
        var message = document.getElementById("player-message");
        var hasAttached = false;
        var hlsInstance = null;

        if (!video || !source) {
            return;
        }

        function setMessage(text) {
            if (message) {
                message.textContent = text || "";
            }
        }

        function attach() {
            if (hasAttached) {
                return;
            }
            hasAttached = true;
            if (video.canPlayType("application/vnd.apple.mpegurl")) {
                video.src = source;
                return;
            }
            if (window.Hls && window.Hls.isSupported()) {
                hlsInstance = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });
                hlsInstance.loadSource(source);
                hlsInstance.attachMedia(video);
                hlsInstance.on(window.Hls.Events.ERROR, function (event, data) {
                    if (data && data.fatal) {
                        setMessage("视频暂时无法播放，请稍后再试");
                    }
                });
                return;
            }
            video.src = source;
        }

        function play() {
            attach();
            setMessage("");
            if (startButton) {
                startButton.classList.add("is-hidden");
            }
            var promise = video.play();
            if (promise && typeof promise.catch === "function") {
                promise.catch(function () {
                    if (startButton) {
                        startButton.classList.remove("is-hidden");
                    }
                });
            }
        }

        if (startButton) {
            startButton.addEventListener("click", function (event) {
                event.preventDefault();
                play();
            });
        }

        video.addEventListener("click", function () {
            if (video.paused) {
                play();
                return;
            }
            video.pause();
        });

        video.addEventListener("play", function () {
            if (startButton) {
                startButton.classList.add("is-hidden");
            }
        });

        video.addEventListener("pause", function () {
            if (startButton && video.currentTime === 0) {
                startButton.classList.remove("is-hidden");
            }
        });

        window.addEventListener("beforeunload", function () {
            if (hlsInstance) {
                hlsInstance.destroy();
            }
        });
    };
})();
