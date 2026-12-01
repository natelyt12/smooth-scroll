const DEFAULT_SETTINGS = {
  enabled: true,
  scrollMode: 'spring',
  duration: 750,
  stepScale: 1.0,
  keyboardSmooth: true,
  excludedDomains: []
};

const MODE_META = {
  spring: {
    subtitle: 'Critically Damped Spring (\u03B6 = 1)',
    durationLabel: 'Spring settle duration',
    path: 'M2 21 C 7 5, 16 3, 34 3'
  },
  expo: {
    subtitle: 'easeOutExpo(t) = 1 - 2^(-10t)',
    durationLabel: 'Expo out duration',
    path: 'M2 21 C 4 4, 12 3, 34 3'
  },
  none: {
    subtitle: 'Instant scroll (no animation)',
    durationLabel: 'Duration',
    path: 'M2 21 L 18 21 L 18 3 L 34 3'
  }
};

const enabledToggle = document.getElementById('enabledToggle');
const controlsCard = document.getElementById('controlsCard');
const curveBadge = document.getElementById('curveBadge');
const curvePath = document.getElementById('curvePath');
const subtitleText = document.getElementById('subtitleText');
const modeButtons = Array.from(document.querySelectorAll('.mode-option'));
const durationGroup = document.getElementById('durationGroup');
const durationLabel = document.getElementById('durationLabel');
const durationTrack = document.getElementById('durationTrack');
const stepTrack = document.getElementById('stepTrack');
const siteDomainEl = document.getElementById('siteDomain');
const siteToggleBtn = document.getElementById('siteToggleBtn');
const durationRange = document.getElementById('durationRange');
const durationValue = document.getElementById('durationValue');
const stepRange = document.getElementById('stepRange');
const stepValue = document.getElementById('stepValue');
const keyboardToggle = document.getElementById('keyboardToggle');
const resetBtn = document.getElementById('resetBtn');
const statusText = document.getElementById('statusText');

let currentSettings = { ...DEFAULT_SETTINGS };
let activeHostname = null;
let statusTimeout = null;

function showSaved() {
  statusText.classList.add('visible');
  clearTimeout(statusTimeout);
  statusTimeout = setTimeout(() => {
    statusText.classList.remove('visible');
  }, 1200);
}

function saveSettings(patch) {
  currentSettings = { ...currentSettings, ...patch };
  chrome.storage.sync.set(patch, () => {
    render();
    showSaved();
  });
}

function updateSliderTrack(trackEl, rangeEl) {
  const min = Number(rangeEl.min) || 0;
  const max = Number(rangeEl.max) || 100;
  const val = Number(rangeEl.value);
  const percent = ((val - min) / (max - min || 1)) * 100;
  trackEl.style.setProperty('--slider-progress', `${Math.min(100, Math.max(0, percent))}%`);
}

function render() {
  enabledToggle.checked = currentSettings.enabled;
  controlsCard.classList.toggle('disabled', !currentSettings.enabled);

  const mode = MODE_META[currentSettings.scrollMode] ? currentSettings.scrollMode : 'spring';
  const meta = MODE_META[mode];
  modeButtons.forEach((btn) => {
    const isActive = btn.dataset.mode === mode;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-checked', String(isActive));
  });
  subtitleText.textContent = meta.subtitle;
  curveBadge.title = meta.subtitle;
  curvePath.setAttribute('d', meta.path);
  durationLabel.textContent = meta.durationLabel;
  durationGroup.classList.toggle('disabled', mode === 'none');

  durationRange.value = currentSettings.duration;
  durationValue.textContent = `${currentSettings.duration} ms`;
  updateSliderTrack(durationTrack, durationRange);

  stepRange.value = currentSettings.stepScale;
  stepValue.textContent = `${Number(currentSettings.stepScale).toFixed(1)}x`;
  updateSliderTrack(stepTrack, stepRange);

  keyboardToggle.checked = currentSettings.keyboardSmooth;

  if (activeHostname) {
    siteDomainEl.textContent = activeHostname;
    siteToggleBtn.disabled = false;
    const isExcluded = currentSettings.excludedDomains.includes(activeHostname);
    siteToggleBtn.textContent = isExcluded ? 'Disabled on site' : 'Enabled';
    siteToggleBtn.classList.toggle('excluded', isExcluded);
  } else {
    siteDomainEl.textContent = 'Unavailable on this page';
    siteToggleBtn.textContent = 'N/A';
    siteToggleBtn.disabled = true;
    siteToggleBtn.classList.remove('excluded');
  }
}

function init() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs && tabs[0];
    if (tab && tab.url) {
      try {
        const url = new URL(tab.url);
        if (url.protocol === 'http:' || url.protocol === 'https:') {
          activeHostname = url.hostname;
        }
      } catch (_) {
        activeHostname = null;
      }
    }

    chrome.storage.sync.get(DEFAULT_SETTINGS, (items) => {
      currentSettings = { ...DEFAULT_SETTINGS, ...items };
      render();
    });
  });
}

enabledToggle.addEventListener('change', () => {
  saveSettings({ enabled: enabledToggle.checked });
});

modeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.mode;
    if (mode && mode !== currentSettings.scrollMode) {
      saveSettings({ scrollMode: mode });
    }
  });
});

durationRange.addEventListener('input', () => {
  durationValue.textContent = `${durationRange.value} ms`;
  updateSliderTrack(durationTrack, durationRange);
});

durationRange.addEventListener('change', () => {
  saveSettings({ duration: Number(durationRange.value) });
});

stepRange.addEventListener('input', () => {
  stepValue.textContent = `${Number(stepRange.value).toFixed(1)}x`;
  updateSliderTrack(stepTrack, stepRange);
});

stepRange.addEventListener('change', () => {
  saveSettings({ stepScale: Number(stepRange.value) });
});

keyboardToggle.addEventListener('change', () => {
  saveSettings({ keyboardSmooth: keyboardToggle.checked });
});

siteToggleBtn.addEventListener('click', () => {
  if (!activeHostname) return;
  const list = new Set(currentSettings.excludedDomains);
  if (list.has(activeHostname)) {
    list.delete(activeHostname);
  } else {
    list.add(activeHostname);
  }
  saveSettings({ excludedDomains: Array.from(list) });
});

resetBtn.addEventListener('click', () => {
  saveSettings({ ...DEFAULT_SETTINGS });
});

init();
