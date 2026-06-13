(function () {
  function padTime(value) {
    if (!Number.isFinite(value)) {
      return '0:00';
    }

    var minutes = Math.floor(value / 60);
    var seconds = Math.floor(value % 60);
    return minutes + ':' + String(seconds).padStart(2, '0');
  }

  window.initMoviePlayer = function (source) {
    var video = document.querySelector('[data-player-video]');
    var shell = video ? video.closest('.player-shell') : null;
    var overlay = document.querySelector('[data-player-overlay]');
    var buttons = Array.prototype.slice.call(document.querySelectorAll('[data-player-button], [data-player-toggle]'));
    var muteButton = document.querySelector('[data-player-mute]');
    var fullscreenButton = document.querySelector('[data-player-fullscreen]');
    var progress = document.querySelector('[data-player-progress]');
    var time = document.querySelector('[data-player-time]');
    var loaded = false;
    var hls = null;

    if (!video || !source) {
      return;
    }

    function load() {
      if (loaded) {
        return;
      }

      loaded = true;

      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = source;
      } else if (window.Hls && window.Hls.isSupported()) {
        hls = new window.Hls({ enableWorker: true, lowLatencyMode: true });
        hls.loadSource(source);
        hls.attachMedia(video);
      } else {
        video.src = source;
      }

      video.load();
    }

    function play() {
      load();
      if (overlay) {
        overlay.classList.add('is-hidden');
      }
      var playTask = video.play();
      if (playTask && typeof playTask.catch === 'function') {
        playTask.catch(function () {});
      }
    }

    function toggle() {
      if (video.paused) {
        play();
      } else {
        video.pause();
      }
    }

    function updateTime() {
      var current = video.currentTime || 0;
      var duration = video.duration || 0;
      if (progress && duration) {
        progress.value = String((current / duration) * 100);
      }
      if (time) {
        time.textContent = padTime(current) + ' / ' + padTime(duration);
      }
    }

    buttons.forEach(function (button) {
      button.addEventListener('click', toggle);
    });

    if (overlay) {
      overlay.addEventListener('click', play);
    }

    video.addEventListener('click', toggle);
    video.addEventListener('play', function () {
      if (shell) {
        shell.classList.add('is-playing');
      }
      if (overlay) {
        overlay.classList.add('is-hidden');
      }
      buttons.forEach(function (button) {
        button.textContent = '暂停';
      });
    });

    video.addEventListener('pause', function () {
      if (shell) {
        shell.classList.remove('is-playing');
      }
      buttons.forEach(function (button) {
        button.textContent = '▶';
      });
    });

    video.addEventListener('timeupdate', updateTime);
    video.addEventListener('loadedmetadata', updateTime);

    if (progress) {
      progress.addEventListener('input', function () {
        var duration = video.duration || 0;
        if (duration) {
          video.currentTime = duration * (Number(progress.value) / 100);
        }
      });
    }

    if (muteButton) {
      muteButton.addEventListener('click', function () {
        video.muted = !video.muted;
        muteButton.textContent = video.muted ? '静音' : '音量';
      });
    }

    if (fullscreenButton) {
      fullscreenButton.addEventListener('click', function () {
        if (video.requestFullscreen) {
          video.requestFullscreen();
        } else if (video.webkitEnterFullscreen) {
          video.webkitEnterFullscreen();
        }
      });
    }

    window.addEventListener('pagehide', function () {
      if (hls && typeof hls.destroy === 'function') {
        hls.destroy();
      }
    });
  };
}());
