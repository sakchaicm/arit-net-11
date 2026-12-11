/**
 * Registration is open only when `REGISTRATION_OPEN=true` and a MySQL `DATABASE_URL` is set.
 * The privacy notice (text + version) comes from `getPrivacyNotice()` and is published at /privacy.
 */
export function getRegistrationSettings() {
  const databaseUrl = process.env.DATABASE_URL;
  if (process.env.REGISTRATION_OPEN !== "true" || !databaseUrl) return null;

  try {
    const database = new URL(databaseUrl);
    if (database.protocol === "mysql:" && database.pathname.length > 1) return { databaseUrl };
  } catch {
    return null;
  }

  return null;
}
