(() => {
  const bgmAudio = document.getElementById("bgm-audio");
  if (!bgmAudio) {
    return;
  }

  function getControls() {
    return {
      bgmToggle: document.getElementById("bgm-toggle"),
      bgmToggleIcon: document.getElementById("bgm-toggle-icon"),
      quotePlayer: document.querySelector(".quote-player"),
      quoteProgress: document.getElementById("quote-progress"),
      quoteStatus: document.getElementById("quote-status"),
      quoteToggle: document.getElementById("quote-toggle"),
      quoteToggleIcon: document.getElementById("quote-toggle-icon"),
      quotePrevious: document.getElementById("quote-prev"),
      quoteNext: document.getElementById("quote-next")
    };
  }

  function setProgress(value) {
    const { quoteProgress } = getControls();
    if (!quoteProgress) {
      return;
    }

    const progress = Math.max(0, Math.min(1, value));
    quoteProgress.style.transform = `scaleX(${progress})`;
  }

  function renderAudioState(isPlaying) {
    const controls = getControls();

    if (controls.bgmToggle && controls.bgmToggleIcon) {
      controls.bgmToggle.classList.toggle("is-playing", isPlaying);
      controls.bgmToggle.setAttribute("aria-pressed", String(isPlaying));
      controls.bgmToggle.setAttribute(
        "aria-label",
        isPlaying ? "暂停背景音乐：Ozora Crystal" : "播放背景音乐：Ozora Crystal"
      );
      controls.bgmToggleIcon.textContent = isPlaying ? "Ⅱ" : "▶";
    }

    if (controls.quotePlayer && controls.quoteToggle && controls.quoteToggleIcon) {
      controls.quotePlayer.classList.toggle("is-paused", !isPlaying);
      controls.quoteToggle.setAttribute("aria-pressed", String(isPlaying));
      controls.quoteToggle.setAttribute(
        "aria-label",
        isPlaying ? "暂停背景音乐：Ozora Crystal" : "播放背景音乐：Ozora Crystal"
      );
      controls.quoteToggleIcon.textContent = isPlaying ? "Ⅱ" : "▶";
    }

    if (controls.quoteStatus) {
      controls.quoteStatus.textContent = isPlaying ? "背景音乐正在播放" : "背景音乐已暂停";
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
        const { quoteStatus } = getControls();
        if (quoteStatus) {
          quoteStatus.textContent = "浏览器暂时无法播放音乐，请再次点击";
        }
      }
      return;
    }

    bgmAudio.pause();
    window.sessionStorage.removeItem("liulian-bgm-active");
    window.siteRouter?.hidePlaybackPrompt?.();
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

  window.initMainPage = () => {
    const controls = getControls();
    controls.bgmToggle?.addEventListener("click", toggleBgm);
    controls.quoteToggle?.addEventListener("click", toggleBgm);
    controls.quotePrevious?.addEventListener("click", () => seekAudio(-10));
    controls.quoteNext?.addEventListener("click", () => seekAudio(10));
    renderAudioState(!bgmAudio.paused);
    updateAudioProgress();
  };

  bgmAudio.addEventListener("play", () => renderAudioState(true));
  bgmAudio.addEventListener("pause", () => renderAudioState(false));
  bgmAudio.addEventListener("timeupdate", updateAudioProgress);
  bgmAudio.addEventListener("seeked", updateAudioProgress);
  bgmAudio.addEventListener("loadedmetadata", updateAudioProgress);
  bgmAudio.addEventListener("durationchange", updateAudioProgress);
  bgmAudio.addEventListener("error", () => {
    renderAudioState(false);
    const { quoteStatus } = getControls();
    if (quoteStatus) {
      quoteStatus.textContent = "背景音乐加载失败";
    }
  });

  window.initMainPage();
})();
