// 앱이 하는 일을 보여주는 장면들. 책장과 같은 용수철로 움직이고, 라이브러리를 쓰지 않는다.
// 움직임을 줄이도록 설정한 분께는 끝난 모습만 보인다. HTML이 이미 끝난 모습이다.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  // 용수철의 움직임을 이징 하나로 옮긴다
  const spring = (k, c, n = 60, time = 1) => { let x = 0, v = 0; const out = [0]; for (let i = 1; i <= n; i++) { for (let j = 0; j < 10; j++) { v += (k * (1 - x) - c * v) * (time / n / 10); x += v * (time / n / 10); } out.push(+x.toFixed(4)); } out[n] = 1; return `linear(${out.join(",")})`; };
  const BOUNCE = spring(170, 15), SOFT = spring(120, 19);
  const run = (e, frames, o) => e.animate(frames, { duration: 900, easing: BOUNCE, fill: "both", ...o });
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const $ = (s, at = document) => at.querySelector(s);
  const inView = (e, f, part = 0.45) => { const o = new IntersectionObserver((all) => { if (all.some((x) => x.isIntersecting)) { o.disconnect(); f(); } }, { threshold: part }); o.observe(e); };

  async function type(e, text, speed = 45, alive = () => true) {
    e.classList.add("on");
    for (let n = 0; n <= text.length && alive(); n++) { e.textContent = text.slice(0, n); await wait(speed); }
    if (alive()) { e.textContent = text; await wait(300); e.classList.remove("on"); }
  }

  /* 첫 장면: 흩어진 원고가 제 책으로 날아가 꽂힌다 */
  async function papers() {
    const shelf = window.shelf, box = $("#case"), r0 = box.getBoundingClientRect();
    if (!shelf || scrollY > innerHeight / 2 || r0.top > innerHeight * 1.6) return;
    const list = [["창 12장", "창", -9], ["시 42편", "시", 7], ["눅 15장", "눅", -4], ["롬 3장", "롬", 11], ["요 4장", "요", -13]];
    const head = $("h1").getBoundingClientRect();
    // 글자를 가리지 않는 자리에만 놓는다. 기울 때 왼쪽으로 도는 만큼과 종이 너비까지 들어갈 자리가 없으면 책장 위에 놓는다
    const text = Math.max(...[...document.querySelectorAll("h1, .lead")].map((e) => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect().right; })) + 120;
    const wide = innerWidth >= 960 && text + 220 < document.documentElement.clientWidth;
    const spots = wide
      ? [[0.7, 0.02], [0.84, -0.06], [0.76, 0.62], [0.9, 0.5], [0.66, 0.95]].map(([x, y]) => [r0.left + r0.width * x, head.top + head.height * y])
      : [[0, 14], [0.2, 44], [0.4, 10], [0.58, 52], [0.74, 18]].map(([x, y]) => [r0.left + r0.width * x, r0.top + y]);
    list.forEach(([, short]) => shelf.empty(short));
    const sheets = list.map(([name, short, turn], i) => {
      const e = Object.assign(document.createElement("div"), { className: "paper", textContent: name }); e.setAttribute("aria-hidden", "true");
      const [x, y] = [wide ? Math.max(spots[i][0], text) : spots[i][0], spots[i][1] + scrollY];
      document.body.append(e);
      const w = e.offsetWidth, left = Math.min(x, document.documentElement.clientWidth - w - 8);
      e.style.left = `${left}px`; e.style.top = `${y}px`;
      run(e, [{ transform: wide ? `translateY(-3rem) rotate(${turn * 2.5}deg)` : `translateY(2rem) rotate(${turn}deg)`, opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: `rotate(${turn}deg)`, opacity: 1 }], { delay: i * 70, duration: 800 });
      return { e, short, turn };
    });
    await wait(1300);
    await Promise.all(sheets.map(async ({ e, short, turn }, i) => {
      await wait(i * 240);
      const to = shelf.spot(short), a = { x: parseFloat(e.style.left), y: parseFloat(e.style.top) - scrollY }, w = e.offsetWidth, h = e.offsetHeight;
      const dx = to.left - a.x, dy = to.top - a.y, small = `scale(${to.width / w}, ${to.height / h})`;
      // 제목 위를 지나지 않게, 넓은 화면에서는 책장 높이까지 내려온 뒤 옆으로 난다
      const down = Math.max(0, r0.top - a.y - 8);
      const fly = e.animate([
        { transform: `rotate(${turn}deg)`, easing: "cubic-bezier(.3,0,.5,1)" },
        wide
          ? { transform: `translate(0, ${down}px) rotate(${Math.abs(turn) / 2}deg) scale(.7)`, offset: 0.45, easing: "cubic-bezier(.4,0,.8,.7)" }
          : { transform: `translate(${dx * 0.55}px, -28px) rotate(${Math.abs(turn) / 2}deg) scale(.8)`, offset: 0.45, easing: "cubic-bezier(.5,0,.9,.6)" },
        { transform: `translate(${dx}px, ${dy}px) ${small}`, opacity: 1, offset: 0.96 },
        { transform: `translate(${dx}px, ${dy}px) ${small}`, opacity: 0 },
      ], { duration: 720, fill: "forwards" });
      await fly.finished.catch(() => {});
      e.remove(); shelf.land(short);
    }));
  }

  /* 고른 글이 출처와 함께 설교로 옮겨진다 */
  const scene = (id, prepare, play) => {
    const box = document.getElementById(id); let turn = 0;
    const go = async () => { const me = ++turn; box.getAnimations({ subtree: true }).forEach((a) => a.cancel()); box.querySelectorAll(".flying,.stray").forEach((e) => e.remove()); prepare(box); await play(box, () => turn === me); };
    prepare(box); inView(box, go);
    $(".again", box).addEventListener("click", go);
  };
  const LINE = $("#quote .typed").textContent, REF = $("#gather .typed").textContent;
  const quotePrepare = (b) => {
    // 자리를 미리 비워 두어 아래의 글이 밀리지 않게 한다
    const p = $(".pane", b); p.style.minHeight = ""; $(".typed", b).textContent = LINE; $(".typed", b).classList.remove("on"); $(".quote", b).style.height = "";
    p.style.minHeight = `${p.offsetHeight}px`;
    $(".quote", b).style.height = "0"; $(".typed", b).textContent = ""; $(".lit", b).style.backgroundSize = "0 100%";
  };
  const quotePlay = async (b, alive) => {
    const lit = $(".lit", b), quote = $(".quote", b), inner = quote.firstElementChild;
    await wait(500); if (!alive()) return;
    lit.animate([{ backgroundSize: "0 100%" }, { backgroundSize: "100% 100%" }], { duration: 700, easing: "ease-in-out" }); lit.style.backgroundSize = "100% 100%";
    await wait(900); if (!alive()) return;
    const base = b.getBoundingClientRect(), from = lit.getBoundingClientRect(), to = quote.getBoundingClientRect();
    const card = Object.assign(document.createElement("p"), { className: "flying", textContent: lit.textContent }); card.setAttribute("aria-hidden", "true");
    card.style.width = `${Math.min(to.width, 380)}px`; card.style.left = `${from.left - base.left}px`; card.style.top = `${from.top - base.top}px`; b.append(card);
    const dx = to.left - from.left, dy = to.top - from.top;
    run(card, [{ transform: "scale(.96)" }, { transform: "translateY(-14px) rotate(1.5deg)" }], { duration: 500 });
    await wait(420); if (!alive()) return;
    const high = inner.offsetHeight;
    quote.animate([{ height: "0px" }, { height: `${high}px` }], { duration: 900, easing: BOUNCE, delay: 260, fill: "backwards" }); quote.style.height = `${high}px`;
    inner.animate([{ opacity: 0 }, { opacity: 0, offset: 0.75 }, { opacity: 1 }], { duration: 800 });
    await card.animate([{ transform: "translateY(-14px) rotate(1.5deg)" }, { transform: `translate(${dx * 0.5}px, ${Math.min(dy, 0) * 0.5 - 46}px) rotate(-3deg)`, offset: 0.5 }, { transform: `translate(${dx}px, ${dy}px)`, opacity: 1, offset: 0.9 }, { transform: `translate(${dx}px, ${dy}px)`, opacity: 0 }], { duration: 760, easing: "cubic-bezier(.45,0,.25,1)", fill: "forwards" }).finished.catch(() => {});
    card.remove(); if (!alive()) return;
    quote.style.height = ""; await wait(450);
    await type($(".typed", b), LINE, 55, alive);
  };

  /* [[ 로 지난 설교를 고르면 그 설교에 오늘의 문장이 와서 붙는다 */
  const TIE = $("#tie .typed").textContent;
  const tiePrepare = (b) => {
    b.querySelectorAll(".pane").forEach((p) => { p.style.minHeight = ""; });
    const t = $(".typed", b); t.textContent = TIE; t.classList.remove("on"); t.classList.add("tied"); $(".quote", b).style.height = ""; $(".rest", b).style.opacity = "";
    b.querySelectorAll(".pane").forEach((p) => { p.style.minHeight = `${p.offsetHeight}px`; });
    t.textContent = ""; t.classList.remove("tied"); $(".rest", b).style.opacity = "0"; $(".quote", b).style.height = "0";
  };
  const tiePlay = async (b, alive) => {
    const t = $(".typed", b), rest = $(".rest", b), quote = $(".quote", b), inner = quote.firstElementChild;
    await wait(500); await type(t, "[[달려오", 130, alive); if (!alive()) return;
    t.textContent = TIE; t.classList.add("tied"); run(t, [{ backgroundColor: "rgb(168 174 254/.6)" }, { backgroundColor: "rgb(168 174 254/0)" }], { duration: 900, easing: "ease-out", fill: "none" });
    await wait(450); if (!alive()) return;
    rest.style.opacity = ""; run(rest, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: "ease-out", fill: "none" });
    await wait(650); if (!alive()) return;
    const base = b.getBoundingClientRect(), from = t.getBoundingClientRect(), to = quote.getBoundingClientRect();
    const card = Object.assign(document.createElement("p"), { className: "flying", textContent: TIE }); card.setAttribute("aria-hidden", "true");
    card.style.left = `${from.left - base.left}px`; card.style.top = `${from.top - base.top}px`; b.append(card);
    const dx = to.left - from.left, dy = to.top - from.top, high = inner.offsetHeight;
    quote.animate([{ height: "0px" }, { height: `${high}px` }], { duration: 600, easing: "cubic-bezier(.2,.8,.2,1)", delay: 420, fill: "backwards" }); quote.style.height = `${high}px`;
    inner.animate([{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1 }], { duration: 1000 });
    await card.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 40}px) rotate(3deg)`, offset: 0.5 }, { transform: `translate(${dx}px, ${dy}px)`, opacity: 1, offset: 0.88 }, { transform: `translate(${dx}px, ${dy}px)`, opacity: 0 }], { duration: 820, easing: "cubic-bezier(.45,0,.25,1)", fill: "forwards" }).finished.catch(() => {});
    card.remove(); if (alive()) quote.style.height = "";
  };

  /* 본문을 적으면 흩어져 있던 것 가운데 맞는 것만 모인다 */
  const STRAY = ["시편 42편 노트", "로마서 3장 설교", "창세기 주석", "사도행전 2장 설교"];
  const gatherPrepare = (b) => {
    $(".typed", b).textContent = ""; $(".seek", b).style.width = `${$(".seek", b).offsetWidth}px`;
    const w = b.clientWidth;
    [...$(".finds", b).children].forEach((e, i) => { e.style.transform = `translate(${[-0.12, 0.3, 0.12, -0.2][i] * w}px, ${[26, -18, 34, 10][i]}px) rotate(${[-7, 6, -4, 8][i]}deg) scale(.86)`; e.style.opacity = ".35"; });
  };
  const gatherPlay = async (b, alive) => {
    const list = $(".finds", b), real = [...list.children], w = list.clientWidth, h = list.clientHeight;
    const stray = STRAY.map((t, i) => {
      const e = document.createElement("li"); e.className = "stray"; e.setAttribute("aria-hidden", "true"); e.append(Object.assign(document.createElement("strong"), { textContent: t }));
      e.style.left = `${[4, 46, 30, 8][i]}%`; e.style.top = `${[8, 30, 56, 78][i]}%`; e.style.transform = `rotate(${[5, -8, 6, -5][i]}deg) scale(.86)`; list.append(e);
      e.animate([{ opacity: 0 }, { opacity: 0.5 }], { duration: 400, fill: "forwards" }); return e;
    });
    await wait(500); await type($(".typed", b), REF, 110, alive); if (!alive()) return;
    stray.forEach((e, i) => { e.animate([{ opacity: 0.5 }, { opacity: 0, transform: `translate(${(i % 2 ? 1 : -1) * w * 0.5}px, ${h * 0.35}px) rotate(${i % 2 ? 25 : -25}deg) scale(.8)` }], { duration: 650, easing: "cubic-bezier(.5,0,.9,.5)", fill: "forwards", delay: i * 40 }).finished.then(() => e.remove(), () => {}); });
    real.forEach((e, i) => { run(e, [{ transform: e.style.transform, opacity: 0.35 }, { transform: "none", opacity: 1 }], { delay: 180 + i * 110, duration: 1000, fill: "backwards" }); e.style.transform = ""; e.style.opacity = ""; });
  };

  /* 한 주를 비우면 뒤의 날짜가 밀린다 */
  const box = $("#turns"), off = $(".off", box), skip = $(".skip", box), rows = [...box.querySelectorAll(".turns li")];
  const DATES = [["1월 17일", "1월 24일"], ["1월 24일", "1월 31일"]];
  const list = $(".turns", box); off.hidden = false; list.style.minHeight = `${list.offsetHeight}px`; off.hidden = true;
  skip.addEventListener("click", () => {
    const on = skip.getAttribute("aria-pressed") !== "true", was = new Map(rows.map((r) => [r, r.hidden ? null : r.getBoundingClientRect().top]));
    skip.setAttribute("aria-pressed", String(on)); skip.textContent = on ? "원래대로 돌리기" : "1월 17일을 비우면?";
    off.hidden = !on; rows.slice(3).forEach((r, i) => { $("time", r).textContent = DATES[i][on ? 1 : 0]; });
    if (calm.matches) return;
    rows.forEach((r, i) => {
      if (r.hidden) return;
      if (was.get(r) === null) { run(r, [{ transform: "scaleX(.7)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 700, delay: 260 }); return; }
      const d = was.get(r) - r.getBoundingClientRect().top;
      if (d) { run(r, [{ transform: `translateY(${d}px)` }, { transform: "none" }], { delay: (on ? rows.length - 1 - i : i - 3) * 90, fill: "backwards", easing: SOFT }); run($("time", r), [{ opacity: 0, transform: "translateY(-.6rem)" }, { opacity: 1, transform: "none" }], { delay: 200 + (i - 3) * 90, easing: SOFT, duration: 700 }); }
    });
  });

  if (calm.matches || !Element.prototype.animate || !CSS.supports("transition-timing-function", "linear(0, 1)")) { document.querySelectorAll(".again").forEach((e) => { e.hidden = true; e.style.display = "none"; }); return; }
  scene("quote", quotePrepare, quotePlay);
  scene("tie", tiePrepare, tiePlay);
  scene("gather", gatherPrepare, gatherPlay);
  // 글꼴이 자리를 잡은 뒤에 시작해야 원고가 제 책을 찾는다. 무슨 일이 있어도 책의 색은 돌려놓는다
  (document.fonts?.ready ?? Promise.resolve()).then(() => wait(500)).then(papers).catch(() => {}).finally(() => { document.querySelectorAll(".paper").forEach((e) => e.remove()); for (const b of ["창", "시", "눅", "롬", "요"]) window.shelf?.fill(b); });
})();
