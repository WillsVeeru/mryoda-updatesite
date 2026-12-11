import { readFileSync } from "node:fs";
import path from "node:path";

/** Use the approved account stylesheet as the source for embedded medicine orders. */
export function accountOrderStyles() {
  const read = (name: string) => readFileSync(path.join(process.cwd(), "src/app/account/styles", name), "utf8");
  const tokens = read("01-base.css").match(/\.mh\s*\{[\s\S]*?\n\}/)?.[0] ?? "";
  const light = read("03-light.css").match(/\.mh\[data-theme="light"\]\s*\{[\s\S]*?\n\}/)?.[0] ?? "";
  return `${tokens}\n${light}\n${read("account-extra.css")}`;
}
