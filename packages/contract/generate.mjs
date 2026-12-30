import { readFileSync, writeFileSync } from "node:fs";
import openapiTS, { astToString } from "openapi-typescript";
const spec = JSON.parse(readFileSync("packages/contract/openapi.json"));
const result = astToString(await openapiTS(spec));
if (result.includes("unknown | unknown")) throw Error("DTO generation failed");
writeFileSync("packages/contract/schema.d.ts", result);
