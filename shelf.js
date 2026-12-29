// 책장: 용수철처럼 움직이고, 고른 책은 뽑혀 나와 펼쳐진다. 라이브러리를 쓰지 않는다.
(() => {
  const BOOKS = "창 창세기|출 출애굽기|레 레위기|민 민수기|신 신명기/수 여호수아|삿 사사기|룻 룻기|삼상 사무엘상|삼하 사무엘하|왕상 열왕기상|왕하 열왕기하|대상 역대상|대하 역대하|스 에스라|느 느헤미야|에 에스더/욥 욥기|시 시편|잠 잠언|전 전도서|아 아가/사 이사야|렘 예레미야|애 예레미야애가|겔 에스겔|단 다니엘/호 호세아|욜 요엘|암 아모스|옵 오바댜|욘 요나|미 미가|나 나훔|합 하박국|습 스바냐|학 학개|슥 스가랴|말 말라기/마 마태복음|막 마가복음|눅 누가복음|요 요한복음|행 사도행전/롬 로마서|고전 고린도전서|고후 고린도후서|갈 갈라디아서|엡 에베소서|빌 빌립보서|골 골로새서|살전 데살로니가전서|살후 데살로니가후서|딤전 디모데전서|딤후 디모데후서|딛 디도서|몬 빌레몬서/히 히브리서|약 야고보서|벧전 베드로전서|벧후 베드로후서|요일 요한일서|요이 요한이서|요삼 요한삼서|유 유다서|계 요한계시록"
    .split("/").flatMap((g, group) => g.split("|").map((b) => { const [short, name] = b.split(" "); return { short, name, group }; }));
  // 모두 지어낸 예시다
  const SERMONS = {
    창: [["떠나라 하신 곳", "창세기 12:1-9", "2024. 01. 07."], ["샘 곁의 하갈", "창세기 16:7-14", "2024. 02. 18."]],
    시: [["목마른 저녁의 기도", "시편 42편", "2025. 06. 15."], ["밤에 부른 노래", "시편 77:1-12", "2025. 07. 06."]],
    사: [["광야에 내는 길", "이사야 43:14-21", "2025. 01. 05."]],
    눅: [["잃은 양을 찾아서", "누가복음 15:1-7", "2023. 05. 28."], ["탕자의 귀향", "누가복음 15:11-24", "2023. 06. 11."], ["아버지의 마음", "누가복음 15:25-32", "2023. 06. 18."]],
    요: [["우물가에 앉으신 분", "요한복음 4:1-26", "2024. 09. 22."]],
    롬: [["값없이 받은 사람", "로마서 3:21-26", "2024. 10. 27."]],
    빌: [["갇힌 곳에서 온 기쁨", "빌립보서 1:12-21", "2025. 11. 16."]],
  };
  const STOPS = [[234, 72, 225], [250, 138, 249], [168, 174, 254], [100, 150, 253], [21, 128, 253], [21, 79, 223]];
  const tint = (t) => { const x = t * (STOPS.length - 1), i = Math.min(STOPS.length - 2, Math.floor(x)); return STOPS[i].map((c, k) => Math.round(c + (STOPS[i + 1][k] - c) * (x - i))); };
  const box = document.getElementById("case"), calm = matchMedia("(prefers-reduced-motion: reduce)"), narrow = matchMedia("(max-width: 47.99rem)");

  // 용수철 하나. k는 당기는 힘, c는 잦아드는 힘
  const spring = (x = 0, k = 210, c = 13) => ({ x, v: 0, to: x, k, c });
  const step = (s, dt) => { s.v += (s.k * (s.to - s.x) - s.c * s.v) * dt; s.x += s.v * dt; return Math.abs(s.v) > 0.02 || Math.abs(s.to - s.x) > 0.002; };

  BOOKS.forEach((b, i) => {
    const e = document.createElement("button"), c = tint(i / 65), had = SERMONS[b.short]?.length ?? 0;
    e.type = "button"; e.className = "book" + (had ? " on" : ""); e.tabIndex = -1;
    e.setAttribute("aria-label", `${b.name}, ${had ? `예시 설교 ${had}편` : "비어 있음"}`);
    e.append(...[...b.short].map((ch) => Object.assign(document.createElement("span"), { textContent: ch })));
    e.style.height = `${74 + ((i * 37) % 23)}%`;
    // 비치는 색을 흰 바탕에 미리 섞어, 책이 겹쳐도 글자가 비치지 않게 한다
    const a = had ? 0.62 : 0.13; b.fill = `rgb(${c.map((v) => Math.round(255 + (v - 255) * a)).join(" ")})`; b.pale = `rgb(${c.map((v) => Math.round(255 + (v - 255) * 0.13)).join(" ")})`; e.style.background = b.fill;
    Object.assign(b, { i, e, up: spring(calm.matches ? 0 : -1), lift: spring(0, 230, 11), lean: spring(0, 190, 10), wait: i * 0.012 });
    e.addEventListener("click", () => open(b));
  });
  BOOKS[0].e.tabIndex = 0;

  function lay() {
    const rows = narrow.matches ? [[], [], [], [], [], []] : [[], [], []];
    BOOKS.forEach((b) => rows[narrow.matches ? Math.floor(b.i / 11) : b.group < 3 ? 0 : b.group < 5 ? 1 : 2].push(b));
    box.replaceChildren(...rows.map((r) => {
      const row = Object.assign(document.createElement("div"), { className: "row" });
      r.forEach((b, i) => { if (i && r[i - 1].group !== b.group) row.append(Object.assign(document.createElement("i"), { className: "gap" })); row.append(b.e); });
      return row;
    }));
  }
  lay(); narrow.addEventListener("change", lay);

  let last = 0, running = false, clock = 0;
  const paint = (b) => { b.e.style.transform = `translateY(${(-b.lift.x).toFixed(2)}px) rotate(${b.lean.x.toFixed(2)}deg) scaleY(${Math.max(0, 1 + b.up.x).toFixed(4)})`; };
  function tick(now) {
    const dt = Math.min(0.032, (now - last) / 1000); last = now; clock += dt;
    let busy = false;
    for (const b of BOOKS) {
      if (b.up.to !== 0 && clock > b.wait) b.up.to = 0;
      let on = b.up.to !== 0;
      for (let n = 0; n < 2; n++) for (const s of [b.up, b.lift, b.lean]) on = step(s, dt / 2) || on;
      if (on || b.moving) paint(b);
      b.moving = on; busy = busy || on;
    }
    if (tome.active) busy = tome.tick(dt) || busy;
    if (busy) requestAnimationFrame(tick); else running = false;
  }
  function wake() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); } }

  // 첫 장면(motion.js)이 원고를 꽂을 때 쓴다: 꽂히기 전에는 옅고, 꽂히면 제 색을 찾으며 튄다
  const find = (short) => BOOKS.find((b) => b.short === short);
  window.shelf = {
    calm: () => calm.matches,
    empty: (short) => { find(short).e.style.background = find(short).pale; },
    spot: (short) => find(short).e.getBoundingClientRect(),
    land: (short) => { const b = find(short); b.e.style.background = b.fill; b.lift.v = -170; for (const o of BOOKS) { const d = o.i - b.i; if (d && Math.abs(d) < 4 && o.e.parentNode === b.e.parentNode) o.lean.v += Math.sign(d) * 70 / Math.abs(d); } wake(); },
    fill: (short) => { find(short).e.style.background = find(short).fill; },
  };

  // 손이나 마우스가 가까운 책일수록 높이 솟고, 옆 책은 바깥으로 기운다
  let near = null;
  function wave(x, y) {
    near = null; let best = 1e9;
    const spots = BOOKS.map((b) => { const r = b.e.parentNode.getBoundingClientRect(); return { b, r, x: b.e.offsetLeft + b.e.offsetWidth / 2 + r.left - b.e.parentNode.offsetLeft }; });
    for (const { b, r, x: bx } of spots) {
      const inRow = y > r.top - 12 && y < r.bottom + 6, d = bx - x, reach = narrow.matches ? 34 : 62;
      const f = inRow ? Math.exp(-(d * d) / (2 * reach * reach)) : 0;
      b.lift.to = f * (narrow.matches ? 12 : 24); b.lean.to = f * Math.max(-1, Math.min(1, d / reach)) * 5;
      if (inRow && Math.abs(d) < best) { best = Math.abs(d); near = b; }
    }
    wake();
  }
  const rest = () => { for (const b of BOOKS) { b.lift.to = 0; b.lean.to = 0; } near = null; wake(); };
  if (!calm.matches) {
    box.addEventListener("pointermove", (e) => { if (!tome.active) wave(e.clientX, e.clientY); });
    box.addEventListener("pointerdown", (e) => { if (!tome.active) wave(e.clientX, e.clientY); });
    for (const n of ["pointerleave", "pointercancel"]) box.addEventListener(n, () => { if (!tome.active) rest(); });
  }
  // 휴대폰에서는 책이 가늘어, 책 사이를 눌러도 가장 가까운 책을 연다
  box.addEventListener("click", (e) => { if (!e.target.closest(".book") && near) open(near); });
  box.addEventListener("keydown", (e) => {
    const at = BOOKS.findIndex((b) => b.e === document.activeElement), to = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: 65 }[e.key];
    if (at < 0 || to === undefined) return;
    e.preventDefault(); focusBook(BOOKS[(to + 66) % 66]);
  });
  function focusBook(b) { BOOKS.forEach((x) => { x.e.tabIndex = x === b ? 0 : -1; }); b.e.focus({ preventScroll: true }); }
  box.addEventListener("focusin", (e) => { const b = BOOKS.find((x) => x.e === e.target); if (b && b.e.matches(":focus-visible") && !calm.matches) { rest(); b.lift.to = 18; } });
  box.addEventListener("focusout", () => { if (!tome.active) rest(); });

  // 펼친 책
  const dialog = document.getElementById("tome"), leaf = dialog.querySelector(".leaf"), cover = dialog.querySelector(".cover");
  const tome = { active: false, tick: () => false };
  function open(b) {
    if (tome.active) return;
    if (!calm.matches) rest();
    const list = SERMONS[b.short] ?? [];
    dialog.style.setProperty("--fill", b.fill);
    dialog.querySelector(".front").textContent = b.name;
    dialog.querySelector(".tome-name").textContent = b.name;
    dialog.querySelector(".tome-count").textContent = list.length ? `예시 설교 ${list.length}편` : "아직 비어 있습니다";
    const ul = dialog.querySelector(".tome-list");
    ul.replaceChildren(...list.map(([title, ref, day]) => { const li = document.createElement("li"); li.append(Object.assign(document.createElement("strong"), { textContent: title }), Object.assign(document.createElement("span"), { textContent: ref }), Object.assign(document.createElement("span"), { textContent: day })); return li; }));
    dialog.querySelector(".tome-empty").hidden = list.length > 0;
    const from = b.e.getBoundingClientRect();
    dialog.showModal(); document.documentElement.classList.add("reading"); tome.active = true;
    const at = leaf.getBoundingClientRect(), small = narrow.matches;
    const go = spring(0, 105, 13), turn = spring(0, 62, 8.5); go.to = 1; let closing = false;
    const draw = () => {
      const p = go.x, t = turn.x > 1 ? 2 - turn.x : Math.max(0, turn.x), q = Math.min(1, Math.max(0, turn.x));
      const mix = (a, z) => a + (z - a) * p;
      const x = mix(from.left + from.width / 2 - (at.left + at.width / 2), small ? 0 : q * at.width / 2), y = mix(from.top + from.height / 2 - (at.top + at.height / 2), small ? q * at.height / 2 : 0);
      leaf.style.transform = `translate(${x}px, ${y}px) rotate(${(1 - p) * p * -14}deg) scale(${Math.max(0.01, mix(from.width / at.width, 1))}, ${Math.max(0.01, mix(from.height / at.height, 1))})`;
      cover.style.transform = small ? `rotateX(${t * 180}deg)` : `rotateY(${t * -180}deg)`;
      dialog.style.setProperty("--veil", Math.min(1, Math.max(0, p)).toFixed(3));
    };
    const end = () => {
      tome.active = false; tome.tick = () => false; leaf.style.transform = cover.style.transform = ""; b.e.style.visibility = "";
      document.documentElement.classList.remove("reading"); dialog.close(); focusBook(b);
      if (!calm.matches) { for (const o of BOOKS) { const d = o.i - b.i; o.lean.to = 0; o.lift.to = 0; if (d && Math.abs(d) < 5) o.lean.v = Math.sign(d) * 90 / Math.abs(d); } b.lift.v = -120; wake(); }
    };
    tome.close = () => {
      if (closing) return; closing = true;
      if (calm.matches) return end();
      turn.to = 0; turn.k = 150; turn.c = 23; wake();
    };
    if (calm.matches) { go.x = turn.x = 1; draw(); }
    else {
      b.e.style.visibility = "hidden";
      // 빠진 자리로 옆 책이 기댄다
      for (const o of BOOKS) { const d = o.i - b.i; if (o.e.parentNode === b.e.parentNode && d && Math.abs(d) < 3) o.lean.to = -Math.sign(d) * (Math.abs(d) === 1 ? 5 : 2); }
      tome.tick = (dt) => {
        if (!closing && go.x > 0.72) turn.to = 1;
        if (closing && turn.x < 0.12) { go.to = 0; go.k = 170; go.c = 25; }
        let on = false; for (let n = 0; n < 2; n++) { on = step(go, dt / 2) || on; on = step(turn, dt / 2) || on; }
        draw();
        if (closing && go.to === 0 && go.x < 0.015) { end(); return true; }
        return on || closing;
      };
      draw(); wake();
    }
    dialog.querySelector(".tome-close").focus({ preventScroll: true });
  }
  dialog.addEventListener("cancel", (e) => { e.preventDefault(); tome.close?.(); });
  dialog.addEventListener("click", (e) => { if (!e.target.closest(".leaf") || e.target.closest(".tome-close")) tome.close?.(); });
  addEventListener("resize", () => { if (tome.active && !calm.matches) tome.close(); });

  // 책장이 보일 때 처음 한 번 꽂힌다
  if (!calm.matches) { BOOKS.forEach(paint); new IntersectionObserver((x, o) => { if (x.some((y) => y.isIntersecting)) { o.disconnect(); wake(); } }).observe(box); }
})();
