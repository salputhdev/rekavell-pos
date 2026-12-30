export function localOrg(url: string) {
  if (process.env.ORG_LOCAL !== "1") return false;
  const u = new URL(url);
  if (
    u.hostname !== "127.0.0.1" ||
    u.port !== "55432" ||
    u.pathname !== "/rekavell_org" ||
    u.search ||
    process.env.APP_ORIGIN !== "http://127.0.0.1:3100" ||
    process.env.FIXTURE_MODE !== "isolated" ||
    process.env.SMTP_HOST !== "127.0.0.1"
  )
    throw Error("LOCAL_ORG_ONLY");
  return true;
}
