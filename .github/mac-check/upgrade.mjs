// 옛 판에서 쓴 글이 새 판에서도 남는지 본다. 글은 지어낸 예시다: node upgrade.mjs <옛 실행 파일> <새 실행 파일> <새 버전>
import { _electron as el } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const [, , before, after, version] = process.argv, data = fs.mkdtempSync(path.join(os.tmpdir(), "pulpit-up-")), port = "3208", B = `http://localhost:${port}`;
let bad = 0;
const ok = (n, v, x = "") => { console.log(v ? "ok" : "실패", n, x); if (!v) bad++; };
const open = async (exe) => { const app = await el.launch({ executablePath: exe, env: { ...process.env, PULPIT_PORT: port, PULPIT_DATA: data }, timeout: 90_000 }); const p = await app.firstWindow(); p.setDefaultTimeout(20_000); await p.waitForURL(`${B}/**`, { timeout: 60_000 }); return { app, p }; };
const shut = async (a) => { await a.evaluate(({ app }) => app.quit()).catch(() => {}); await a.close().catch(() => {}); await new Promise((r) => setTimeout(r, 1500)); };
const seen = (l) => l.first().waitFor().then(() => true, () => false);
try {
  let { app, p } = await open(before); const old = await app.evaluate(({ app }) => app.getVersion());
  await p.getByRole("button", { name: /예시 원고/ }).click(); await p.getByRole("link", { name: /탕자의 귀향/ }).first().waitFor();
  await p.goto(`${B}/week`); await p.getByRole("button", { name: "결정서 쓰기" }).click(); const d = p.locator(".decide");
  await d.getByLabel("이번 주 본문은 무엇입니까?").fill("시 23"); await d.getByLabel(/듣고 난 성도/).fill("쉰다"); await d.getByLabel(/한 문장으로/).fill("옛 판에서 적은 문장");
  await p.getByRole("button", { name: /봉하기/ }).click(); ok("옛 판에서 씀", await seen(p.getByText("옛 판에서 적은 문장")), old); await shut(app);
  ({ app, p } = await open(after)); const now = await app.evaluate(({ app }) => app.getVersion());
  ok("새 버전", now === version && old !== now, now);
  ok("옛 글이 보임", await seen(p.getByRole("link", { name: /탕자의 귀향/ })));
  await p.goto(`${B}/week`); ok("옛 결정이 보임", await seen(p.getByText("옛 판에서 적은 문장"))); await shut(app);
} catch (e) { ok("멈춤", false, e.message.slice(0, 500)); }
console.log("실패", bad); process.exit(bad ? 1 : 0);
