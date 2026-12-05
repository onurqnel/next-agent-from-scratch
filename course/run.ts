// Kurs çalıştırıcısı: CodeCrafters'taki `codecrafters test` komutunun yerel karşılığı.
//
//   bun run course        → ilerleme ve şu anki aşama
//   bun run course test   → tip kontrolü + 1..şimdiki aşamanın testleri; hepsi geçerse ilerler
//
// Aşama sırası course/stages/NN-isim klasör adlarından gelir. Bir aşamada test.ts
// varsa otomatik, check.md varsa elle kontrol edilir (ikisi birden olabilir).
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const courseDir = import.meta.dir;
const root = join(courseDir, "..");
const stagesDir = join(courseDir, "stages");
const progressFile = join(courseDir, "progress.json");

interface Stage {
  number: number;
  title: string;
  dir: string;
  test?: string;
  check?: string;
}

const pad = (value: number) => String(value).padStart(2, "0");

function loadStages(): Stage[] {
  return readdirSync(stagesDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && /^\d{2}-/.test(entry.name))
    .map((entry) => {
      const dir = join(stagesDir, entry.name);
      const readme = readFileSync(join(dir, "README.md"), "utf8");
      const title =
        /^#\s+(?:Aşama\s+\d+:\s*)?(.+)$/m.exec(readme)?.[1].trim() ?? entry.name;
      const file = (name: string) =>
        existsSync(join(dir, name)) ? join(dir, name) : undefined;
      return {
        number: Number(entry.name.slice(0, 2)),
        title,
        dir,
        test: file("test.ts"),
        check: file("check.md"),
      };
    })
    .sort((a, b) => a.number - b.number);
}

function readCurrent(): number {
  if (!existsSync(progressFile)) return 1;
  const value = JSON.parse(readFileSync(progressFile, "utf8")).current;
  return Number.isInteger(value) && value >= 1 ? value : 1;
}

function writeCurrent(value: number) {
  writeFileSync(progressFile, `${JSON.stringify({ current: value }, null, 2)}\n`);
}

async function run(command: string[]): Promise<{ ok: boolean; output: string }> {
  const child = Bun.spawn(command, { cwd: root, stdout: "pipe", stderr: "pipe" });
  const [stdout, stderr] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
  ]);
  return { ok: (await child.exited) === 0, output: `${stdout}${stderr}`.trim() };
}

const indent = (text: string) => text.replace(/^/gm, "    ");

function show(stages: Stage[], current: number) {
  console.log("\nnext-agent-from-scratch · template-next-agent'ı sıfırdan yaz\n");
  for (const stage of stages) {
    const mark = stage.number < current ? "✓" : stage.number === current ? "▶" : "·";
    console.log(`  ${mark} ${pad(stage.number)}  ${stage.title}`);
  }
  const stage = stages.find((candidate) => candidate.number === current);
  if (!stage) {
    console.log(
      `\nAşama ${pad(current)} henüz yazılmadı. Claude'a "sıradaki modülü yaz" de.\n`,
    );
    return;
  }
  console.log(`\nŞu an: Aşama ${pad(stage.number)}: ${stage.title}`);
  console.log(`Açıklama: ${relative(root, join(stage.dir, "README.md"))}`);
  console.log("Hazır olunca: bun run course test\n");
}

async function test(stages: Stage[], current: number): Promise<number> {
  const stage = stages.find((candidate) => candidate.number === current);
  if (!stage) {
    show(stages, current);
    return 1;
  }

  // CodeCrafters'taki derleme adımı: tip hatası varsa testlere geçme.
  // Next'in ürettiği tipler (LayoutProps vb.) .next/ altında; silinmiş olabilir.
  console.log("\n▸ Tip kontrolü (next typegen + tsc --noEmit)");
  await run([process.execPath, join(root, "node_modules/next/dist/bin/next"), "typegen"]);
  const types = await run([
    process.execPath,
    join(root, "node_modules/typescript/bin/tsc"),
    "--noEmit",
  ]);
  if (!types.ok) {
    console.log(indent(types.output));
    console.log("\n✗ Tip hataları var. Önce bunları düzelt.\n");
    return 1;
  }

  // Önceki aşamalar da tekrar test edilir: yeni kod eskiyi bozmamalı.
  console.log("▸ Testler\n");
  let failed = false;
  for (const candidate of stages) {
    if (candidate.number > current || !candidate.test) continue;
    const result = await run([process.execPath, "test", candidate.test]);
    console.log(`  ${result.ok ? "✓" : "✗"} Aşama ${pad(candidate.number)}: ${candidate.title}`);
    if (!result.ok) {
      failed = true;
      // Dosya henüz yoksa kod çerçevesi yerine sadece mesajı göster.
      const missing = /error: (.+ bulunamadı\..*)/.exec(result.output)?.[1];
      console.log(`\n${indent(missing ?? result.output)}\n`);
    }
  }
  if (failed) {
    console.log("\nBaşarısız testler var. Çıktıyı oku; takılırsan Claude'dan ipucu iste.\n");
    return 1;
  }

  if (stage.check) {
    console.log("\nBu aşamada elle kontrol edilecekler:\n");
    console.log(indent(readFileSync(stage.check, "utf8").trim()));
    const answer = prompt("\nHepsini yaptın ve gördün mü? (e/h)");
    if (answer?.trim().toLowerCase() !== "e") {
      console.log("Tamam. Hazır olunca tekrar: bun run course test\n");
      return 1;
    }
  }

  writeCurrent(current + 1);
  console.log(`\n🎉 Aşama ${pad(current)} geçti!\n`);
  console.log(`Commit:      git add -A && git commit -m "Stage ${pad(current)}: ${stage.title}"`);
  console.log(
    `Karşılaştır: ${relative(root, join(stage.dir, "README.md"))} → "Geçtikten sonra" bölümü`,
  );
  const next = stages.find((candidate) => candidate.number === current + 1);
  console.log(
    next
      ? `Sıradaki:    Aşama ${pad(next.number)}: ${next.title} (bun run course)\n`
      : `Sıradaki:    henüz yazılmadı. Claude'a "sıradaki modülü yaz" de.\n`,
  );
  return 0;
}

const stages = loadStages();
const current = readCurrent();
const command = process.argv[2];

if (command === "test") process.exit(await test(stages, current));
if (command === undefined) show(stages, current);
else {
  console.log(`Bilinmeyen komut: ${command}\nKullanım: bun run course [test]`);
  process.exit(1);
}
