// Automated accessibility gate for rendered screens. WCAG 2.1 A and AA through
// axe-core, plus the 44 px touch target used by the design system.
import assert from "node:assert/strict";
import axe from "axe-core";
import type { Page } from "playwright";
export async function audit(page: Page, label: string) {
  await page.evaluate(axe.source);
  const found: string[] = await page.evaluate(async () => {
    const engine = (window as unknown as { axe: typeof axe }).axe;
    const { violations, incomplete } = await engine.run(document, {
      runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
    });
    const list = violations.flatMap((v) =>
      v.nodes.map(
        (n) =>
          `${v.id} ${n.target.join(" ")} ${n.any.map((x) => x.message).join("; ")}`,
      ),
    );
    // Text in exactly the background colour counts as "maybe hidden" for axe.
    for (const v of incomplete)
      for (const n of v.nodes)
        if (n.any.some((x) => x.data?.messageKey === "equalRatio"))
          list.push(`${v.id} ${n.target.join(" ")} same colour as background`);
    for (const el of document.querySelectorAll<HTMLElement>(
      "button,select,summary,a.btn,input:not([type=hidden])",
    )) {
      if (!el.checkVisibility()) continue;
      // A checkbox or radio is tapped through the label around it.
      const box = (
        el.matches("[type=checkbox],[type=radio]")
          ? (el.closest("label") ?? el)
          : el
      ).getBoundingClientRect();
      if (box.height < 43.5 || box.width < 43.5)
        list.push(
          `touch-target ${el.tagName} ${el.id || el.textContent?.trim().slice(0, 30)} ${Math.round(box.width)}x${Math.round(box.height)}`,
        );
    }
    return list;
  });
  if (process.env.AXE_REPORT)
    for (const x of found) console.log("AXE", label, x);
  else assert.deepEqual(found, [], label);
}
