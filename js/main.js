const bgmAudio = document.getElementById("bgm-audio");
const bgmToggle = document.getElementById("bgm-toggle");
const bgmToggleIcon = document.getElementById("bgm-toggle-icon");
const quotePlayer = document.querySelector(".quote-player");
const quoteProgress = document.getElementById("quote-progress");
const quoteStatus = document.getElementById("quote-status");
const quoteToggle = document.getElementById("quote-toggle");
const quoteToggleIcon = document.getElementById("quote-toggle-icon");
const quotePrevious = document.getElementById("quote-prev");
const quoteNext = document.getElementById("quote-next");

if (bgmAudio) {
  function setProgress(value) {
    if (!quoteProgress) {
      return;
    }

    const progress = Math.max(0, Math.min(1, value));
    quoteProgress.style.transform = `scaleX(${progress})`;
  }

  function renderAudioState(isPlaying) {
    if (bgmToggle && bgmToggleIcon) {
      bgmToggle.classList.toggle("is-playing", isPlaying);
      bgmToggle.setAttribute("aria-pressed", String(isPlaying));
      bgmToggle.setAttribute(
        "aria-label",
        isPlaying ? "暂停背景音乐：Ozora Crystal" : "播放背景音乐：Ozora Crystal"
      );
      bgmToggleIcon.textContent = isPlaying ? "Ⅱ" : "▶";
    }

    if (quotePlayer && quoteToggle && quoteToggleIcon) {
      quotePlayer.classList.toggle("is-paused", !isPlaying);
      quoteToggle.setAttribute("aria-pressed", String(isPlaying));
      quoteToggle.setAttribute(
        "aria-label",
        isPlaying ? "暂停背景音乐：Ozora Crystal" : "播放背景音乐：Ozora Crystal"
      );
      quoteToggleIcon.textContent = isPlaying ? "Ⅱ" : "▶";
    }

    if (quoteStatus) {
      quoteStatus.textContent = isPlaying ? "背景音乐正在播放" : "背景音乐已暂停";
    }
  }

  function updateAudioProgress() {
    if (!Number.isFinite(bgmAudio.duration) || bgmAudio.duration <= 0) {
      setProgress(0);
      return;
    }

    setProgress(bgmAudio.currentTime / bgmAudio.duration);
  }

  async function toggleBgm() {
    if (bgmAudio.paused) {
      try {
        await bgmAudio.play();
      } catch {
        renderAudioState(false);
        if (quoteStatus) {
          quoteStatus.textContent = "浏览器暂时无法播放音乐，请再次点击";
        }
      }
      return;
    }

    bgmAudio.pause();
  }

  function seekAudio(offsetSeconds) {
    if (!Number.isFinite(bgmAudio.duration) || bgmAudio.duration <= 0) {
      return;
    }

    const nextTime = Math.max(
      0,
      Math.min(bgmAudio.duration - 0.05, bgmAudio.currentTime + offsetSeconds)
    );
    bgmAudio.currentTime = Math.max(0, nextTime);
    updateAudioProgress();
  }

  bgmToggle?.addEventListener("click", toggleBgm);
  quoteToggle?.addEventListener("click", toggleBgm);
  quotePrevious?.addEventListener("click", () => seekAudio(-10));
  quoteNext?.addEventListener("click", () => seekAudio(10));

  bgmAudio.addEventListener("play", () => renderAudioState(true));
  bgmAudio.addEventListener("pause", () => renderAudioState(false));
  bgmAudio.addEventListener("timeupdate", updateAudioProgress);
  bgmAudio.addEventListener("seeked", updateAudioProgress);
  bgmAudio.addEventListener("loadedmetadata", updateAudioProgress);
  bgmAudio.addEventListener("durationchange", updateAudioProgress);
  bgmAudio.addEventListener("error", () => {
    renderAudioState(false);
    if (quoteStatus) {
      quoteStatus.textContent = "背景音乐加载失败";
    }
  });

  renderAudioState(false);
  updateAudioProgress();
}
