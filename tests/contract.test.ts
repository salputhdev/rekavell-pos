import { test, expect } from "vitest";
import spec from "../packages/contract/openapi.json";
test("84 operasi RC2 dan satu payOrder", () => {
  const ids = Object.values(spec.paths).flatMap((p) =>
    Object.values(p).map((o) => o.operationId),
  );
  expect(ids.length).toBe(84);
  expect(new Set(ids).size).toBe(84);
  expect(ids.filter((x) => x === "payOrder")).toHaveLength(1);
});
