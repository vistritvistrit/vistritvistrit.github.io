const SPOTIFY_DOMAIN = "open.spot" + "ify.com";
const DEFAULT_SPOTIFY_URL = "https://" + SPOTIFY_DOMAIN + "/track/5KU75fIHhP05d8Rhn7Z87a";


// 1. HYBRID MP3 + WEB AUDIO SOUND ENGINE
let sfxEnabled = true;
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

const audioCache = {};

function playAudioFile(elementId, fallbackFn) {
  if (!sfxEnabled) return;
  const audioEl = document.getElementById(elementId);
  const files = {
    'sfx-click': 'click.mp3',
    'sfx-doom': 'doom.mp3',
    'sfx-dialogue': 'dialogue.mp3',
    'sfx-cook': 'cook.mp3'
  };
  const file = files[elementId];

  if (file && audioEl) {
    audioEl.onerror = () => {
      if (fallbackFn) fallbackFn();
    };
    if (!audioEl.getAttribute('src')) {
      audioEl.setAttribute('src', file);
    }
    audioEl.currentTime = 0;
    audioEl.volume = 0.75;
    audioEl.play().catch(() => {
      if (fallbackFn) fallbackFn();
    });
    return;
  }

  if (fallbackFn) fallbackFn();
}


function playSynth(freq = 520, type = 'sine', duration = 0.12, slideTo = null, vol = 0.22) {
  if (!sfxEnabled) return;
  if (!audioCtx) audioCtx = new AudioCtx();
  if (audioCtx.state === 'suspended') audioCtx.resume();

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, audioCtx.currentTime + duration);
  }

  gain.gain.setValueAtTime(vol, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

function playTone(freq = 520, type = 'sine', duration = 0.12, slideTo = null, vol = 0.22) {
  playAudioFile('sfx-click', () => playSynth(freq, type, duration, slideTo, vol));
}

function playDoomHorn() {
  playAudioFile('sfx-doom', () => {
    playSynth(95, 'sawtooth', 0.45, 50, 0.28);
    setTimeout(() => playSynth(142, 'square', 0.35, 65, 0.2), 60);
  });
}

document.getElementById('sound-toggle').addEventListener('click', (e) => {
  sfxEnabled = !sfxEnabled;
  e.target.textContent = "SFX: " + (sfxEnabled ? "ON" : "OFF");
  if (sfxEnabled) playTone(660, 'triangle', 0.12, 880, 0.25);
});

// 2. GREEN DOOM GLITCH MODE TOGGLE
const glitchBtn = document.getElementById('glitch-toggle');
let glitchActive = false;

function triggerGlitchBurst(durationMs = 0) {
  document.body.classList.add('doom-glitch-active');
  playDoomHorn();
  spawnShockwave(window.innerWidth / 2, window.innerHeight / 2, '#39ff14');

  if (durationMs > 0) {
    setTimeout(() => {
      if (!glitchActive) document.body.classList.remove('doom-glitch-active');
    }, durationMs);
  }
}

glitchBtn.addEventListener('click', () => {
  glitchActive = !glitchActive;
  if (glitchActive) {
    glitchBtn.textContent = "☣ GLITCH: ACTIVE";
    triggerGlitchBurst(0);
  } else {
    glitchBtn.textContent = "⚡ DOOM GLITCH";
    document.body.classList.remove('doom-glitch-active');
    playTone(440, 'sine', 0.1, 220);
  }
});

// 3. VICTOR VON DOOM 2038 TIMELINE GLITCH
const nameEl = document.getElementById('scramble-name');
const subtitleEl = document.getElementById('doom-subtitle');
const originalName = "Vistrit Diwan";
const originalSub = "Stark Industries HUD // Multiverse Profile";
const doomPhantom = "VICTOR VON DOOM // 2038";
const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*ΩΨΔ";

function triggerDoomNameGlitch(e) {
  playDoomHorn();
  nameEl.classList.add('doom-glitch-text');
  subtitleEl.textContent = "⚠ TIMELINE ANOMALY // YEAR 2038-828 SIGNAL DETECTED";
  subtitleEl.style.color = "#39ff14";
  if (e && e.clientX) spawnShockwave(e.clientX, e.clientY, '#39ff14');

  let step = 0;
  clearInterval(nameEl.interval);

  nameEl.interval = setInterval(() => {
    step++;

    if (step <= 12) {
      nameEl.innerText = doomPhantom
        .split("")
        .map((ch, idx) => (ch === " " ? " " : (idx < step * 1.8 ? ch : chars[Math.floor(Math.random() * chars.length)])))
        .join("");
    } else if (step <= 18) {
      nameEl.innerText = doomPhantom;
    } else {
      const resolveIdx = (step - 18) * 1.2;
      nameEl.innerText = originalName
        .split("")
        .map((ch, idx) => (ch === " " ? " " : (idx < resolveIdx ? ch : chars[Math.floor(Math.random() * chars.length)])))
        .join("");

      if (resolveIdx >= originalName.length) {
        clearInterval(nameEl.interval);
        nameEl.innerText = originalName;
        subtitleEl.textContent = originalSub;
        subtitleEl.style.color = "";
        if (!glitchActive) {
          nameEl.classList.remove('doom-glitch-text');
        }
      }
    }
  }, 42);
}

nameEl.addEventListener('click', triggerDoomNameGlitch);

// 4. VERIFIED MCU DIALOGUES
const mcuQuotes = [
  {
    source: "ORIGINAL TRANSMISSION // HMMM",
    text: "\"hmmm... hmmmmmmmmmmmmmmm?\""
  },
  {
    source: "VICTOR VON DOOM // AVENGERS: DOOMSDAY (2038)",
    text: "\"Something's coming... something we may not be able to deter.\""
  },
  {
    source: "BRUCE BANNER // SPIDER-MAN: BRAND NEW DAY",
    text: "\"If DNA is mutating, it would be enormously dangerous.\""
  },
  {
    source: "VICTOR VON DOOM // AVENGERS: DOOMSDAY",
    text: "\"Are you satiated, mutant?\""
  },
  {
    source: "STEVE ROGERS // AVENGERS: ENDGAME",
    text: "\"Six stones, three teams, one shot. One round trip each, no mistakes, no do-overs. This is the fight of our lives and we're gonna win. Whatever it takes. Good luck.\""
  },
  {
    source: "TONY STARK // CAPTAIN AMERICA: CIVIL WAR",
    text: "\"There's no decision-making process here. We need to be put in check! Whatever form that takes, I'm game. If we can't accept limitations, we're boundaryless—we're no better than the bad guys.\""
  },
  {
    source: "WADE WILSON // DEADPOOL & WOLVERINE",
    text: "\"Sometimes the people we save, they save us right back.\""
  },
  {
    source: "AUNT MAY // SPIDER-MAN: NO WAY HOME",
    text: "\"With great power, there must also come great responsibility.\""
  },
   {
    source: "TONY STARK // AVENGERS: ENDGAME",
    text: "\"Part of the journey is the end. Everything's gonna work out exactly the way it's supposed to.\""
  },
  {
    source: "BANTU // ALA VAIKUNTHAPURRAMULOO",
    text: "\"If I tell the truth, I will be afraid only for that moment. But if I lie, I'll be afraid all the time.\""
  },
{
    source: "THOR // AVENGERS: DOOMSDAY",
    text: "\"I'm not even surprised that Loki is alive. I'm surprised he has a job.\""
  },
  {
    source: "VICTOR VON DOOM // AVENGERS: DOOMSDAY",
    text: "\"You knew one Stark, but Doom has buried thousands.\""
  }
];

let quoteIdx = 0;
const hmmDisplay = document.getElementById('hmm-display');
const quoteSource = document.getElementById('quote-source');

document.getElementById('hmm-btn').addEventListener('click', (e) => {
  quoteIdx = (quoteIdx + 1) % mcuQuotes.length;
  const item = mcuQuotes[quoteIdx];
  quoteSource.textContent = item.source;
  hmmDisplay.textContent = item.text;

  if (item.source.includes("DOOM")) {
    triggerGlitchBurst(500);
  } else {
    playAudioFile('sfx-dialogue', () => playSynth(440, 'triangle', 0.14, 880, 0.25));
  }

const isBattleworld = document.body.classList.contains('battleworld-active');
  spawnShockwave(e.clientX, e.clientY, isBattleworld ? '#d4af37' : '#00f0ff');
  hmmDisplay.style.transform = 'scale(1.03)';
  setTimeout(() => (hmmDisplay.style.transform = 'scale(1)'), 150);
});

// 5. 3D MOUSE TILT & SPOTLIGHT
const card = document.getElementById('card');
document.addEventListener('mousemove', (e) => {
  const rect = card.getBoundingClientRect();
  card.style.setProperty('--mouse-x', (e.clientX - rect.left) + "px");
  card.style.setProperty('--mouse-y', (e.clientY - rect.top) + "px");

  const rotateX = ((e.clientY - window.innerHeight / 2) / (window.innerHeight / 2)) * -5;
  const rotateY = ((e.clientX - window.innerWidth / 2) / (window.innerWidth / 2)) * 5;
  card.style.transform = "rotateX(" + rotateX + "deg) rotateY(" + rotateY + "deg)";
});

document.addEventListener('mouseleave', () => {
  card.style.transform = 'rotateX(0deg) rotateY(0deg)';
});

// 6. AVATAR & E.D.I.T.H. GLASSES IMAGE UPLOADS + DEFAULT ASSET LOADING
const avatarDropzone = document.getElementById('avatar-dropzone');
const avatarInput = document.getElementById('avatar-input');
const avatarImg = document.getElementById('avatar-img');
const avatarPlaceholder = document.getElementById('avatar-placeholder');
let currentAvatarDataUrl = "";

const edithDropzone = document.getElementById('edith-dropzone');
const edithInput = document.getElementById('edith-input');
const edithImg = document.getElementById('edith-img');
const edithPlaceholder = document.getElementById('edith-placeholder');
let currentEdithDataUrl = "";

const AVATAR_FALLBACK_IMG = "https://m.media-amazon.com/images/I/81zVktnOUwL.jpg";

function bindDefaultImageFallback(imgEl, placeholderEl) {
  const show = () => {
    imgEl.style.display = 'block';
    placeholderEl.style.display = 'none';
  };
  const hide = () => {
    if (imgEl === avatarImg && !imgEl.dataset.triedFallback) {
      imgEl.dataset.triedFallback = "1";
      imgEl.src = AVATAR_FALLBACK_IMG;
      return;
    }
    imgEl.style.display = 'none';
    placeholderEl.style.display = 'block';
  };

  imgEl.addEventListener('load', show);
  imgEl.addEventListener('error', hide);

  if (imgEl.complete) {
    if (imgEl.naturalWidth > 0) {
      show();
    } else {
      hide();
    }
  }
}


bindDefaultImageFallback(avatarImg, avatarPlaceholder);
bindDefaultImageFallback(edithImg, edithPlaceholder);

function applyAvatar(dataUrl) {
  if (!dataUrl) return;
  currentAvatarDataUrl = dataUrl;
  avatarImg.src = dataUrl;
  avatarImg.style.display = 'block';
  avatarPlaceholder.style.display = 'none';
  playTone(580, 'sine', 0.12, 920);
}

function applyEdithImage(dataUrl) {
  if (!dataUrl) return;
  currentEdithDataUrl = dataUrl;
  edithImg.src = dataUrl;
  edithImg.style.display = 'block';
  edithPlaceholder.style.display = 'none';
  playTone(720, 'triangle', 0.14, 1080);
}

function setupImageDropzone(zoneEl, inputEl, callback) {
  zoneEl.addEventListener('click', () => inputEl.click());
  inputEl.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      callback(ev.target.result);
      saveState();
    };
    reader.readAsDataURL(file);
  });
  zoneEl.addEventListener('dragover', (e) => {
    e.preventDefault();
    zoneEl.style.transform = 'scale(1.03)';
  });
  zoneEl.addEventListener('dragleave', () => {
    zoneEl.style.transform = '';
  });
  zoneEl.addEventListener('drop', (e) => {
    e.preventDefault();
    zoneEl.style.transform = '';
    const file = e.dataTransfer.files[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      callback(ev.target.result);
      saveState();
    };
    reader.readAsDataURL(file);
  });
}

setupImageDropzone(avatarDropzone, avatarInput, applyAvatar);
setupImageDropzone(edithDropzone, edithInput, applyEdithImage);

// 7. SPOTIFY LINK & TRACK EMBED ENGINE
const spotifyLink = document.getElementById('spotify-link');
const spotifyLabel = document.getElementById('spotify-label');
const spotifyEmbedContainer = document.getElementById('spotify-embed-container');
const spotifyIframe = document.getElementById('spotify-iframe');

function getSpotifyEmbedUrl(inputUrl) {
  if (!inputUrl) return null;
  let clean = inputUrl.trim();
  const embedBase = "https://" + SPOTIFY_DOMAIN + "/embed/";

  if (clean.startsWith('spotify:')) {
    const parts = clean.split(':');
    if (parts.length >= 3 && ['track', 'album', 'playlist', 'episode', 'show'].includes(parts[1])) {
      return embedBase + parts[1] + "/" + parts[2] + "?utm_source=generator&theme=0";
    }
    return null;
  }

  if (!clean.startsWith('http')) clean = 'https://' + clean;

  try {
    const urlObj = new URL(clean);
    if (!urlObj.hostname.includes('spot' + 'ify.com')) return null;

    const path = urlObj.pathname.replace(/^\/intl-[a-z-]+/i, '');
    const match = path.match(/^\/(?:embed\/)?(track|album|playlist|episode|show)\/([a-zA-Z0-9]+)/);

    if (match) {
      return embedBase + match[1] + "/" + match[2] + "?utm_source=generator&theme=0";
    }
  } catch (e) {
    return null;
  }
  return null;
}

function applySpotifyUrl(rawUrl) {
  if (!rawUrl || !rawUrl.trim()) return;
  let normalized = rawUrl.trim();

  if (normalized.startsWith('spotify:')) {
    const parts = normalized.split(':');
    if (parts.length >= 3) {
      normalized = "https://" + SPOTIFY_DOMAIN + "/" + parts[1] + "/" + parts[2];
    }
  } else if (!normalized.startsWith('http')) {
    normalized = 'https://' + normalized;
  }

  spotifyLink.href = normalized;

  const embedUrl = getSpotifyEmbedUrl(normalized);
  if (embedUrl) {
    spotifyIframe.src = embedUrl;
    spotifyEmbedContainer.style.display = 'block';
    spotifyLabel.textContent = 'Open in Spotify';
  } else {
    spotifyIframe.src = '';
    spotifyEmbedContainer.style.display = 'none';
    spotifyLabel.textContent = 'Spotify Profile';
  }
}

document.getElementById('edit-spotify-btn').addEventListener('click', () => {
  playTone(500, 'sine', 0.08);
  const nextUrl = prompt("Paste a Spotify Track, Album, Playlist, or Profile URL:", spotifyLink.href);
  if (nextUrl && nextUrl.trim()) {
    applySpotifyUrl(nextUrl);
    saveState();
  }
});

document.getElementById('clear-spotify-embed').addEventListener('click', () => {
  spotifyIframe.src = '';
  spotifyEmbedContainer.style.display = 'none';
});


// 8. DOB, ZODIAC & PERSISTENCE + EXPORTS
const dd = document.getElementById('dob-dd');
const mm = document.getElementById('dob-mm');
const yyyy = document.getElementById('dob-yyyy');
const ageReadout = document.getElementById('age-readout');
const zodiacBadge = document.getElementById('zodiac-badge');
const locInput = document.getElementById('location-input');
const bioInput = document.getElementById('bio-input');
const charCount = document.getElementById('char-count');
const saveToast = document.getElementById('save-toast');

function getZodiac(day, month) {
  const signs = [
    ["Capricorn", 19], ["Aquarius", 18], ["Pisces", 20], ["Aries", 19],
    ["Taurus", 20], ["Gemini", 20], ["Cancer", 22], ["Leo", 22],
    ["Virgo", 22], ["Libra", 22], ["Scorpio", 21], ["Sagittarius", 21], ["Capricorn", 31]
  ];
  return day <= signs[month - 1][1] ? signs[month - 1][0] : signs[month][0];
}

let lastCookedKey = "";

function triggerTemporalCook(year) {
  playAudioFile('sfx-cook', () => {
    playSynth(110, 'sawtooth', 0.9, 880, 0.35);
    setTimeout(() => playSynth(880, 'square', 0.9, 65, 0.35), 250);
    setTimeout(() => playSynth(140, 'sawtooth', 1.2, 40, 0.4), 600);
  });

  document.body.classList.add('temporal-cooked');
  triggerGlitchBurst(5000);
  triggerDoomNameGlitch();
  triggerCodeRain();
  if (!zeroGOn && antiGravBtn) antiGravBtn.click();

  subtitleEl.textContent = "🔥 CRITICAL ANOMALY // JAN " + year + " BREACH";
  subtitleEl.style.color = "#ff003c";

  let spins = 0;
  const chaosSpin = setInterval(() => {
    themeBtn.click();
    spawnShockwave(
      Math.random() * window.innerWidth,
      Math.random() * window.innerHeight,
      spins % 2 === 0 ? '#ff003c' : '#39ff14'
    );
    if (++spins >= 10) clearInterval(chaosSpin);
  }, 180);

  setTimeout(() => {
    document.body.classList.remove('temporal-cooked');
    if (zeroGOn && antiGravBtn) antiGravBtn.click();
    subtitleEl.textContent = originalSub;
    subtitleEl.style.color = "";
  }, 5000);
}

function triggerY2K38Overflow() {
  [980, 740, 520, 310, 140, 55].forEach((freq, i) => {
    setTimeout(() => playSynth(freq, 'sawtooth', 0.35, freq * 0.4, 0.35), i * 160);
  });

  document.body.classList.add('y2k38-overflow');
  triggerGlitchBurst(5500);
  triggerDoomNameGlitch();
  triggerCodeRain();
  if (!zeroGOn && antiGravBtn) antiGravBtn.click();

  zodiacBadge.textContent = "0x7FFFFFFF";
  subtitleEl.textContent = "⚠️ ERR_INT32_OVERFLOW // 03:14:07 UTC";
  subtitleEl.style.color = "#00f0ff";

  const binaryChars = "01011001 00110010 01001011 00110011 00111000";
  let tick = 0;
  const overflowLoop = setInterval(() => {
    tick++;
    const hexStamp = (2147483647 - tick * 14928371).toString(16).toUpperCase();
    ageReadout.innerHTML =
      `<span style="color:#00f0ff;font-family:monospace">0x${hexStamp} :: ${binaryChars.slice(0, (tick % 30) + 10)}</span>`;
    spawnShockwave(
      Math.random() * window.innerWidth,
      Math.random() * window.innerHeight,
      tick % 2 === 0 ? '#00f0ff' : '#ff003c'
    );
    if (tick === 12) yyyy.value = "-1901";
    if (tick >= 24) clearInterval(overflowLoop);
  }, 200);

  setTimeout(() => {
    document.body.classList.remove('y2k38-overflow');
    if (zeroGOn && antiGravBtn) antiGravBtn.click();
    yyyy.value = "2038";
    subtitleEl.textContent = originalSub;
    subtitleEl.style.color = "";
    validateAndSyncDOB(false);
  }, 5200);
}

function validateAndSyncDOB(shouldSave = true) {
  const rawD = dd.value.trim();
  const rawM = mm.value.trim();
  const rawY = yyyy.value.trim();

  if (shouldSave) saveState();

  if (!rawD || !rawM || !rawY) {
    lastCookedKey = "";
    zodiacBadge.textContent = "";
    ageReadout.textContent = "Enter DD / MM / YYYY for live stats";
    return;
  }

  const d = parseInt(rawD, 10);
  const m = parseInt(rawM, 10);
  const y = parseInt(rawY, 10);
  const now = new Date();
  const currentYear = now.getFullYear();

  if (m < 1 || m > 12) {
    zodiacBadge.textContent = "INVALID";
    ageReadout.innerHTML = '<span style="color:#ff003c">Month must be 01 – 12</span>';
    return;
  }

  if (d < 1 || d > 31) {
    zodiacBadge.textContent = "INVALID";
    ageReadout.innerHTML = '<span style="color:#ff003c">Day must be 01 – 31</span>';
    return;
  }

  if (rawY.length < 4 || y < 1) {
    zodiacBadge.textContent = "";
    ageReadout.textContent = "Finish entering 4-digit year...";
    return;
  }

  const birth = new Date(y, m - 1, d);
  birth.setFullYear(y);
  const isValidCalendarDate =
    birth.getFullYear() === y &&
    birth.getMonth() === m - 1 &&
    birth.getDate() === d;

  if (!isValidCalendarDate) {
    const maxDays = new Date(y, m, 0).getDate();
    zodiacBadge.textContent = "INVALID";
    ageReadout.innerHTML = `<span style="color:#ff003c">Month ${String(m).padStart(2, '0')} in ${y} only has ${maxDays} days</span>`;
    return;
  }

  zodiacBadge.textContent = getZodiac(d, m);

  if (birth > now) {
    const yearsAhead = y - currentYear;
    ageReadout.innerHTML =
      'Status: <strong style="color:var(--accent-cyan)">Time Traveler</strong> • Arrives in <strong style="color:var(--accent-magenta)">' + yearsAhead + ' yrs</strong>';
  } else {
    let age = currentYear - birth.getFullYear();
    const hasHadBirthday =
      now.getMonth() > birth.getMonth() ||
      (now.getMonth() === birth.getMonth() && now.getDate() >= birth.getDate());
    if (!hasHadBirthday) age--;

    const nextBday = new Date(currentYear + (hasHadBirthday ? 1 : 0), m - 1, d);
    const daysLeft = Math.max(0, Math.ceil((nextBday - now) / (1000 * 60 * 60 * 24)));

    ageReadout.innerHTML =
      'Age: <strong style="color:var(--accent-cyan)">' + age +
      ' yrs</strong> • Next b-day in <strong style="color:var(--accent-magenta)">' + daysLeft + 'd</strong>';
  }

  const dateKey = `${d}-${m}-${y}`;
  if (d === 19 && m === 1 && y === 2038) {
    if (lastCookedKey !== dateKey) {
      lastCookedKey = dateKey;
      triggerY2K38Overflow();
    }
  } else if (m === 1 && d >= 5 && d <= 15 && (y === 2009 || y === 2020)) {
    if (lastCookedKey !== dateKey) {
      lastCookedKey = dateKey;
      triggerTemporalCook(y);
    }
  } else {
    lastCookedKey = "";
  }
}

function updateDOBStats() {
  validateAndSyncDOB(false);
}

[dd, mm, yyyy].forEach((input, idx, arr) => {
  input.addEventListener('focus', () => input.select());

  input.addEventListener('input', () => {
    playTone(600 + idx * 90, 'sine', 0.04);
    let val = input.value.replace(/\D/g, '');

    if (input === dd) {
      if (val.length >= 2) {
        const twoDigit = parseInt(val.slice(0, 2), 10);
        if (twoDigit > 31) {
          input.value = '0' + val[0];
          mm.focus();
          mm.value = val[1];
          mm.dispatchEvent(new Event('input'));
          return;
        }
        input.value = val.slice(0, 2);
        mm.focus();
      } else {
        input.value = val;
        if (val.length === 1 && parseInt(val, 10) >= 4) {
          input.value = '0' + val;
          mm.focus();
        }
      }
    } else if (input === mm) {
      if (val.length >= 2) {
        const twoDigit = parseInt(val.slice(0, 2), 10);
        if (twoDigit > 12) {
          input.value = '0' + val[0];
          yyyy.focus();
          yyyy.value = val[1];
          yyyy.dispatchEvent(new Event('input'));
          return;
        }
        input.value = val.slice(0, 2);
        yyyy.focus();
      } else {
        input.value = val;
        if (val.length === 1 && parseInt(val, 10) >= 2) {
          input.value = '0' + val;
          yyyy.focus();
        }
      }
    } else {
      input.value = val.slice(0, 4);
    }

    validateAndSyncDOB(true);
  });

  input.addEventListener('blur', () => {
    if ((input === dd || input === mm) && input.value.length === 1) {
      input.value = input.value === '0' ? '01' : '0' + input.value;
      validateAndSyncDOB(true);
    }
  });

  input.addEventListener('keydown', (e) => {
    const advanceKeys = [' ', '/', '-', '.', 'Enter', 'ArrowRight'];
    if (e.key === 'Backspace' && input.value.length === 0 && idx > 0) {
      arr[idx - 1].focus();
    } else if (advanceKeys.includes(e.key) && idx < arr.length - 1) {
      if (e.key === 'ArrowRight' && input.selectionStart !== input.value.length) return;
      if (input.value.length === 0) return;
      e.preventDefault();
      if ((input === dd || input === mm) && input.value.length === 1) {
        input.value = input.value === '0' ? '01' : '0' + input.value;
        validateAndSyncDOB(true);
      }
      arr[idx + 1].focus();
    } else if (e.key === 'ArrowLeft' && idx > 0 && input.selectionStart === 0) {
      e.preventDefault();
      arr[idx - 1].focus();
    }
  });
});

document.getElementById('detect-loc').addEventListener('click', () => {
  playTone(540, 'triangle', 0.1, 760);
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  locInput.value = tz.replace('_', ' ');
  saveState();
});

function getProfilePayload() {
  const dobFormatted = (dd.value && mm.value && yyyy.value)
    ? yyyy.value.padStart(4, '0') + "-" + mm.value.padStart(2, '0') + "-" + dd.value.padStart(2, '0')
    : "";
  return {
    name: "Vistrit Diwan",
    dob: { dd: dd.value, mm: mm.value, yyyy: yyyy.value, iso: dobFormatted },
    location: locInput.value,
    bio: bioInput.value,
    spotifyUrl: spotifyLink.href,
    avatarDataUrl: currentAvatarDataUrl,
    edithDataUrl: currentEdithDataUrl
  };
}

function saveState() {
  const payload = getProfilePayload();
  try {
    localStorage.setItem('vistrit_profile_v5', JSON.stringify(payload));
  } catch (err) {
    const lite = Object.assign({}, payload, { avatarDataUrl: "", edithDataUrl: "" });
    localStorage.setItem('vistrit_profile_v5', JSON.stringify(lite));
  }
  charCount.textContent = bioInput.value.length + " chars";
  saveToast.classList.add('visible');
  clearTimeout(saveToast.timer);
  saveToast.timer = setTimeout(() => saveToast.classList.remove('visible'), 1500);
}

locInput.addEventListener('input', () => {
  const normalized = locInput.value.trim().toLowerCase();
  if (normalized === 'battleworld' && battleworldThemeIndex !== -1 && themeIdx !== battleworldThemeIndex) {
    applyThemeByIndex(battleworldThemeIndex);
    spawnShockwave(window.innerWidth / 2, window.innerHeight / 2, '#d4af37');
  }
  saveState();
});

bioInput.addEventListener('input', saveState);

function triggerDownload(filename, content, mimeType) {
  playTone(480, 'triangle', 0.12, 960);
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

document.getElementById('export-vcard').addEventListener('click', () => {
  const p = getProfilePayload();
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "N:Diwan;Vistrit;;;",
    "FN:Vistrit Diwan"
  ];
  if (p.dob.iso) lines.push("BDAY:" + p.dob.iso);
  if (p.location) lines.push("ADR;TYPE=HOME:;;" + p.location.replace(/;/g, ',') + ";;;;");
  if (p.spotifyUrl) lines.push("URL;TYPE=Spotify:" + p.spotifyUrl);
  if (p.bio) lines.push("NOTE:" + p.bio.replace(/\n/g, '\\n'));
  lines.push("END:VCARD");
  triggerDownload("Vistrit_Diwan.vcf", lines.join("\r\n"), "text/vcard;charset=utf-8");
});

document.getElementById('export-json').addEventListener('click', () => {
  const p = getProfilePayload();
  triggerDownload("profile.json", JSON.stringify(p, null, 2), "application/json");
});

async function initProfileData() {
  let localData = {};
  try {
    localData = JSON.parse(localStorage.getItem('vistrit_profile_v5') || '{}');
  } catch (e) {}

  if (localData.dob) {
    dd.value = localData.dob.dd || '';
    mm.value = localData.dob.mm || '';
    yyyy.value = localData.dob.yyyy || '';
  }
  if (localData.location) locInput.value = localData.location;
  if (localData.bio) bioInput.value = localData.bio;
  applySpotifyUrl(localData.spotifyUrl || DEFAULT_SPOTIFY_URL);
  if (localData.avatarDataUrl) applyAvatar(localData.avatarDataUrl);
  if (localData.edithDataUrl) applyEdithImage(localData.edithDataUrl);

  charCount.textContent = bioInput.value.length + " chars";
  updateDOBStats();
}

initProfileData();


document.getElementById('reset-btn').addEventListener('click', () => {
  playTone(300, 'sawtooth', 0.14, 150);
  localStorage.removeItem('vistrit_profile_v5');
  dd.value = mm.value = yyyy.value = locInput.value = bioInput.value = '';
  applySpotifyUrl(DEFAULT_SPOTIFY_URL);

  currentAvatarDataUrl = "";
  currentEdithDataUrl = "";
  delete avatarImg.dataset.triedFallback;
  avatarImg.src = "avatar.png";
  edithImg.src = "edith.png";

  updateDOBStats();
  charCount.textContent = '0 chars';
});

// 9. 8 MULTIVERSE VIBE SHIFTS & LIVE CLOCK
const themes = [
  { label: "Cyber Cyan", cyan: '#00f0ff', magenta: '#ff007f', violet: '#8b5cf6', bg: '#05080c', card: 'rgba(12, 19, 34, 0.78)' },
  { label: "Stark E.D.I.T.H.", cyan: '#38bdf8', magenta: '#818cf8', violet: '#0284c7', bg: '#030a16', card: 'rgba(8, 22, 44, 0.80)' },
  { label: "Mark 85 Armor", cyan: '#fbbf24', magenta: '#ef4444', violet: '#b91c1c', bg: '#130505', card: 'rgba(34, 10, 10, 0.82)' },
  { label: "Latveria Doom", cyan: '#39ff14', magenta: '#10b981', violet: '#059669', bg: '#020a04', card: 'rgba(4, 24, 10, 0.84)' },
  { label: "Deadpool Merc", cyan: '#ff1e42', magenta: '#f8fafc', violet: '#991b1b', bg: '#110407', card: 'rgba(28, 8, 12, 0.82)' },
  { label: "Quantum Realm", cyan: '#c084fc', magenta: '#f472b6', violet: '#7e22ce', bg: '#0b0416', card: 'rgba(22, 10, 42, 0.80)' },
  { label: "Solar Flare", cyan: '#fb923c', magenta: '#facc15', violet: '#ea580c', bg: '#120802', card: 'rgba(32, 16, 6, 0.80)' },
  { label: "Symbiote Void", cyan: '#e2e8f0', magenta: '#64748b', violet: '#334155', bg: '#030303', card: 'rgba(14, 14, 16, 0.86)' },
  { 
    label: "Doomed TVA", 
    cyan: '#10b981',    // Loki / Doom Temporal Emerald (Crisp Borders & Highlights)
    magenta: '#9333ea', // Deep Cosmic Void Purple (Heavy Secondary Glow & Gradients)
    violet: '#ff6b00',  // TVA Pruning Orange (Timeline Sparks & Shockwaves)
    bg: '#0e051d',      // Rich Cosmic Purple Void Background
    card: 'rgba(26, 10, 46, 0.88)' // Cosmic Purple-Tinted Glass Card
  },
  { label: "Battleworld", cyan: '#b5831d', magenta: '#1e293b', violet: '#64748b', bg: '#dde3ea', card: 'rgba(248, 250, 252, 0.94)' }
];

let themeIdx = 0;
const themeBtn = document.getElementById('theme-toggle');

const battleworldThemeIndex = themes.findIndex((t) => t.label === "Battleworld");

function applyThemeByIndex(index, clickEvent = null) {
  themeIdx = ((index % themes.length) + themes.length) % themes.length;
  const t = themes[themeIdx];
  const isBattleworld = t.label === "Battleworld";

  document.body.classList.toggle('battleworld-active', isBattleworld);
  document.documentElement.style.setProperty('--accent-cyan', t.cyan);
  document.documentElement.style.setProperty('--accent-magenta', t.magenta);
  document.documentElement.style.setProperty('--accent-violet', t.violet);
  document.documentElement.style.setProperty('--bg-dark', t.bg);
  document.documentElement.style.setProperty('--card-bg', t.card);
  document.documentElement.style.setProperty(
    '--border-glow',
    isBattleworld ? 'rgba(180, 134, 25, 0.9)' : t.cyan + "66"
  );

  themeBtn.textContent = "Vibe: " + t.label;
  playTone(320 + themeIdx * 65, 'triangle', 0.14, 640 + themeIdx * 80, 0.24);
  if (clickEvent && clickEvent.clientX) {
    spawnShockwave(clickEvent.clientX, clickEvent.clientY, isBattleworld ? '#d4af37' : t.cyan);
  }
}

themeBtn.addEventListener('click', (e) => {
  applyThemeByIndex(themeIdx + 1, e);
});

setInterval(() => {
  document.getElementById('live-clock').textContent = new Date().toLocaleTimeString();
}, 1000);

// 10. PARTICLE CONSTELLATION + CLICK SHOCKWAVES
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');
let width, height, particles;
let shockwaves = [];
const mouse = { x: null, y: null };
const doomRunes = ["Ω", "Ψ", "Δ", "2038", "828", "DOOM", "616", "EDITH"];

function spawnShockwave(x, y, color = '#00f0ff') {
  shockwaves.push({ x, y, radius: 10, alpha: 0.9, color });
}

window.addEventListener('click', (e) => {
  if (e.target.tagName !== 'BUTTON' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
    const activeCyan = getComputedStyle(document.documentElement).getPropertyValue('--accent-cyan').trim();
    spawnShockwave(e.clientX, e.clientY, glitchActive ? '#39ff14' : activeCyan);
  }
});

window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

function initCanvas() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  particles = Array.from({ length: 75 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 1.15,
    vy: (Math.random() - 0.5) * 1.15,
    r: Math.random() * 2 + 1,
    rune: doomRunes[Math.floor(Math.random() * doomRunes.length)]
  }));
}

function animateCanvas() {
  ctx.clearRect(0, 0, width, height);
  const isDoom = document.body.classList.contains('doom-glitch-active');
  const isBattleworld = document.body.classList.contains('battleworld-active');
  const accent = isDoom
    ? '#39ff14'
    : isBattleworld
      ? '#d4af37'
      : getComputedStyle(document.documentElement).getPropertyValue('--accent-cyan').trim();

  for (let idx = shockwaves.length - 1; idx >= 0; idx--) {
    const sw = shockwaves[idx];
    sw.radius += 12;
    sw.alpha -= 0.025;
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
    ctx.strokeStyle = sw.color;
    ctx.globalAlpha = Math.max(0, sw.alpha);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.globalAlpha = 1;
    if (sw.alpha <= 0) shockwaves.splice(idx, 1);
  }

  particles.forEach((p, i) => {
    const speedMult = isDoom ? 2.3 : 1;
    p.x += p.vx * speedMult;
    p.y += p.vy * speedMult;
    if (p.x < 0 || p.x > width) p.vx *= -1;
    if (p.y < 0 || p.y > height) p.vy *= -1;

    if (isDoom && i % 4 === 0) {
      ctx.font = 'bold 12px monospace';
      ctx.fillStyle = '#39ff14';
      ctx.fillText(p.rune, p.x, p.y);
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
    }

    for (let j = i + 1; j < particles.length; j++) {
      const p2 = particles[j];
      const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
      if (dist < 135) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = isDoom
          ? "rgba(57, 255, 20, " + (0.28 * (1 - dist / 135)) + ")"
          : isBattleworld
            ? "rgba(212, 175, 55, " + (0.22 * (1 - dist / 135)) + ")"
            : "rgba(255, 255, 255, " + (0.15 * (1 - dist / 135)) + ")";
        ctx.stroke();
      }
    }

    if (mouse.x !== null) {
      const mDist = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (mDist < 175) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = accent;
        ctx.globalAlpha = 0.4 * (1 - mDist / 175);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
  });

  requestAnimationFrame(animateCanvas);
}

window.addEventListener('resize', initCanvas);
initCanvas();
animateCanvas();
// SECRET MULTIVERSE CHEAT CODES (Works anywhere, even inside text fields)
let secretBuffer = "";
document.addEventListener("keydown", (e) => {
  if (e.key.length !== 1) return;
  secretBuffer = (secretBuffer + e.key.toLowerCase()).slice(-12);

  // 1. Type "doom" -> Full Latveria Takeover + Name Glitch + Triple Shockwave
  if (secretBuffer.endsWith("doom")) {
    triggerDoomNameGlitch();
    if (!glitchActive) glitchBtn.click();
    [0, 150, 300].forEach(d => setTimeout(() => spawnShockwave(innerWidth / 2, innerHeight / 2, "#39ff14"), d));
    secretBuffer = "";
  }

  // 2. Type "edith" -> Tactical HUD Scan + E.D.I.T.H. Theme + Orbital Shockwave
  if (secretBuffer.endsWith("edith")) {
    themeIdx = 0; themeBtn.click(); // Switches to Stark E.D.I.T.H. theme
    subtitleEl.textContent = "🕶 E.D.I.T.H. ORBITAL TARGETING // ONLINE";
    subtitleEl.style.color = "#38bdf8";
    playTone(980, "sine", 0.35, 1480, 0.3);
    for (let i = 0; i < 5; i++) setTimeout(() => spawnShockwave(innerWidth / 2, innerHeight / 2, "#38bdf8"), i * 110);
    secretBuffer = "";
  }

  // 3. Type "snap" -> Thanos 50% Disintegration + Auto-Restore
  if (secretBuffer.endsWith("snap")) {
    playDoomHorn();
    card.style.transition = "all 1.2s ease";
    card.style.opacity = "0.08";
    card.style.filter = "blur(14px) grayscale(100%)";
    subtitleEl.textContent = " dust... // REALITY STONE FLUX";
    setTimeout(() => {
      card.style.opacity = "1";
      card.style.filter = "none";
      subtitleEl.textContent = originalSub;
    }, 1800);
    secretBuffer = "";
  }

  // 4. Type "jarvis" -> Full Multiverse Theme Overdrive Roulette
  if (secretBuffer.endsWith("jarvis")) {
    let spins = 0;
    const spinTimer = setInterval(() => {
      themeBtn.click();
      if (++spins >= 8) clearInterval(spinTimer);
    }, 140);
    secretBuffer = "";
  }
  // 5. Type "matrix" -> Neon Code Rain
  if (secretBuffer.endsWith("matrix")) {
    triggerCodeRain();
    secretBuffer = "";
  }

});

// 5. Type "matrix" -> Transparent Overlay Code Rain (Doesn't hide your page)
function triggerCodeRain() {
  playDoomHorn();
  const rainCanvas = document.createElement("canvas");
  Object.assign(rainCanvas.style, {
    position: "fixed", inset: "0", zIndex: "999", pointerEvents: "none", transition: "opacity 0.6s"
  });
  document.body.appendChild(rainCanvas);
  const rCtx = rainCanvas.getContext("2d");
  rainCanvas.width = innerWidth;
  rainCanvas.height = innerHeight;

  const cols = Math.floor(rainCanvas.width / 20);
  const streams = Array.from({ length: cols }, () => ({
    y: Math.random() * -rainCanvas.height,
    speed: 5 + Math.random() * 7,
    len: 8 + Math.floor(Math.random() * 10)
  }));
  const glyphs = "01ΩΨΔΣ828616DOOMEDITH";

  let animId;
  function drawRain() {
    rCtx.clearRect(0, 0, rainCanvas.width, rainCanvas.height); // 100% transparent clear
    rCtx.font = "bold 15px monospace";

    streams.forEach((s, i) => {
      for (let t = 0; t < s.len; t++) {
        const charY = s.y - t * 18;
        if (charY < 0 || charY > rainCanvas.height) continue;
        const alpha = (1 - t / s.len) * 0.85;
        rCtx.fillStyle = t === 0 ? `rgba(220, 255, 220, ${alpha})` : `rgba(57, 255, 20, ${alpha})`;
        const char = glyphs[Math.floor(Math.random() * glyphs.length)];
        rCtx.fillText(char, i * 20, charY);
      }
      s.y += s.speed;
      if (s.y - s.len * 18 > rainCanvas.height) {
        s.y = Math.random() * -150;
      }
    });
    animId = requestAnimationFrame(drawRain);
  }
  drawRain();

  setTimeout(() => {
    rainCanvas.style.opacity = "0";
    setTimeout(() => { cancelAnimationFrame(animId); rainCanvas.remove(); }, 600);
  }, 4500);
}

const antiGravBtn = document.getElementById('antigrav-btn');
let zeroGOn = false;

if (antiGravBtn) {
  antiGravBtn.addEventListener('click', () => {
    zeroGOn = !zeroGOn;

    if (zeroGOn) {
      const rand = (min, max) => (min + Math.random() * (max - min)).toFixed(1);
      const sign = () => (Math.random() < 0.5 ? -1 : 1);

      card.querySelectorAll(':scope > *').forEach((el) => {
        el.style.setProperty('--drop-x', `${sign() * rand(18, 55)}px`);
        el.style.setProperty('--drop-y', `${rand(42, 95)}px`);
        el.style.setProperty('--drop-r', `${sign() * rand(10, 24)}deg`);
        el.style.setProperty('--float-x1', `${sign() * rand(20, 52)}px`);
        el.style.setProperty('--float-y1', `${-rand(22, 54)}px`);
        el.style.setProperty('--float-x2', `${sign() * rand(18, 48)}px`);
        el.style.setProperty('--float-y2', `${rand(12, 42)}px`);
        el.style.setProperty('--float-r1', `${sign() * rand(6, 16)}deg`);
        el.style.setProperty('--float-r2', `${sign() * rand(7, 18)}deg`);
        el.style.setProperty('--float-dur', `${rand(7.5, 12.5)}s`);
      });

      document.body.classList.add('zerog-on');
      antiGravBtn.textContent = 'ZERO-G: ON';
      playDoomHorn();
      spawnShockwave(window.innerWidth / 2, window.innerHeight / 2, '#00f0ff');
    } else {
      document.body.classList.remove('zerog-on');
      antiGravBtn.textContent = 'ZERO-G: OFF';
      playTone(540, 'triangle', 0.2, 260, 0.22);
    }
  });
}


const spotifyPool = [
  DEFAULT_SPOTIFY_URL,
  "https://open.spotify.com/playlist/2XBFmk4WqxQGVbxHSpcPu7",
  "https://open.spotify.com/track/1yT8dOE9VJfZFcYuVCEEF8",
  "https://open.spotify.com/playlist/0wiT9YsiATOW6aT15urF1k",
  "https://open.spotify.com/track/7BOKGKY2DAjq64NPsTjCyX"
];

const shuffleSpotifyBtn = document.getElementById('shuffle-spotify-btn');
let lastSpotifyPick = spotifyLink.href;

if (shuffleSpotifyBtn) {
  shuffleSpotifyBtn.addEventListener('click', (e) => {
    const choices = spotifyPool.filter((url) => url !== lastSpotifyPick);
    const listToUse = choices.length > 0 ? choices : spotifyPool;
    const picked = listToUse[Math.floor(Math.random() * listToUse.length)];
    const isPlaylist = picked.includes('/playlist/');

    lastSpotifyPick = picked;
    applySpotifyUrl(picked);
    saveState();

    shuffleSpotifyBtn.textContent = isPlaylist ? 'Shuffle (Playlist)' : 'Shuffle (Track)';
    playTone(isPlaylist ? 420 : 620, 'triangle', 0.14, isPlaylist ? 780 : 980, 0.24);
    if (e && e.clientX) {
      spawnShockwave(e.clientX, e.clientY, '#1db954');
    }
  });
}

const bwTextNodes = new Map();
const bwObserver = new MutationObserver(() => {
  if (!document.body.classList.contains('battleworld-active')) return;
  const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (node.parentElement === nameEl && node.nodeValue.trim() === originalName) continue;
    const next = node.nodeValue
      .replace(/victor von doom/gi, 'GOD EMPEROR DOOM')
      .replace(/god emperor doom\s*\/\/\s*2038/gi, 'TONY STARK // 1438');
    if (next !== node.nodeValue) {
      if (!bwTextNodes.has(node)) bwTextNodes.set(node, node.nodeValue);
      node.nodeValue = next;
    }
  }
});

function syncBattleworldText() {
  const active = document.body.classList.contains('battleworld-active');
  if (active) {
    bwObserver.observe(card, { subtree: true, characterData: true, childList: true });
    bwObserver.takeRecords();
    const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement === nameEl && node.nodeValue.trim() === originalName) continue;
      const next = node.nodeValue
        .replace(/victor von doom/gi, 'GOD EMPEROR DOOM')
        .replace(/god emperor doom\s*\/\/\s*2038/gi, 'TONY STARK // 1438');
      if (next !== node.nodeValue) {
        if (!bwTextNodes.has(node)) bwTextNodes.set(node, node.nodeValue);
        node.nodeValue = next;
      }
    }
  } else {
    bwObserver.disconnect();
    bwTextNodes.forEach((original, node) => { node.nodeValue = original; });
    bwTextNodes.clear();
  }
}

new MutationObserver(syncBattleworldText).observe(document.body, {
  attributes: true,
  attributeFilter: ['class']
});
syncBattleworldText();

const avatarFallbackLink = document.getElementById("avatar-fallback-link");
if (avatarFallbackLink) {
  avatarFallbackLink.style.display = "none";
}
