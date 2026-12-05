import { existsSync } from "node:fs";
import { join } from "node:path";

/**
 * Testlerin çözüm kodunu yüklediği tek yer.
 *
 * Yol, çalışılan klasöre (process.cwd()) göredir. Runner testleri bu reponun
 * kökünden çalıştırır; aynı test dosyası orijinal repoda da çalıştırılarak
 * doğrulanabilir (cd ../template-next-agent && bun test <test dosyası>).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function load<T = Record<string, any>>(path: string): Promise<T> {
  const file = join(process.cwd(), path);
  if (!existsSync(file)) {
    throw new Error(
      `${path} bulunamadı. Bu aşamanın README'sindeki "Görev" bölümüne bak.`,
    );
  }
  return (await import(file)) as T;
}
