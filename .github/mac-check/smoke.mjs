// 만든 앱을 실제로 켜서 큰 흐름을 본다. 글은 모두 지어낸 예시다: node smoke.mjs <실행 파일> <그림 폴더>
import { _electron as el } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const [, , exe, shots = "shots"] = process.argv, data = fs.mkdtempSync(path.join(os.tmpdir(), "pulpit-")), port = "3207", B = `http://localhost:${port}`;
fs.mkdirSync(shots, { recursive: true });
// 맥에서 AI를 찾는지 보려고 이름만 같은 빈 프로그램을 둔다
const bin = path.join(data, "bin"); fs.mkdirSync(bin); fs.writeFileSync(path.join(bin, "agy"), "#!/bin/sh\nexit 1\n", { mode: 0o755 });
let bad = 0;
const ok = (n, v, x = "") => { console.log(v ? "ok" : "실패", n, x); if (!v) bad++; };
const open = async () => { const app = await el.launch({ executablePath: exe, env: { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}`, PULPIT_PORT: port, PULPIT_DATA: data }, timeout: 90_000 }); const p = await app.firstWindow(); p.setDefaultTimeout(20_000); await p.waitForURL(`${B}/**`, { timeout: 60_000 }); return { app, p }; };
const shut = async (a) => { await a.evaluate(({ app }) => app.quit()).catch(() => {}); await a.close().catch(() => {}); await new Promise((r) => setTimeout(r, 1500)); };
try {
  let { app, p } = await open();
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  ok("창 이름", (await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getTitle())) === "강단 서재");
  ok("그림이 보임", await p.evaluate(() => [...document.images].every((i) => i.naturalWidth > 0)));
  await p.getByRole("button", { name: /예시 원고/ }).click();
  await p.getByRole("link", { name: /탕자의 귀향/ }).first().waitFor(); ok("예시 원고", true);
  await p.screenshot({ path: `${shots}/library.png` });
  await p.goto(`${B}/import?paste=1&as=자료`);
  await p.locator(".paste textarea").fill("지어낸 풀이입니다."); await p.locator(".paste").getByLabel("본문").fill("눅 15:11-24"); await p.locator(".paste").getByLabel("책 이름").fill("지어낸 책");
  await p.getByRole("button", { name: "서재에 넣기" }).click(); await p.getByText(/넣었습니다/).first().waitFor(); ok("붙여넣기", true);
  await p.goto(B); await p.getByRole("link", { name: /탕자의 귀향/ }).first().click(); await p.getByRole("button", { name: "고치기" }).first().click();
  await p.getByLabel("주소나 찾을 말").fill("https://example.com/"); await p.getByLabel("주소나 찾을 말").press("Enter");
  let web = ""; for (let i = 0; i < 40 && !/example/.test(web); i++) { await p.waitForTimeout(500); web = await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].contentView.children.map((v) => v.webContents?.getTitle() ?? "").join(" ").toLowerCase()); }
  ok("브라우저 칸", /example/.test(web), web);
  await p.screenshot({ path: `${shots}/bench.png` });
  if (process.platform === "darwin") {
    ok("편집 메뉴", await app.evaluate(({ Menu }) => { const m = Menu.getApplicationMenu(); return !!m && m.items.some((x) => x.submenu?.items.some((y) => y.role === "paste")); }));
    await p.getByRole("button", { name: "CLI" }).first().click(); ok("AI를 찾음", await p.evaluate(() => fetch("/api/ai", { headers: { "x-pulpit": "1" } }).then((r) => r.json()).then((x) => x.found.includes("agy"))));
    const dir = path.join(data, "서재"), go = p.getByRole("button", { name: "터미널 열기" });
    fs.mkdirSync(dir); fs.writeFileSync(path.join(dir, "AGENTS.md"), "<!-- 강단 서재가 만든 파일 -->");
    await go.waitFor(); await p.getByLabel("서재 폴더의 주소").fill(dir); await go.click();
    ok("터미널이 열림", await p.getByText(/새 명령 창을 열었습니다/).waitFor().then(() => true, () => false));
    await p.screenshot({ path: `${shots}/cli.png` });
  }
  // 저장할 자리를 묻는 창을 대신해 자리를 정해 준다
  const doc = path.join(data, "a.docx");
  await app.evaluate(({ session }, to) => { session.defaultSession.once("will-download", (_e, item) => item.setSavePath(to)); }, doc);
  await p.getByRole("button", { name: "내보내기", exact: true }).click(); await p.getByRole("button", { name: /워드/ }).click();
  for (let i = 0; i < 40 && !(fs.existsSync(doc) && fs.statSync(doc).size > 2000); i++) await p.waitForTimeout(250);
  ok("워드로 내보내기", fs.existsSync(doc) && fs.readFileSync(doc).subarray(0, 2).toString() === "PK");
  ok("AI 길이 열림", (await p.evaluate(() => fetch("/api/ai", { headers: { "x-pulpit": "1" } }).then((r) => r.status))) === 200);
  // 설교 지도와 한 주 플래너
  await p.goto(`${B}/import?paste=1`); const box = p.locator(".paste");
  await box.locator("textarea").fill("## 떠난 아들\n\n멀리 갔습니다.\n\n## 달려온 아버지\n\n먼저 달렸습니다."); await box.getByLabel("제목").fill("지도 시험"); await box.getByLabel("본문").fill("눅 15:11-24");
  await p.getByRole("button", { name: "서재에 넣기" }).click(); await p.getByText(/넣었습니다/).first().waitFor();
  await p.goto(B); await p.getByRole("link", { name: /지도 시험/ }).first().click(); await p.getByRole("link", { name: "설교 지도" }).click();
  await p.locator(".branches").waitFor(); ok("설교 지도", await p.locator(".branches > li").count() === 2); await p.screenshot({ path: `${shots}/map.png` });
  await p.goto(`${B}/week`); await p.getByRole("button", { name: "결정서 쓰기" }).click(); const paper = p.locator(".decide");
  await paper.getByLabel("이번 주 본문은 무엇입니까?").fill("시 23"); await paper.getByLabel(/듣고 난 성도/).fill("쉰다"); await paper.getByLabel(/한 문장으로/).fill("목자가 함께하신다");
  await p.getByRole("button", { name: /봉하기/ }).click(); await p.getByText("목자가 함께하신다").first().waitFor(); ok("한 주 플래너", true); await p.screenshot({ path: `${shots}/week.png` });
  // 플래너에서 쓰고 마치면 책장에 꽂힌다
  await p.getByRole("button", { name: /^금요일/ }).click(); await p.getByRole("button", { name: "원고 쓰기" }).click(); await p.waitForURL(/\/d\//); await p.locator(".fields textarea").last().fill("플래너에서 쓴 원고입니다."); await p.getByText("저장됨").waitFor();
  await p.getByRole("button", { name: "임시 저장", exact: true }).click(); ok("임시 저장", await p.getByText(/에 임시 저장했습니다/).first().waitFor().then(() => true, () => false));
  await p.goto(`${B}/week`); await p.getByRole("button", { name: /^금요일/ }).click(); await p.getByRole("button", { name: "설교 마치고 서재에 꽂기" }).click(); await p.locator(".finish").getByLabel("제목").fill("플래너의 설교"); await p.getByRole("button", { name: "서재에 꽂기", exact: true }).click();
  await p.getByRole("link", { name: "서재에서 보기" }).click(); await p.waitForURL(/\?book=/); ok("마치면 서재에 꽂힘", await p.getByRole("link", { name: /플래너의 설교/ }).first().waitFor().then(() => true, () => false)); await p.screenshot({ path: `${shots}/shelf.png` });
  ok("화면 오류 없음", !errs.length, errs.join(" ").slice(0, 300));
  await shut(app);
  ({ app, p } = await open());
  ok("껐다 켜도 글이 남음", await p.getByRole("link", { name: /탕자의 귀향/ }).first().waitFor().then(() => true, () => false));
  await p.goto(`${B}/week`); ok("껐다 켜도 결정이 남음", await p.getByText("목자가 함께하신다").first().waitFor().then(() => true, () => false));
  await shut(app);
  ok("끄면 서버도 꺼짐", !(await fetch(B, { signal: AbortSignal.timeout(2000) }).then(() => true, () => false)));
} catch (e) { ok("멈춤", false, e.message.slice(0, 500)); }
console.log("실패", bad);
process.exit(bad ? 1 : 0);
