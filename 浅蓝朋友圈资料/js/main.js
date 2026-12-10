const quotes = [
  {
    track: "ABOUT PEOPLE",
    text: "珍惜珍惜你的人，放弃放弃你的人"
  },
  {
    track: "ABOUT WATER",
    text: "人的70%是水，想要装下其他什么就要流一些泪"
  },
  {
    track: "ABOUT MEMORY",
    text: "我的眉眼你又能记住几时、几日、几年、几生、几世"
  }
];

const quotePlayer = document.querySelector(".quote-player");
const quoteText = document.getElementById("skill-copy-text");
const quoteTrack = document.getElementById("quote-track");
const quoteIndex = document.getElementById("quote-index");
const quoteProgress = document.getElementById("quote-progress");
const quoteStatus = document.getElementById("quote-status");
const previousButton = document.getElementById("quote-prev");
const nextButton = document.getElementById("quote-next");
const playButton = document.getElementById("quote-toggle");
const playButtonIcon = document.getElementById("quote-toggle-icon");
const bgmAudio = document.getElementById("bgm-audio");
const bgmToggle = document.getElementById("bgm-toggle");
const bgmToggleIcon = document.getElementById("bgm-toggle-icon");

if (bgmAudio && bgmToggle && bgmToggleIcon) {
  function renderAudioState(isPlaying) {
    bgmToggle.classList.toggle("is-playing", isPlaying);
    bgmToggle.setAttribute("aria-pressed", String(isPlaying));
    bgmToggle.setAttribute(
      "aria-label",
      isPlaying ? "暂停背景音乐：Ozora Crystal" : "播放背景音乐：Ozora Crystal"
    );
    bgmToggleIcon.textContent = isPlaying ? "Ⅱ" : "▶";
  }

  bgmToggle.addEventListener("click", async () => {
    if (bgmAudio.paused) {
      try {
        await bgmAudio.play();
      } catch {
        renderAudioState(false);
      }
    } else {
      bgmAudio.pause();
    }
  });

  bgmAudio.addEventListener("play", () => {
    renderAudioState(true);
  });

  bgmAudio.addEventListener("pause", () => {
    renderAudioState(false);
  });

  bgmAudio.addEventListener("error", () => {
    renderAudioState(false);
  });
}

if (
  quotePlayer
  && quoteText
  && quoteTrack
  && quoteIndex
  && quoteProgress
  && quoteStatus
  && previousButton
  && nextButton
  && playButton
  && playButtonIcon
) {
  const rotationDuration = 6200;
  let currentIndex = 0;
  let isPlaying = true;
  let elapsed = 0;
  let previousFrame = 0;
  let animationFrame = 0;
  let rotationTimer = 0;
  let enterTimer = 0;

  function formatIndex(index) {
    return String(index + 1).padStart(2, "0");
  }

  function setProgress(value) {
    quoteProgress.style.transform = `scaleX(${Math.max(0, Math.min(1, value))})`;
  }

  function renderQuote(announce = true) {
    const quote = quotes[currentIndex];

    quoteText.classList.remove("is-animating");
    void quoteText.offsetWidth;

    quoteText.textContent = quote.text;
    quoteTrack.textContent = `TRACK ${formatIndex(currentIndex)} · ${quote.track}`;
    quoteIndex.textContent = formatIndex(currentIndex);
    quoteText.classList.add("is-animating");

    window.clearTimeout(enterTimer);
    enterTimer = window.setTimeout(() => {
      quoteText.classList.remove("is-animating");
    }, 380);

    if (announce) {
      quoteStatus.textContent = `第 ${currentIndex + 1} 条文案：${quote.text}`;
    }
  }

  function selectQuote(index) {
    currentIndex = (index + quotes.length) % quotes.length;
    elapsed = 0;
    setProgress(0);
    renderQuote();
    scheduleRotation();
  }

  function scheduleRotation() {
    window.clearTimeout(rotationTimer);
    if (!isPlaying) {
      return;
    }

    rotationTimer = window.setTimeout(() => {
      currentIndex = (currentIndex + 1) % quotes.length;
      elapsed = 0;
      setProgress(0);
      renderQuote();
      scheduleRotation();
    }, rotationDuration);
  }

  function setPlaying(nextState) {
    isPlaying = nextState;
    if (isPlaying) {
      elapsed = 0;
      setProgress(0);
    }
    quotePlayer.classList.toggle("is-paused", !isPlaying);
    playButton.setAttribute("aria-pressed", String(!isPlaying));
    playButton.setAttribute("aria-label", isPlaying ? "暂停文案轮换" : "继续文案轮换");
    playButtonIcon.textContent = isPlaying ? "Ⅱ" : "▶";
    quoteStatus.textContent = isPlaying ? "正在自动轮换文案" : "文案轮换已暂停";
    previousFrame = performance.now();
    scheduleRotation();
  }

  function animateQuotes(time) {
    if (!previousFrame) {
      previousFrame = time;
    }

    if (isPlaying) {
      elapsed += Math.min(time - previousFrame, 100);
      elapsed = Math.min(elapsed, rotationDuration);
      setProgress(elapsed / rotationDuration);
    }

    previousFrame = time;
    animationFrame = window.requestAnimationFrame(animateQuotes);
  }

  previousButton.addEventListener("click", () => {
    selectQuote(currentIndex - 1);
  });

  nextButton.addEventListener("click", () => {
    selectQuote(currentIndex + 1);
  });

  playButton.addEventListener("click", () => {
    setPlaying(!isPlaying);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      window.clearTimeout(rotationTimer);
      return;
    }

    previousFrame = performance.now();
    scheduleRotation();
    if (!animationFrame) {
      animationFrame = window.requestAnimationFrame(animateQuotes);
    }
  });

  renderQuote(false);
  setProgress(0);
  setPlaying(true);
  animationFrame = window.requestAnimationFrame(animateQuotes);
}
