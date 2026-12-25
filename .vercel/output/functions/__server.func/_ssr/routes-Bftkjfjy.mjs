import { r as __toESM } from "../_runtime.mjs";
import { Wt as require_react, y as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-Bftkjfjy.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var RANKS = [
	[
		"БЛИН",
		794,
		"раза"
	],
	[
		"ЛЮБЛЮ",
		740,
		"раз"
	],
	[
		"ЗАЯ / ЗАЙ",
		436,
		"раз"
	],
	[
		"Я ТЕБЯ ЛЮБЛЮ",
		70,
		"раз"
	],
	[
		"ВСЁ ПОД КОНТРОЛЕМ",
		30,
		"раз"
	]
];
var LETTER_KEYS = {
	self: "Письмо себе",
	each: "Письмо друг другу",
	shared: "Общее письмо"
};
var STORE = "year-recap-letters-preview-v2";
var DEADLINE = Date.parse("2027-01-07T00:00:00+03:00");
var SEND_AT = "1 января 2028, 00:00, Москва";
var $$ = (sel) => [...document.querySelectorAll(sel)];
var fmt = (n) => Number(n).toLocaleString("ru-RU");
function sessionGet(key) {
	try {
		return sessionStorage.getItem(key);
	} catch {
		return null;
	}
}
function sessionSet(key, value) {
	try {
		sessionStorage.setItem(key, value);
	} catch {}
}
function bootYearArchive() {
	const ac = new AbortController();
	const { signal } = ac;
	const originalAdd = EventTarget.prototype.addEventListener;
	EventTarget.prototype.addEventListener = function(type, listener, options) {
		if (signal.aborted) return;
		if (options && typeof options === "object") return originalAdd.call(this, type, listener, {
			...options,
			signal
		});
		return originalAdd.call(this, type, listener, { signal });
	};
	try {
		const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
		let frame = 0;
		let dead = false;
		const cleanups = [];
		const canvas = document.querySelector("#snow");
		if (canvas && !reduceMotion) {
			const ctx = canvas.getContext("2d");
			if (ctx) {
				let w = 0;
				let h = 0;
				let flakes = [];
				const resize = () => {
					const d = Math.min(devicePixelRatio || 1, 2);
					w = canvas.width = Math.floor(innerWidth * d);
					h = canvas.height = Math.floor(innerHeight * d);
					canvas.style.width = innerWidth + "px";
					canvas.style.height = innerHeight + "px";
					flakes = Array.from({ length: Math.min(105, Math.round(innerWidth / 13)) }, () => ({
						x: Math.random() * w,
						y: Math.random() * h,
						r: (.45 + Math.random() * 1.45) * d,
						v: (.12 + Math.random() * .42) * d,
						p: Math.random() * 6.28,
						g: Math.random() > .82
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
							f.x += Math.sin(f.p += .008) * .22;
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
		const bulb = document.querySelector("#bulb");
		const hint = document.querySelector("#hint");
		bulb?.addEventListener("click", () => {
			const active = bulb.classList.toggle("active");
			bulb.setAttribute("aria-pressed", String(active));
			hint?.classList.toggle("visible", active);
		});
		const loginForm = document.querySelector("#loginForm");
		const openSite = (email) => {
			const site = document.querySelector("#site");
			const login = document.querySelector("#login");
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
			const emailInput = document.querySelector("#user");
			const passInput = document.querySelector("#pass");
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
		const revealObserver = !reduceMotion && "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
			for (const entry of entries) if (entry.isIntersecting) {
				entry.target.classList.add("visible");
				revealObserver?.unobserve(entry.target);
			}
		}, {
			threshold: .13,
			rootMargin: "0px 0px -35px 0px"
		}) : null;
		const counted = /* @__PURE__ */ new WeakSet();
		const animateCount = (el) => {
			if (counted.has(el)) return;
			counted.add(el);
			const total = Number(el.dataset.to || 0);
			if (reduceMotion) {
				el.textContent = fmt(total);
				return;
			}
			const start = performance.now();
			const duration = 1450;
			const tick = (now) => {
				if (dead) return;
				const p = Math.min(1, (now - start) / duration);
				const eased = 1 - Math.pow(1 - p, 3);
				el.textContent = fmt(Math.round(total * eased));
				if (p < 1) requestAnimationFrame(tick);
			};
			requestAnimationFrame(tick);
		};
		const countObserver = !reduceMotion && "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
			entries.forEach((entry) => {
				if (entry.isIntersecting) {
					animateCount(entry.target);
					countObserver?.unobserve(entry.target);
				}
			});
		}, { threshold: .35 }) : null;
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
				const paw = document.querySelector("#paw");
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
				fill.style.setProperty("--w", `${Math.max(8, value / max * 100)}%`);
				track.append(fill);
				button.append(top, track);
				button.addEventListener("click", () => button.classList.toggle("on"));
				rank.append(button);
			});
		}
		const progressBar = document.querySelector("#progressBar");
		let ticking = false;
		const updateProgress = () => {
			if (!progressBar) return;
			const maxScroll = document.documentElement.scrollHeight - innerHeight;
			progressBar.style.width = (maxScroll > 0 ? Math.min(100, scrollY / maxScroll * 100) : 0) + "%";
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
		const sections = [
			"numbers",
			"beginning",
			"word-section",
			"inside",
			"questions",
			"future-letters",
			"finale"
		].map((id) => document.getElementById(id)).filter((node) => Boolean(node));
		if ("IntersectionObserver" in window) {
			const navObserver = new IntersectionObserver((entries) => {
				entries.forEach((entry) => {
					if (!entry.isIntersecting) return;
					$$(".nav a").forEach((link) => {
						link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
					});
				});
			}, { rootMargin: "-25% 0px -65% 0px" });
			sections.forEach((section) => navObserver.observe(section));
			cleanups.push(() => navObserver.disconnect());
		}
		const tabButtons = $$("#letterTabs [data-letter]");
		const status = document.querySelector("#lettersStatus");
		const versionsBox = document.querySelector("#letterVersions");
		const saveButton = document.querySelector("#saveFutureLetters");
		const field = document.querySelector("#letterBody");
		const tabIds = [
			"self",
			"each",
			"shared"
		];
		const emptyBook = () => ({
			email: sessionGet("archive-email") || "",
			tabs: {
				self: [],
				each: [],
				shared: []
			}
		});
		const readBook = () => {
			const book = emptyBook();
			try {
				const raw = JSON.parse(localStorage.getItem(STORE) || "null");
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
			} catch {}
			return book;
		};
		const writeBook = (book) => {
			try {
				localStorage.setItem(STORE, JSON.stringify(book));
			} catch {}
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
			versions.push({
				text: value,
				saved: (/* @__PURE__ */ new Date()).toISOString()
			});
			book.tabs[tab] = versions;
			writeBook(book);
			paintLetter();
			if (status) status.textContent = `${LETTER_KEYS[tab] || "Письмо"} уйдёт ${SEND_AT} на ${email}.`;
		});
		document.querySelector("#skipLetters")?.addEventListener("click", () => {
			const deck = document.querySelector("#archivePage");
			const finale = document.querySelector("#finale");
			if (!deck || !finale) return;
			deck.querySelectorAll(".screen").forEach((node) => node.classList.remove("is-active"));
			deck.scrollTo({
				top: finale.offsetTop,
				behavior: reduceMotion ? "auto" : "smooth"
			});
			window.setTimeout(() => finale.classList.add("is-active"), reduceMotion ? 0 : 180);
			const marks = document.querySelectorAll("#dots i");
			const index = [...deck.querySelectorAll(":scope > .screen")].indexOf(finale);
			marks.forEach((dot, n) => dot.classList.toggle("on", n === index));
		});
		paintLetter();
		document.querySelector("#psych")?.addEventListener("click", (event) => {
			event.currentTarget.classList.toggle("plain");
		});
		document.querySelector("#openArchive")?.addEventListener("click", () => {
			const cover = document.querySelector("#cover");
			const page = document.querySelector("#archivePage");
			const site = document.querySelector("#site");
			if (!cover || !page || !site) return;
			cover.classList.add("cover-leaving");
			window.setTimeout(() => {
				cover.hidden = true;
				page.hidden = false;
				page.scrollTop = 0;
				page.querySelectorAll(".screen").forEach((node, index) => {
					node.classList.toggle("is-active", index === 0);
				});
				site.classList.add("archive-open");
			}, reduceMotion ? 0 : 420);
		});
		document.querySelector("#downloadRecap")?.addEventListener("click", () => {
			drawPoster();
		});
		document.querySelector("#closePoster")?.addEventListener("click", () => {
			const overlay = document.querySelector("#posterOverlay");
			if (overlay) overlay.hidden = true;
		});
		const ffs = document.querySelector("#ffs");
		if (ffs && !ffs.childElementCount) for (let i = 0; i < 90; i += 1) {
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
		initDeck();
		const timers = [];
		let finalePlayed = false;
		function playFinalWhenSeen() {
			const panel = document.querySelector("#finale");
			const paw = document.querySelector("#paw");
			if (!panel) return;
			const armPaw = () => {
				if (paw) paw.disabled = false;
			};
			const observer = new IntersectionObserver((entries) => {
				if (!entries.some((entry) => entry.isIntersecting) || finalePlayed) return;
				finalePlayed = true;
				startFinaleScene(armPaw);
				observer.disconnect();
			}, { threshold: .45 });
			observer.observe(panel);
			cleanups.push(() => observer.disconnect());
		}
		function startFinaleScene(armPaw) {
			const canvas = document.querySelector("#finaleCanvas");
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
			const boxes = {
				0: {
					b: [
						17,
						121,
						131,
						223
					],
					w: [
						218,
						131,
						324,
						229
					]
				},
				1: {
					b: [
						50,
						125,
						170,
						229
					],
					w: [
						217,
						132,
						328,
						234
					]
				},
				2: {
					b: [
						68,
						121,
						191,
						239
					],
					w: [
						206,
						131,
						315,
						237
					]
				}
			};
			const T_W0 = 900;
			const WALK = 3300;
			const T_SIT = 4200;
			const FR = 190;
			const T_FW = 6670;
			const rand = (a, b) => a + Math.random() * (b - a);
			const flakes = Array.from({ length: 110 }, () => ({
				x: rand(0, W),
				y: rand(-600, 0),
				r: rand(.8, 2.4),
				v: rand(18, 48),
				p: rand(0, 6.3),
				a: rand(.5, .95)
			}));
			const spark = Array.from({ length: 140 }, () => ({
				x: rand(12, 508),
				y: rand(8, 470),
				p: rand(0, 6.3),
				s: rand(1.2, 4.4)
			}));
			let fireworks = [];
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
				const color = [
					"#f3d98b",
					"#fff3d0",
					"#ff9eb5",
					"#9fd8ff",
					"#c7f0b0"
				][Math.random() * 5 | 0];
				for (let i = 0; i < 72; i += 1) {
					const angle = i / 72 * 6.283 + rand(-.05, .05);
					const speed = rand(60, 200);
					fireworks.push({
						x,
						y,
						vx: Math.cos(angle) * speed,
						vy: Math.sin(angle) * speed,
						l: 0,
						L: rand(1.3, 2.1),
						c: color,
						tr: []
					});
				}
			};
			const begin = () => {
				t0 = performance.now();
				fireworks = [];
				flakes.forEach((flake) => {
					flake.y = rand(-600, 0);
				});
				if (reduceMotion) {
					t0 -= 1e5;
					armPaw();
					return;
				}
				for (let i = 0; i < 9; i += 1) timers.push(window.setTimeout(burst, T_FW + i * 650));
				timers.push(window.setTimeout(armPaw, 8870));
			};
			const part = (img, sx, sy, sw, sh, dx, dy) => {
				ctx.drawImage(img, sx, sy, sw, sh, TX + dx, TY + dy, sw, sh);
			};
			const loop = (now) => {
				raf = requestAnimationFrame(loop);
				if (!ready || !started) return;
				const t = now - t0;
				const dt = Math.min(.05, (now - last) / 1e3 || .016);
				last = now;
				ctx.setTransform(k, 0, 0, k, 0, 0);
				ctx.imageSmoothingQuality = "high";
				ctx.clearRect(0, 0, W, H);
				const sky = ctx.createLinearGradient(0, 0, 0, H);
				sky.addColorStop(0, "#050d09");
				sky.addColorStop(1, "#0c1d15");
				ctx.fillStyle = sky;
				ctx.fillRect(0, 0, W, H);
				const lamp = ctx.createRadialGradient(260, 340, 6, 260, 390, 280);
				lamp.addColorStop(0, "rgba(255, 228, 168, .62)");
				lamp.addColorStop(.45, "rgba(255, 206, 120, .16)");
				lamp.addColorStop(1, "rgba(255, 206, 120, 0)");
				ctx.fillStyle = lamp;
				ctx.fillRect(0, 0, W, H);
				const wash = ctx.createRadialGradient(W / 2, H * .42, 20, W / 2, H * .5, 340);
				wash.addColorStop(0, "rgba(255, 214, 140, .14)");
				wash.addColorStop(1, "rgba(255, 214, 140, 0)");
				ctx.fillStyle = wash;
				ctx.fillRect(0, 0, W, H);
				ctx.globalAlpha = Math.min(1, t / 700);
				ctx.drawImage(tree, TX, TY);
				spark.forEach((dot) => {
					const alpha = .28 + .72 * Math.abs(Math.sin(t / 420 + dot.p));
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
					part(sheet, frame % 4 * TW, (frame >> 2) * TH, TW, TH, 0, 0);
				} else if (t >= T_W0) {
					const e = (t - T_W0) / WALK;
					const distance = 290 * (1 - e * (2 - e) * .85 - .15 * e);
					const phase = (t - T_W0) / 170;
					const pose = [
						0,
						1,
						2,
						1
					][Math.floor(phase) % 4] ?? 0;
					const bob = -Math.abs(Math.sin(phase * Math.PI)) * 2.5;
					const black = boxes[pose].b;
					const white = boxes[pose].w;
					part(sheet, pose % 4 * TW + black[0], (pose >> 2) * TH + black[1], black[2] - black[0], black[3] - black[1], 191 - distance - (black[2] - black[0]), 239 - (black[3] - black[1]) + bob);
					part(sheet, pose % 4 * TW + white[0], (pose >> 2) * TH + white[1], white[2] - white[0], white[3] - white[1], 206 + distance, 237 - (white[3] - white[1]) + bob);
				}
				fireworks = fireworks.filter((sparkle) => (sparkle.l += dt) < sparkle.L);
				ctx.globalCompositeOperation = "lighter";
				fireworks.forEach((sparkle) => {
					sparkle.tr.push([sparkle.x, sparkle.y]);
					if (sparkle.tr.length > 9) sparkle.tr.shift();
					sparkle.vy += 60 * dt;
					sparkle.vx *= .985;
					sparkle.vy *= .985;
					sparkle.x += sparkle.vx * dt;
					sparkle.y += sparkle.vy * dt;
					const alpha = 1 - sparkle.l / sparkle.L;
					ctx.strokeStyle = sparkle.c;
					ctx.lineWidth = 2;
					for (let i = 1; i < sparkle.tr.length; i += 1) {
						ctx.globalAlpha = alpha * i / sparkle.tr.length;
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
					if (flake.y > 604) {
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
			Promise.all([sheet.decode(), tree.decode()]).then(() => {
				fit();
				ready = true;
				started = true;
				begin();
				raf = requestAnimationFrame(loop);
			}).catch(() => armPaw());
		}
		function initDeck() {
			const deck = document.querySelector("#archivePage");
			if (!deck) return;
			let lock = false;
			const screens = () => Array.from(deck.querySelectorAll(":scope > .screen"));
			const dots = document.querySelector("#dots");
			const paintDots = (index) => {
				dots?.querySelectorAll("i").forEach((dot, n) => dot.classList.toggle("on", n === index));
			};
			if (dots && !dots.childElementCount) {
				screens().forEach((screen, index) => {
					const mark = document.createElement("i");
					mark.addEventListener("click", () => {
						if (deck.hidden) return;
						screens().forEach((node) => node.classList.remove("is-active"));
						deck.scrollTo({
							top: screen.offsetTop,
							behavior: reduceMotion ? "auto" : "smooth"
						});
						window.setTimeout(() => screen.classList.add("is-active"), reduceMotion ? 0 : 180);
						paintDots(index);
					});
					dots.append(mark);
				});
				paintDots(0);
			}
			const go = (dir) => {
				const letters = document.querySelector("#letterPage");
				if (lock || deck.hidden || letters && !letters.hidden) return;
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
				deck.scrollTo({
					top: target.offsetTop,
					behavior: reduceMotion ? "auto" : "smooth"
				});
				window.setTimeout(() => target.classList.add("is-active"), reduceMotion ? 0 : 180);
				paintDots(next);
				window.setTimeout(() => {
					lock = false;
				}, reduceMotion ? 0 : 720);
			};
			const onWheel = (event) => {
				if (deck.hidden) return;
				if (Math.abs(event.deltaY) < 10 && Math.abs(event.deltaX) < 10) return;
				event.preventDefault();
				const vertical = Math.abs(event.deltaY) >= Math.abs(event.deltaX);
				go(vertical ? event.deltaY > 0 ? 1 : -1 : event.deltaX > 0 ? 1 : -1);
			};
			let touchY = 0;
			const onTouchStart = (event) => {
				touchY = event.touches[0]?.clientY ?? 0;
			};
			const onTouchMove = (event) => {
				if (!deck.hidden) event.preventDefault();
			};
			const onTouchEnd = (event) => {
				const dy = touchY - (event.changedTouches[0]?.clientY ?? touchY);
				if (Math.abs(dy) < 36) return;
				go(dy > 0 ? 1 : -1);
			};
			const onKey = (event) => {
				const tag = event.target?.tagName;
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
			document.querySelectorAll(".nav a").forEach((link) => {
				const onClick = (event) => {
					const id = link.getAttribute("href");
					const target = id ? deck.querySelector(id) : null;
					if (!target || deck.hidden) return;
					event.preventDefault();
					screens().forEach((screen) => screen.classList.remove("is-active"));
					deck.scrollTo({
						top: target.offsetTop,
						behavior: reduceMotion ? "auto" : "smooth"
					});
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
		const mail = document.querySelector("#mail");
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
		const onKey = (event) => {
			if (event.key === "Escape" && mail && !mail.hidden) closeMail();
		};
		addEventListener("keydown", onKey);
		cleanups.push(() => removeEventListener("keydown", onKey));
		document.querySelector("#logout")?.addEventListener("click", () => {
			sessionSet("archive-open", "0");
			const site = document.querySelector("#site");
			const login = document.querySelector("#login");
			if (site) {
				site.hidden = true;
				site.classList.remove("ready", "archive-open");
			}
			if (login) login.hidden = false;
			window.scrollTo({ top: 0 });
		});
		if (sessionGet("archive-open") === "1") openSite(sessionGet("archive-email") || "");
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
	const canvas = document.querySelector("#recapCanvas");
	if (!canvas) return;
	const ctx = canvas.getContext("2d");
	if (!ctx) return;
	const pen = ctx;
	await document.fonts.ready.catch(() => void 0);
	const tree = new Image();
	tree.src = "/year/tree-gold.jpg";
	await tree.decode().catch(() => void 0);
	const W = canvas.width;
	const H = canvas.height;
	const bg = ctx.createLinearGradient(0, 0, W, H);
	bg.addColorStop(0, "#07110f");
	bg.addColorStop(.55, "#14251f");
	bg.addColorStop(1, "#080f0e");
	ctx.fillStyle = bg;
	ctx.fillRect(0, 0, W, H);
	const glow = ctx.createRadialGradient(W * .78, H * .22, 20, W * .78, H * .22, 850);
	glow.addColorStop(0, "rgba(218,190,132,.22)");
	glow.addColorStop(1, "rgba(218,190,132,0)");
	ctx.fillStyle = glow;
	ctx.fillRect(0, 0, W, H);
	for (let i = 0; i < 130; i += 1) {
		const x = i * 137 % W;
		const y = i * 271 % H;
		ctx.fillStyle = i % 5 === 0 ? "rgba(240,207,139,.65)" : "rgba(222,233,223,.28)";
		ctx.beginPath();
		ctx.arc(x, y, i % 4 + 1, 0, Math.PI * 2);
		ctx.fill();
	}
	const gold = ctx.createLinearGradient(0, 180, W, 480);
	gold.addColorStop(0, "#fff0c7");
	gold.addColorStop(.45, "#d5ad69");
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
	[
		["33 370", "СООБЩЕНИЙ"],
		["2 526", "АХЫХЫЗВЖСЖ"],
		["1 353", "РАЗ — СЛОВО ГОДА"]
	].forEach((row, index) => {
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
	const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
	if (!blob) return;
	const url = URL.createObjectURL(blob);
	const shot = document.querySelector("#posterShot");
	const overlay = document.querySelector("#posterOverlay");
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
function YearArchive() {
	(0, import_react.useEffect)(() => {
		try {
			return bootYearArchive();
		} catch (error) {
			console.error(error);
			const err = document.querySelector("#err");
			if (err) err.textContent = error instanceof Error ? error.stack || error.message : String(error);
			return;
		}
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
			id: "snow",
			"aria-hidden": "true"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "holiday-sparkles",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: {
					left: "8%",
					top: "19%",
					["--t"]: "3.8s",
					["--d"]: "-1s"
				} }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: {
					left: "22%",
					top: "62%",
					["--t"]: "4.7s",
					["--d"]: "-2s"
				} }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: {
					left: "48%",
					top: "12%",
					["--t"]: "3.2s",
					["--d"]: "-.5s"
				} }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: {
					left: "76%",
					top: "28%",
					["--t"]: "5s",
					["--d"]: "-3s"
				} }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: {
					left: "91%",
					top: "70%",
					["--t"]: "4.1s",
					["--d"]: "-1.7s"
				} }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: {
					left: "65%",
					top: "84%",
					["--t"]: "3.5s",
					["--d"]: "-2.3s"
				} })
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			id: "login",
			"aria-label": "Вход в архив",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "login-card",
				id: "loginForm",
				autoComplete: "off",
				noValidate: true,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "YEAR RECAP" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "login-chats",
						children: "archive chats"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "sr-only",
						htmlFor: "user",
						children: "Электронная почта"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field login-email",
						id: "user",
						name: "email",
						type: "email",
						placeholder: "Ваш email",
						autoComplete: "email",
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "login-row",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "sr-only",
								htmlFor: "pass",
								children: "Пароль"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "field",
								id: "pass",
								name: "pass",
								type: "password",
								placeholder: "Пароль",
								autoComplete: "current-password",
								required: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								id: "bulb",
								type: "button",
								"aria-label": "Показать подсказку",
								"aria-pressed": "false",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									className: "off",
									src: "/year/bulb-off.webp",
									alt: ""
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									className: "on",
									src: "/year/bulb-on.webp",
									alt: ""
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						id: "hint",
						"aria-live": "polite",
						children: "привет,ты мне нравишься. мяу"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						id: "err",
						role: "alert"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "login-submit",
						type: "submit",
						children: "LOG IN"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "login-year",
						children: "• 2026–2027"
					})
				]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			id: "site",
			hidden: true,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "maket-blobs",
					"aria-hidden": "true",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "blob b1" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "blob b2" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "blob b3" })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					id: "ffs",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "progress",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { id: "progressBar" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
					className: "topbar",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "topbar-inner",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							className: "brand",
							href: "#top",
							"aria-label": "К началу",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								className: "brand-star",
								src: "/year/star-chrome.webp",
								alt: ""
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "brand-copy",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "YEAR RECAP" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "ARCHIVE · 2026–2027" })]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
							className: "nav",
							"aria-label": "Навигация по истории",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "nav-out",
								id: "logout",
								type: "button",
								children: "Выйти"
							})
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					id: "dots",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
					id: "top",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "wrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "cover-page",
							id: "cover",
							"aria-labelledby": "heroTitle",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "cover-copy",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
										id: "heroTitle",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "gold-word",
												children: "ИТОГИ"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "white-word",
												children: "ГОДА"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "cover-edition",
										children: "2026 — 2027 | Ноябрь•Декабрь"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "cover-nick",
										children: "ананасынаркоманы"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										className: "primary-link",
										id: "openArchive",
										type: "button",
										children: ["ОТКРЫТЬ ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "arrow",
											children: "↗"
										})]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "cover-art",
								"aria-label": "2026",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										className: "ornament flake",
										src: "/year/flake-a.webp",
										alt: ""
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										className: "ornament star",
										src: "/year/star-gold.webp",
										alt: ""
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										className: "year-art year-photo",
										src: "/year/year-2026.webp",
										alt: "2026"
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							id: "archivePage",
							className: "deck maket",
							hidden: true,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
									id: "recapCanvas",
									width: 1600,
									height: 2e3,
									hidden: true
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "screen is-active tone",
									id: "numbers",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "ghost",
											"aria-hidden": "true",
											children: "26"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "rv",
											children: "За такой короткий промежуток времени вы написали друг другу целых"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "big gold count rv",
											"data-to": "33370",
											children: "0"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "rv",
											children: "сообщений"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "screen tone",
									id: "laughs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "rv",
											children: "из них содержали"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "rv",
											children: "АХЫХЫ ЗВЖСЖ"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "big gold count rv",
											"data-to": "2526",
											children: "0"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "glass joke rv",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "зая, рот сильна бобо?(" })
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "screen tone",
									id: "beginning",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "rv",
											children: "С чего всё началось?"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "rv",
											children: "Вашими первыми сообщениями были :"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "line rv" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "date-gold rv",
											children: "22.06.26"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "chat",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "glass bub me rv",
												children: ["привеет роднойй", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "15:04" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "glass bub you rv",
												children: ["привета", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "15:04" })]
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "screen tone",
									id: "word-section",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "ghost",
											"aria-hidden": "true",
											children: "Б"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "rv",
											children: "Слово года"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "rv",
											children: "Этим словом можно описать ваш год"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "big gold word-hero rv",
											children: "БЛЯТЬ"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "rv",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "big gold count",
												"data-to": "1353",
												children: "0"
											}), " использований"]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "screen tone",
									id: "inside",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "rv",
											children: "Самые популярные фразы"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "rv lead",
											children: "Нажми на слово — и увидишь, сколько раз оно появлялось в переписке."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											id: "rank",
											className: "rank-rows"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "screen tone",
									id: "questions",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
											className: "rv",
											children: ["Самые интересные ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
												className: "gold",
												children: "вопросы года."
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "rv lead",
											children: "Вопросы, за которыми, наверное, скрывалось куда больше смысла, чем просто рофл. Ну или вы просто долбоёбы, хз."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "q-list",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "glass q rv",
													children: "мы че встр?"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "glass q rv",
													children: "почему нельзя ебать детей."
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "glass q rv",
													children: "давай инцест брат?"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "glass q rv",
													children: "рот до сих пор болит?"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "glass q rv",
													children: "что тебе больше нравится, ебать или быть выебанным?"
												})
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "screen tone",
									id: "achievement",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "rv kicker",
											children: "МОМЕНТ ГОДА"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "rv",
											children: "Главное достижение года"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											className: "moment rv",
											src: "/year/IMG_8970.jpeg",
											alt: "Картинка момента года"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "rv hit",
											children: "МОГНУЛИ ВСЕХ ПИДОРОВ"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "rv",
											children: "Люди пешки, скибидидопдоп, пельмешке."
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "screen tone",
									id: "facts",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "ghost",
											"aria-hidden": "true",
											children: "?"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
											className: "rv",
											children: [
												"Ни одной сплетни",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
												"не прошло мимо вас"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "line rv" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "rv fact-line",
											children: "вы общались тупа на языке фактов"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "screen tone",
									id: "dox",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
											className: "rv dox-lines",
											children: [
												"А помните группу",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
												"под названием",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "gold",
													children: "«ДОКС СВАТ»"
												}),
												"?"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "rv lead",
											children: "Вы активничали в ней целых 3 дня, но так и не добились появления новой пары — Хуш и Алёна. Теперь им, пожалуй, потребуется только психолог."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											className: "glass pill gb rv",
											id: "psych",
											type: "button",
											children: "скинуться на психолога"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "screen tone",
									id: "family",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											className: "heart-hands rv",
											src: "/year/heart-hands.webp",
											alt: ""
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "rv",
											children: "Вы не одни"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "rv",
											children: "Удочерив Полину, вы обрели семью и создали собственный семейный чат."
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "screen tone",
									id: "future-letters",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											className: "env-mini rv",
											src: "/year/envelope-maket.png",
											alt: ""
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "rv",
											children: "Прикинь, ты можешь написать письма в будущее… ахует"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "glass form rv",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "tabs",
													id: "letterTabs",
													role: "tablist",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															className: "tab pill on",
															type: "button",
															"data-letter": "self",
															children: "Письмо себе"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															className: "tab pill",
															type: "button",
															"data-letter": "each",
															children: "Письмо друг другу"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															className: "tab pill",
															type: "button",
															"data-letter": "shared",
															children: "Общее письмо"
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
													id: "letterBody",
													placeholder: "мяу мяу мяу"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "vers",
													id: "letterVersions"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "acts",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														className: "glass pill gb",
														id: "saveFutureLetters",
														type: "button",
														children: "Отправить"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														className: "glass pill sk",
														id: "skipLetters",
														type: "button",
														children: "Пропустить"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "letters-status",
													id: "lettersStatus",
													"aria-live": "polite"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "rv deadline",
											children: "Писать, править и отправлять можно до 00:00 7 января 2027 года. Письма придут к вам в 00:00 1 января 2028 года на вашу эл. почту, указанную в логине"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "screen tone",
									id: "finale",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											id: "sky",
											"aria-hidden": "true"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "gold kicker wdp",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "0" },
													children: "И"
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "1" },
													children: "САМОЕ"
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "2" },
													children: "ГЛАВНОЕ"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
											className: "wdp",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "3" },
													children: "Этот"
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "4" },
													children: "Новый"
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "5" },
													children: "год"
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "6" },
													children: "мы"
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "7" },
													children: "встретили"
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "8" },
													children: "вместе."
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
											id: "finaleCanvas",
											className: "finale-canvas rv",
											"aria-label": "Котята идут к ёлке"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "gold fin-line wdp",
											id: "finalMessage",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "9" },
													children: "ЕЩЁ"
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "10" },
													children: "ОДИН"
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "11" },
													children: "ГОД,"
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "12" },
													children: "КОТОРЫЙ"
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "13" },
													children: "МЫ"
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "14" },
													children: "СДЕЛАЕМ"
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "15" },
													children: "ОСОБЕННЫМ"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "fin-line wdp",
											id: "finalAfter",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "16" },
													children: "И"
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "17" },
													children: "пусть"
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "18" },
													children: "впереди"
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "19" },
													children: "будет"
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "20" },
													children: "ещё"
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "21" },
													children: "больше"
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "22" },
													children: "поводов"
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "23" },
													children: "быть"
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "wd",
													style: { ["--i"]: "24" },
													children: "счастливыми."
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											className: "paw-button",
											id: "paw",
											type: "button",
											disabled: true,
											"aria-label": "Открыть письмо",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: "/year/paw.webp",
												alt: ""
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "gold archive-mark",
											children: "ARCHIVE•2026–2027"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											className: "glass pill gb",
											id: "downloadRecap",
											type: "button",
											children: "Скачать картинку с итогами"
										})
									]
								})
							]
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
					className: "footer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "wrap footer-inner",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "• 2026–2027" })
					})
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			id: "posterOverlay",
			hidden: true,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					id: "posterShot",
					alt: "Картинка с итогами"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Зажми картинку, чтобы сохранить в фото" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "glass pill sk",
					id: "closePoster",
					type: "button",
					children: "Закрыть"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			id: "mail",
			hidden: true,
			role: "dialog",
			"aria-modal": "true",
			"aria-label": "Письмо пока пустое",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "letter-close",
				id: "closeMail",
				type: "button",
				"aria-label": "Закрыть письмо",
				children: "×"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "letter-window",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "letter-small",
						children: "Лапкой"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						id: "letterTitle",
						children: "Письмо"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "letter-text",
						id: "letterText"
					})
				]
			})]
		})
	] });
}
var SplitComponent = YearArchive;
export { SplitComponent as component };
