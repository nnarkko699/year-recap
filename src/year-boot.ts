const RANKS: Array<[string, number, string]> = [
  ["БЛИН", 794, "раза"],
  ["ЛЮБЛЮ", 740, "раз"],
  ["ЗАЯ / ЗАЙ", 436, "раз"],
  ["Я ТЕБЯ ЛЮБЛЮ", 70, "раз"],
  ["ВСЁ ПОД КОНТРОЛЕМ", 30, "раз"],
];

const LETTER_KEYS: Record<string, string> = {
  self: "Письмо себе",
  each: "Письмо друг другу",
  shared: "Общее письмо",
};

const STORE = "year-recap-letters-preview-v2";
const DEADLINE = Date.parse("2027-01-07T00:00:00+03:00");
const SEND_AT = "1 января 2028, 00:00, Москва";

type LetterVersion = { text: string; saved: string };
type LetterDraft = { to: string; email: string; versions: LetterVersion[] };

const $ = (sel: string) => document.querySelector(sel);
const $$ = (sel: string) => [...document.querySelectorAll(sel)];
const fmt = (n: number) => Number(n).toLocaleString("ru-RU");

function sessionGet(key: string) {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}
function sessionSet(key: string, value: string) {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    /* private mode */
  }
}

function readLetter(): LetterDraft | null {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE) || "null") as LetterDraft | null;
    if (!raw || !Array.isArray(raw.versions)) return null;
    return raw;
  } catch {
    return null;
  }
}
function writeLetter(entry: LetterDraft | null) {
  try {
    if (!entry) localStorage.removeItem(STORE);
    else localStorage.setItem(STORE, JSON.stringify(entry));
  } catch {
    /* private mode */
  }
}

export function bootYearArchive() {
  const ac = new AbortController();
  const { signal } = ac;
  const originalAdd = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (type, listener, options) {
    if (signal.aborted) return;
    if (options && typeof options === "object") {
      return originalAdd.call(this, type, listener, { ...options, signal });
    }
    return originalAdd.call(this, type, listener, { signal });
  };
  try {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let frame = 0;
  let dead = false;
  const cleanups: Array<() => void> = [];

  const canvas = document.querySelector<HTMLCanvasElement>("#snow");
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext("2d");
    if (ctx) {
      let w = 0;
      let h = 0;
      let flakes: Array<{ x: number; y: number; r: number; v: number; p: number; g: boolean }> = [];
      const resize = () => {
        const d = Math.min(devicePixelRatio || 1, 2);
        w = canvas.width = Math.floor(innerWidth * d);
        h = canvas.height = Math.floor(innerHeight * d);
        canvas.style.width = innerWidth + "px";
        canvas.style.height = innerHeight + "px";
        flakes = Array.from({ length: Math.min(105, Math.round(innerWidth / 13)) }, () => ({
          x: Math.random() * w,
          y: Math.random() * h,
          r: (0.45 + Math.random() * 1.45) * d,
          v: (0.12 + Math.random() * 0.42) * d,
          p: Math.random() * 6.28,
          g: Math.random() > 0.82,
        }));
      };
      resize();
      const onResize = () => resize();
      addEventListener("resize", onResize, { passive: true });
      const draw = () => {
        if (dead) return;
        if (!document.hidden && ctx) {
          ctx.clearRect(0, 0, w, h);
          for (const f of flakes) {
            f.y += f.v;
            f.x += Math.sin((f.p += 0.008)) * 0.22;
            if (f.y > h + 3) {
              f.y = -3;
              f.x = Math.random() * w;
            }
            ctx.fillStyle = f.g ? "rgba(239,207,145,.72)" : "rgba(225,235,228,.58)";
            ctx.shadowBlur = f.g ? 9 : 0;
            ctx.shadowColor = "rgba(239,207,145,.8)";
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.shadowBlur = 0;
        }
        frame = requestAnimationFrame(draw);
      };
      draw();
      cleanups.push(() => {
        cancelAnimationFrame(frame);
        removeEventListener("resize", onResize);
      });
    }
  }

  const bulb = document.querySelector<HTMLButtonElement>("#bulb");
  const hint = document.querySelector("#hint");
  bulb?.addEventListener("click", () => {
    const active = bulb.classList.toggle("active");
    bulb.setAttribute("aria-pressed", String(active));
    hint?.classList.toggle("visible", active);
  });

  const loginForm = document.querySelector<HTMLFormElement>("#loginForm");
  const openSite = (email: string) => {
    const site = document.querySelector<HTMLElement>("#site");
    const login = document.querySelector<HTMLElement>("#login");
    if (!site || !login) return;
    login.hidden = true;
    site.hidden = false;
    requestAnimationFrame(() => site.classList.add("ready"));
    sessionSet("archive-open", "1");
    sessionSet("archive-email", email);
    initReveals();
    playFinalWhenSeen();
  };

  loginForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const err = document.querySelector("#err");
    const emailInput = document.querySelector<HTMLInputElement>("#user");
    const passInput = document.querySelector<HTMLInputElement>("#pass");
    if (!err || !emailInput || !passInput) return;
    err.textContent = "";
    const email = emailInput.value.trim().toLowerCase();
    const password = passInput.value;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      err.textContent = "Введите корректный email";
      emailInput.focus();
      return;
    }
    if (!password) {
      err.textContent = "Введите пароль";
      return;
    }
    passInput.value = "";
    openSite(email);
  });

  const revealObserver =
    !reduceMotion && "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                revealObserver?.unobserve(entry.target);
              }
            }
          },
          { threshold: 0.13, rootMargin: "0px 0px -35px 0px" },
        )
      : null;

  const counted = new WeakSet<Element>();
  const animateCount = (el: HTMLElement) => {
    if (counted.has(el)) return;
    counted.add(el);
    const total = Number(el.dataset.to || 0);
    if (reduceMotion) {
      el.textContent = fmt(total);
      return;
    }
    const start = performance.now();
    const duration = 1450;
    const tick = (now: number) => {
      if (dead) return;
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(total * eased));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const countObserver =
    !reduceMotion && "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                animateCount(entry.target as HTMLElement);
                countObserver?.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.35 },
        )
      : null;
  $$(".count").forEach((el) => {
    if (countObserver) countObserver.observe(el);
    else if (el instanceof HTMLElement) el.textContent = fmt(Number(el.dataset.to || 0));
  });

  function initReveals() {
    if (!revealObserver) {
      $$(".reveal").forEach((el) => el.classList.add("visible"));
      $$(".count").forEach((el) => {
        if (el instanceof HTMLElement) animateCount(el);
      });
      document.querySelector("#finalPanel")?.classList.add("play");
      const paw = document.querySelector<HTMLButtonElement>("#paw");
      if (paw) paw.disabled = false;
      return;
    }
    $$(".reveal").forEach((el) => revealObserver.observe(el));
  }

  const rank = document.querySelector("#rank");
  if (rank) {
    rank.replaceChildren();
    const max = Math.max(...RANKS.map((item) => item[1]));
    RANKS.forEach(([word, value]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "glass row rv";
      const top = document.createElement("div");
      const label = document.createElement("span");
      label.textContent = word;
      const count = document.createElement("span");
      count.className = "gold";
      count.textContent = fmt(value);
      top.append(label, count);
      const track = document.createElement("span");
      track.className = "bar";
      const fill = document.createElement("i");
      fill.style.setProperty("--w", `${Math.max(8, (value / max) * 100)}%`);
      track.append(fill);
      button.append(top, track);
      button.addEventListener("click", () => button.classList.toggle("on"));
      rank.append(button);
    });
  }

  const progressBar = document.querySelector<HTMLElement>("#progressBar");
  let ticking = false;
  const updateProgress = () => {
    if (!progressBar) return;
    const doc = document.documentElement;
    const maxScroll = doc.scrollHeight - innerHeight;
    progressBar.style.width = (maxScroll > 0 ? Math.min(100, (scrollY / maxScroll) * 100) : 0) + "%";
    ticking = false;
  };
  const onScroll = () => {
    if (!ticking) {
      requestAnimationFrame(updateProgress);
      ticking = true;
    }
  };
  addEventListener("scroll", onScroll, { passive: true });
  updateProgress();
  cleanups.push(() => removeEventListener("scroll", onScroll));

  const sections = ["numbers", "beginning", "word-section", "inside", "questions", "future-letters", "finale"]
    .map((id) => document.getElementById(id))
    .filter((node): node is HTMLElement => Boolean(node));
  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          $$(".nav a").forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
          });
        });
      },
      { rootMargin: "-25% 0px -65% 0px" },
    );
    sections.forEach((section) => navObserver.observe(section));
    cleanups.push(() => navObserver.disconnect());
  }

  const tabButtons = $$("#letterTabs [data-letter]") as HTMLButtonElement[];
  const status = document.querySelector("#lettersStatus");
  const versionsBox = document.querySelector("#letterVersions");
  const saveButton = document.querySelector<HTMLButtonElement>("#saveFutureLetters");
  const field = document.querySelector<HTMLTextAreaElement>("#letterBody");
  const tabIds = ["self", "each", "shared"];
  type LetterBook = { email: string; tabs: Record<string, LetterVersion[]> };
  const emptyBook = (): LetterBook => ({
    email: sessionGet("archive-email") || "",
    tabs: { self: [], each: [], shared: [] },
  });
  const readBook = (): LetterBook => {
    const book = emptyBook();
    try {
      const raw = JSON.parse(localStorage.getItem(STORE) || "null") as
        | (LetterBook & LetterDraft)
        | null;
      if (!raw) return book;
      if (raw.tabs) {
        tabIds.forEach((id) => {
          book.tabs[id] = Array.isArray(raw.tabs[id]) ? raw.tabs[id] : [];
        });
        book.email = raw.email || book.email;
        return book;
      }
      if (Array.isArray(raw.versions)) {
        const key = raw.to && tabIds.includes(raw.to) ? raw.to : "self";
        book.tabs[key] = raw.versions;
        book.email = raw.email || book.email;
      }
    } catch {
      /* ignore broken storage */
    }
    return book;
  };
  const writeBook = (book: LetterBook) => {
    try {
      localStorage.setItem(STORE, JSON.stringify(book));
    } catch {
      /* private mode */
    }
  };
  let book = readBook();
  let tab = "self";
  const paintLetter = () => {
    const locked = Date.now() >= DEADLINE;
    const versions = book.tabs[tab] || [];
    tabButtons.forEach((button) => button.classList.toggle("on", button.dataset.letter === tab));
    if (field) field.value = versions.at(-1)?.text || "";
    if (saveButton) {
      saveButton.textContent = versions.length ? "Сохранить изменения" : "Отправить";
      saveButton.disabled = locked;
    }
    if (status) status.textContent = locked ? "Срок вышел. Письмо уже нельзя менять." : "";
    if (!versionsBox) return;
    versionsBox.replaceChildren();
    versions.forEach((version, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "pill sk vb";
      button.textContent = `письмо ${index + 1}`;
      button.addEventListener("click", () => {
        if (field) field.value = version.text;
      });
      versionsBox.append(button);
    });
  };
  tabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      tab = button.dataset.letter || "self";
      paintLetter();
    });
  });
  saveButton?.addEventListener("click", () => {
    if (!field) return;
    if (Date.now() >= DEADLINE) {
      if (status) status.textContent = "Срок написания писем завершён.";
      saveButton.disabled = true;
      return;
    }
    const value = field.value.trim();
    if (!value) {
      if (status) status.textContent = "Напишите текст письма.";
      return;
    }
    const email = sessionGet("archive-email") || book.email;
    if (!email) {
      if (status) status.textContent = "Нет почты из входа.";
      return;
    }
    book.email = email;
    const versions = book.tabs[tab] || [];
    if (versions.at(-1)?.text === value) {
      if (status) status.textContent = "Текст тот же. Измените его, чтобы сохранить новую версию.";
      return;
    }
    versions.push({ text: value, saved: new Date().toISOString() });
    book.tabs[tab] = versions;
    writeBook(book);
    paintLetter();
    if (status) status.textContent = `${LETTER_KEYS[tab] || "Письмо"} уйдёт ${SEND_AT} на ${email}.`;
  });
  document.querySelector("#skipLetters")?.addEventListener("click", () => {
    const deck = document.querySelector<HTMLElement>("#archivePage");
    const finale = document.querySelector<HTMLElement>("#finale");
    if (!deck || !finale) return;
    deck.querySelectorAll(".screen").forEach((node) => node.classList.remove("is-active"));
    deck.scrollTo({ top: finale.offsetTop, behavior: reduceMotion ? "auto" : "smooth" });
    window.setTimeout(() => finale.classList.add("is-active"), reduceMotion ? 0 : 180);
    const marks = document.querySelectorAll("#dots i");
    const index = [...deck.querySelectorAll(":scope > .screen")].indexOf(finale);
    marks.forEach((dot, n) => dot.classList.toggle("on", n === index));
  });
  paintLetter();

  document.querySelector("#psych")?.addEventListener("click", (event) => {
    (event.currentTarget as HTMLElement).classList.toggle("plain");
  });

  document.querySelector("#openArchive")?.addEventListener("click", () => {
    const cover = document.querySelector<HTMLElement>("#cover");
    const page = document.querySelector<HTMLElement>("#archivePage");
    const site = document.querySelector("#site");
    if (!cover || !page || !site) return;
    cover.classList.add("cover-leaving");
    window.setTimeout(
      () => {
        cover.hidden = true;
        page.hidden = false;
        page.scrollTop = 0;
        page.querySelectorAll(".screen").forEach((node, index) => {
          node.classList.toggle("is-active", index === 0);
        });
        site.classList.add("archive-open");
      },
      reduceMotion ? 0 : 420,
    );
  });

  document.querySelector("#downloadRecap")?.addEventListener("click", () => {
    void drawPoster();
  });
  document.querySelector("#closePoster")?.addEventListener("click", () => {
    const overlay = document.querySelector<HTMLElement>("#posterOverlay");
    if (overlay) overlay.hidden = true;
  });

  const ffs = document.querySelector("#ffs");
  if (ffs && !ffs.childElementCount) {
    for (let i = 0; i < 90; i += 1) {
      const spark = document.createElement("i");
      spark.className = "ff";
      spark.style.left = `${Math.random() * 100}%`;
      spark.style.top = `${Math.random() * 100}%`;
      spark.style.setProperty("--s", `${3 + Math.random() * 5}s`);
      spark.style.setProperty("--x", `${Math.random() * 40 - 20}px`);
      spark.style.setProperty("--y", `${Math.random() * 40 - 20}px`);
      spark.style.animationDelay = `-${Math.random() * 6}s`;
      ffs.append(spark);
    }
  }

  initDeck();

  const timers: number[] = [];
  let finalePlayed = false;
  function playFinalWhenSeen() {
    const panel = document.querySelector("#finale");
    const paw = document.querySelector<HTMLButtonElement>("#paw");
    if (!panel) return;
    const armPaw = () => {
      if (paw) paw.disabled = false;
    };
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting) || finalePlayed) return;
        finalePlayed = true;
        startFinaleScene(armPaw);
        observer.disconnect();
      },
      { threshold: 0.45 },
    );
    observer.observe(panel);
    cleanups.push(() => observer.disconnect());
  }

  function startFinaleScene(armPaw: () => void) {
    const canvas = document.querySelector<HTMLCanvasElement>("#finaleCanvas");
    const line1 = document.querySelector("#finalMessage");
    const line2 = document.querySelector("#finalAfter");
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !line1 || !line2) {
      armPaw();
      return;
    }
    const W = 520;
    const H = 600;
    const TX = 60;
    const TY = 300;
    const TW = 384;
    const TH = 256;
    const boxes: Record<number, { b: number[]; w: number[] }> = {
      0: { b: [17, 121, 131, 223], w: [218, 131, 324, 229] },
      1: { b: [50, 125, 170, 229], w: [217, 132, 328, 234] },
      2: { b: [68, 121, 191, 239], w: [206, 131, 315, 237] },
    };
    const T_W0 = 900;
    const WALK = 3300;
    const T_SIT = T_W0 + WALK;
    const FR = 190;
    const T_FW = T_SIT + 13 * FR;
    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const flakes = Array.from({ length: 110 }, () => ({
      x: rand(0, W),
      y: rand(-H, 0),
      r: rand(0.8, 2.4),
      v: rand(18, 48),
      p: rand(0, 6.3),
      a: rand(0.5, 0.95),
    }));
    const spark = Array.from({ length: 140 }, () => ({
      x: rand(12, 508),
      y: rand(8, 470),
      p: rand(0, 6.3),
      s: rand(1.2, 4.4),
    }));
    type Spark = { x: number; y: number; vx: number; vy: number; l: number; L: number; c: string; tr: number[][] };
    let fireworks: Spark[] = [];
    const sheet = new Image();
    const tree = new Image();
    let k = 1;
    let t0 = 0;
    let ready = false;
    let started = false;
    let last = 0;
    let raf = 0;
    const fit = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      k = canvas.width / W;
    };
    const burst = () => {
      const x = rand(90, 430);
      const y = rand(70, 260);
      const color = ["#f3d98b", "#fff3d0", "#ff9eb5", "#9fd8ff", "#c7f0b0"][(Math.random() * 5) | 0];
      for (let i = 0; i < 72; i += 1) {
        const angle = (i / 72) * 6.283 + rand(-0.05, 0.05);
        const speed = rand(60, 200);
        fireworks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          l: 0,
          L: rand(1.3, 2.1),
          c: color,
          tr: [],
        });
      }
    };
    const begin = () => {
      t0 = performance.now();
      fireworks = [];
      flakes.forEach((flake) => {
        flake.y = rand(-H, 0);
      });
      if (reduceMotion) {
        t0 -= 100000;
        armPaw();
        return;
      }
      for (let i = 0; i < 9; i += 1) timers.push(window.setTimeout(burst, T_FW + i * 650));
      timers.push(window.setTimeout(armPaw, T_FW + 2200));
    };
    const part = (img: CanvasImageSource, sx: number, sy: number, sw: number, sh: number, dx: number, dy: number) => {
      ctx.drawImage(img, sx, sy, sw, sh, TX + dx, TY + dy, sw, sh);
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!ready || !started) return;
      const t = now - t0;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.imageSmoothingQuality = "high";
      ctx.clearRect(0, 0, W, H);
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#050d09");
      sky.addColorStop(1, "#0c1d15");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);
      const lamp = ctx.createRadialGradient(TX + 200, TY + 40, 6, TX + 200, TY + 90, 280);
      lamp.addColorStop(0, "rgba(255, 228, 168, .62)");
      lamp.addColorStop(0.45, "rgba(255, 206, 120, .16)");
      lamp.addColorStop(1, "rgba(255, 206, 120, 0)");
      ctx.fillStyle = lamp;
      ctx.fillRect(0, 0, W, H);
      const wash = ctx.createRadialGradient(W / 2, H * 0.42, 20, W / 2, H * 0.5, 340);
      wash.addColorStop(0, "rgba(255, 214, 140, .14)");
      wash.addColorStop(1, "rgba(255, 214, 140, 0)");
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = Math.min(1, t / 700);
      ctx.drawImage(tree, TX, TY);
      spark.forEach((dot) => {
        const alpha = 0.28 + 0.72 * Math.abs(Math.sin(t / 420 + dot.p));
        ctx.globalAlpha = Math.min(1, t / 700) * alpha;
        ctx.fillStyle = "#ffe7ad";
        ctx.shadowColor = "rgba(255, 220, 140, 1)";
        ctx.shadowBlur = 22;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.s, 0, 6.3);
        ctx.fill();
      });
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      if (t >= T_SIT) {
        const frame = 3 + Math.min(12, Math.floor((t - T_SIT) / FR));
        part(sheet, (frame % 4) * TW, (frame >> 2) * TH, TW, TH, 0, 0);
      } else if (t >= T_W0) {
        const e = (t - T_W0) / WALK;
        const distance = 290 * (1 - e * (2 - e) * 0.85 - 0.15 * e);
        const phase = (t - T_W0) / 170;
        const pose = [0, 1, 2, 1][Math.floor(phase) % 4] ?? 0;
        const bob = -Math.abs(Math.sin(phase * Math.PI)) * 2.5;
        const black = boxes[pose].b;
        const white = boxes[pose].w;
        part(
          sheet,
          (pose % 4) * TW + black[0],
          (pose >> 2) * TH + black[1],
          black[2] - black[0],
          black[3] - black[1],
          191 - distance - (black[2] - black[0]),
          239 - (black[3] - black[1]) + bob,
        );
        part(
          sheet,
          (pose % 4) * TW + white[0],
          (pose >> 2) * TH + white[1],
          white[2] - white[0],
          white[3] - white[1],
          206 + distance,
          237 - (white[3] - white[1]) + bob,
        );
      }
      fireworks = fireworks.filter((sparkle) => (sparkle.l += dt) < sparkle.L);
      ctx.globalCompositeOperation = "lighter";
      fireworks.forEach((sparkle) => {
        sparkle.tr.push([sparkle.x, sparkle.y]);
        if (sparkle.tr.length > 9) sparkle.tr.shift();
        sparkle.vy += 60 * dt;
        sparkle.vx *= 0.985;
        sparkle.vy *= 0.985;
        sparkle.x += sparkle.vx * dt;
        sparkle.y += sparkle.vy * dt;
        const alpha = 1 - sparkle.l / sparkle.L;
        ctx.strokeStyle = sparkle.c;
        ctx.lineWidth = 2;
        for (let i = 1; i < sparkle.tr.length; i += 1) {
          ctx.globalAlpha = (alpha * i) / sparkle.tr.length;
          ctx.beginPath();
          ctx.moveTo(sparkle.tr[i - 1][0], sparkle.tr[i - 1][1]);
          ctx.lineTo(sparkle.tr[i][0], sparkle.tr[i][1]);
          ctx.stroke();
        }
        ctx.globalAlpha = alpha;
        ctx.fillStyle = sparkle.c;
        ctx.beginPath();
        ctx.arc(sparkle.x, sparkle.y, 2.2, 0, 6.3);
        ctx.fill();
      });
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#fff";
      flakes.forEach((flake) => {
        flake.y += flake.v * dt;
        flake.x += Math.sin(now / 1200 + flake.p) * 10 * dt;
        if (flake.y > H + 4) {
          flake.y = -4;
          flake.x = rand(0, W);
        }
        ctx.globalAlpha = flake.a;
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.r, 0, 6.3);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    };
    const onResize = () => fit();
    addEventListener("resize", onResize);
    cleanups.push(() => {
      removeEventListener("resize", onResize);
      cancelAnimationFrame(raf);
    });
    sheet.src = "/year/finale-sheet.png";
    tree.src = "/year/finale-tree.png";
    void Promise.all([sheet.decode(), tree.decode()])
      .then(() => {
        fit();
        ready = true;
        started = true;
        begin();
        raf = requestAnimationFrame(loop);
      })
      .catch(() => armPaw());
  }

  function initDeck() {
    const deck = document.querySelector<HTMLElement>("#archivePage");
    if (!deck) return;
    let lock = false;
    const screens = () => Array.from(deck.querySelectorAll<HTMLElement>(":scope > .screen"));
    const dots = document.querySelector("#dots");
    const paintDots = (index: number) => {
      dots?.querySelectorAll("i").forEach((dot, n) => dot.classList.toggle("on", n === index));
    };
    if (dots && !dots.childElementCount) {
      screens().forEach((screen, index) => {
        const mark = document.createElement("i");
        mark.addEventListener("click", () => {
          if (deck.hidden) return;
          screens().forEach((node) => node.classList.remove("is-active"));
          deck.scrollTo({ top: screen.offsetTop, behavior: reduceMotion ? "auto" : "smooth" });
          window.setTimeout(() => screen.classList.add("is-active"), reduceMotion ? 0 : 180);
          paintDots(index);
        });
        dots.append(mark);
      });
      paintDots(0);
    }
    const go = (dir: number) => {
      const letters = document.querySelector<HTMLElement>("#letterPage");
      if (lock || deck.hidden || (letters && !letters.hidden)) return;
      const list = screens();
      let index = 0;
      list.forEach((screen, n) => {
        if (screen.offsetTop <= deck.scrollTop + 8) index = n;
      });
      const next = index + dir;
      if (next < 0 || next >= list.length) return;
      lock = true;
      list[index].classList.remove("is-active");
      const target = list[next];
      deck.scrollTo({ top: target.offsetTop, behavior: reduceMotion ? "auto" : "smooth" });
      window.setTimeout(() => target.classList.add("is-active"), reduceMotion ? 0 : 180);
      paintDots(next);
      window.setTimeout(() => {
        lock = false;
      }, reduceMotion ? 0 : 720);
    };
    const onWheel = (event: WheelEvent) => {
      if (deck.hidden) return;
      if (Math.abs(event.deltaY) < 10 && Math.abs(event.deltaX) < 10) return;
      event.preventDefault();
      const vertical = Math.abs(event.deltaY) >= Math.abs(event.deltaX);
      go(vertical ? (event.deltaY > 0 ? 1 : -1) : event.deltaX > 0 ? 1 : -1);
    };
    let touchY = 0;
    const onTouchStart = (event: TouchEvent) => {
      touchY = event.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (event: TouchEvent) => {
      if (!deck.hidden) event.preventDefault();
    };
    const onTouchEnd = (event: TouchEvent) => {
      const dy = touchY - (event.changedTouches[0]?.clientY ?? touchY);
      if (Math.abs(dy) < 36) return;
      go(dy > 0 ? 1 : -1);
    };
    const onKey = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (event.key === "ArrowDown" || event.key === "PageDown") {
        event.preventDefault();
        go(1);
      } else if (event.key === "ArrowUp" || event.key === "PageUp") {
        event.preventDefault();
        go(-1);
      }
    };
    deck.addEventListener("wheel", onWheel, { passive: false });
    deck.addEventListener("touchstart", onTouchStart, { passive: true });
    deck.addEventListener("touchmove", onTouchMove, { passive: false });
    deck.addEventListener("touchend", onTouchEnd);
    addEventListener("keydown", onKey);
    document.querySelectorAll<HTMLAnchorElement>(".nav a").forEach((link) => {
      const onClick = (event: Event) => {
        const id = link.getAttribute("href");
        const target = id ? deck.querySelector<HTMLElement>(id) : null;
        if (!target || deck.hidden) return;
        event.preventDefault();
        screens().forEach((screen) => screen.classList.remove("is-active"));
        deck.scrollTo({ top: target.offsetTop, behavior: reduceMotion ? "auto" : "smooth" });
        window.setTimeout(() => target.classList.add("is-active"), reduceMotion ? 0 : 180);
      };
      link.addEventListener("click", onClick);
      cleanups.push(() => link.removeEventListener("click", onClick));
    });
    cleanups.push(() => {
      deck.removeEventListener("wheel", onWheel);
      deck.removeEventListener("touchstart", onTouchStart);
      deck.removeEventListener("touchmove", onTouchMove);
      deck.removeEventListener("touchend", onTouchEnd);
      removeEventListener("keydown", onKey);
    });
  }

  const mail = document.querySelector<HTMLElement>("#mail");
  const closeMail = () => {
    if (!mail) return;
    mail.hidden = true;
    document.body.style.overflow = "";
  };
  document.querySelector("#paw")?.addEventListener("click", () => {
    if (!mail) return;
    mail.hidden = false;
    document.body.style.overflow = "hidden";
  });
  document.querySelector("#closeMail")?.addEventListener("click", closeMail);
  mail?.addEventListener("click", (event) => {
    if (event.target === mail) closeMail();
  });
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "Escape" && mail && !mail.hidden) closeMail();
  };
  addEventListener("keydown", onKey);
  cleanups.push(() => removeEventListener("keydown", onKey));

  document.querySelector("#logout")?.addEventListener("click", () => {
    sessionSet("archive-open", "0");
    const site = document.querySelector<HTMLElement>("#site");
    const login = document.querySelector<HTMLElement>("#login");
    if (site) {
      site.hidden = true;
      site.classList.remove("ready", "archive-open");
    }
    if (login) login.hidden = false;
    window.scrollTo({ top: 0 });
  });

  if (sessionGet("archive-open") === "1") {
    openSite(sessionGet("archive-email") || "");
  }

  return () => {
    dead = true;
    EventTarget.prototype.addEventListener = originalAdd;
    ac.abort();
    timers.forEach((id) => window.clearTimeout(id));
    cleanups.forEach((fn) => fn());
    revealObserver?.disconnect();
    countObserver?.disconnect();
  };
  } finally {
    EventTarget.prototype.addEventListener = originalAdd;
  }
}

async function drawPoster() {
  const canvas = document.querySelector<HTMLCanvasElement>("#recapCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const pen = ctx as CanvasRenderingContext2D & { letterSpacing: string };
  await document.fonts.ready.catch(() => undefined);
  const tree = new Image();
  tree.src = "/year/tree-gold.jpg";
  await tree.decode().catch(() => undefined);
  const W = canvas.width;
  const H = canvas.height;
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#07110f");
  bg.addColorStop(0.55, "#14251f");
  bg.addColorStop(1, "#080f0e");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W * 0.78, H * 0.22, 20, W * 0.78, H * 0.22, 850);
  glow.addColorStop(0, "rgba(218,190,132,.22)");
  glow.addColorStop(1, "rgba(218,190,132,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 130; i += 1) {
    const x = (i * 137) % W;
    const y = (i * 271) % H;
    ctx.fillStyle = i % 5 === 0 ? "rgba(240,207,139,.65)" : "rgba(222,233,223,.28)";
    ctx.beginPath();
    ctx.arc(x, y, (i % 4) + 1, 0, Math.PI * 2);
    ctx.fill();
  }
  const gold = ctx.createLinearGradient(0, 180, W, 480);
  gold.addColorStop(0, "#fff0c7");
  gold.addColorStop(0.45, "#d5ad69");
  gold.addColorStop(1, "#fff1c9");
  ctx.textAlign = "center";
  ctx.fillStyle = "#e7d4aa";
  ctx.font = "600 34px Manrope, sans-serif";
  pen.letterSpacing = "12px";
  ctx.fillText("YEAR RECAP", W / 2, 125);
  pen.letterSpacing = "0px";
  ctx.fillStyle = gold;
  ctx.font = "700 250px Georgia, serif";
  ctx.shadowColor = "rgba(226,190,118,.28)";
  ctx.shadowBlur = 45;
  ctx.fillText("2026", W / 2, 400);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#d8e1d8";
  ctx.font = "500 34px Manrope, sans-serif";
  ctx.fillText("ARCHIVE  •  2026–2027", W / 2, 470);
  ctx.strokeStyle = "rgba(229,201,146,.42)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(170, 530);
  ctx.lineTo(W - 170, 530);
  ctx.stroke();
  const stats: Array<[string, string]> = [
    ["33 370", "СООБЩЕНИЙ"],
    ["2 526", "АХЫХЫЗВЖСЖ"],
    ["1 353", "РАЗ — СЛОВО ГОДА"],
  ];
  stats.forEach((row, index) => {
    const y = 670 + index * 170;
    ctx.fillStyle = gold;
    ctx.font = "700 96px Georgia, serif";
    ctx.fillText(row[0], W / 2, y);
    ctx.fillStyle = "#c4d0c7";
    ctx.font = "500 28px Manrope, sans-serif";
    ctx.fillText(row[1], W / 2, y + 48);
  });
  ctx.fillStyle = "#e8d6b3";
  ctx.font = "600 64px Georgia, serif";
  ctx.fillText("БЛЯТЬ", W / 2, 1220);
  ctx.fillStyle = "#aebdb2";
  ctx.font = "24px Manrope, sans-serif";
  ctx.fillText("СЛОВО ГОДА", W / 2, 1266);
  ctx.fillStyle = "#e8d6b3";
  ctx.font = "500 26px Manrope, sans-serif";
  ctx.fillText("БЛИН   ·   ЛЮБЛЮ   ·   ЗАЯ / ЗАЙ", W / 2, 1348);
  ctx.fillText("Я ТЕБЯ ЛЮБЛЮ   ·   ВСЁ ПОД КОНТРОЛЕМ", W / 2, 1390);
  if (tree.complete && tree.naturalWidth) {
    const tw = 460;
    const th = tw * (tree.naturalHeight / tree.naturalWidth);
    ctx.drawImage(tree, W - tw - 70, H - th - 150, tw, th);
  }
  ctx.fillStyle = "#e6d2a9";
  ctx.font = "italic 28px Georgia, serif";
  ctx.fillText("любимому Аббасику от ариня нящко", W / 2, 1920);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const shot = document.querySelector<HTMLImageElement>("#posterShot");
  const overlay = document.querySelector<HTMLElement>("#posterOverlay");
  if (shot && overlay) {
    if (shot.dataset.url) URL.revokeObjectURL(shot.dataset.url);
    shot.src = url;
    shot.dataset.url = url;
    overlay.hidden = false;
    return;
  }
  const link = document.createElement("a");
  link.href = url;
  link.download = "our-year-recap-2026.png";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
