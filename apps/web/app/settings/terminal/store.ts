// What this browser keeps for its terminal. One database per register, so a
// device that moves never mixes two terminals.
import Dexie from "dexie";
const KEY = "rekavell-device-key";
const nameOf = (register: string) => "rekavell-pos-" + register;
async function inside<T>(register: string, run: (db: Dexie) => Promise<T>) {
  const db = new Dexie(nameOf(register));
  db.version(1).stores({ device_state: "id" });
  try {
    return await run(db);
  } finally {
    db.close();
  }
}
export function deviceKey(fresh = false) {
  let key = localStorage.getItem(KEY);
  if (!key || fresh) {
    key = crypto.randomUUID();
    localStorage.setItem(KEY, key);
  }
  return key;
}
export async function kept(register: string) {
  if (!(await Dexie.exists(nameOf(register)))) return null;
  return inside(
    register,
    async (db) =>
      ((await db.table("device_state").get("binding"))?.revision as string) ??
      null,
  );
}
// Writes, then reads again: only data that really landed is confirmed.
export async function keep(
  register: string,
  revision: string,
  snapshot: unknown,
) {
  await inside(register, (db) =>
    db.table("device_state").put({ id: "binding", revision, snapshot }),
  );
  return kept(register);
}
