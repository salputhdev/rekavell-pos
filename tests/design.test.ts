// The browser ignores unknown tokens and classes silently. Fail here instead.
import { globSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
const read = (pattern: string) =>
  globSync(pattern)
    .map((f) => readFileSync(f, "utf8"))
    .join("\n");
const studio = read("apps/web/public/rekavell/*.css");
const css = read("apps/web/app/**/*.css");
const tsx = read("apps/web/app/**/*.tsx");
const all = (text: string, pattern: RegExp) =>
  new Set([...text.matchAll(pattern)].map((m) => m[1]));
const missing = (used: Set<string>, known: Set<string>) =>
  [...used].filter((x) => !known.has(x));
test("setiap token ada di Studio atau CSS lokal", () => {
  const used = all(css + tsx, /var\((--[\w-]+)/g);
  expect(used.size).toBeGreaterThan(10);
  expect(missing(used, all(studio + css, /(--[\w-]+)\s*:/g))).toEqual([]);
});
test("warna hanya lewat token semantik", () => {
  expect(css.match(/#[0-9a-f]{3,8}\b|(?:rgb|hsl)a?\(/gi)).toBeNull();
  expect(
    css.match(
      /--(?:navy|neutral|blue|green|amber|red|violet|teal|pink|cyan)-\d+/g,
    ),
  ).toBeNull();
});
test("setiap kelas dan ikon memiliki gaya", () => {
  const known = all(
    (studio + css).replace(/url\([^)]*\)/g, ""),
    /\.([a-zA-Z][\w-]*)/g,
  );
  // Tailwind layout utilities allowed by docs/Design.md.
  for (const x of ["hidden", "contents"]) known.add(x);
  const used = new Set(
    [...tsx.matchAll(/className=(?:"([^"]*)"|\{([^}]*)\})/g)]
      .flatMap((m) =>
        m[1] !== undefined
          ? [m[1]]
          : [...m[2].matchAll(/"([^"]*)"/g)].map((x) => x[1]),
      )
      .flatMap((x) => x.split(/\s+/))
      .filter((x) => x && !x.endsWith("-")),
  );
  expect(used.size).toBeGreaterThan(10);
  expect(missing(used, known)).toEqual([]);
  const icons = all(tsx, /<Icon\s+name="([\w-]+)"/g);
  expect(missing(new Set([...icons].map((x) => "ic-" + x)), known)).toEqual([]);
});
