export function getRegistrationSettings() {
  const databaseUrl = process.env.DATABASE_URL;
  const noticeUrl = process.env.REGISTRATION_NOTICE_URL;
  const noticeVersion = process.env.REGISTRATION_NOTICE_VERSION?.trim();

  if (process.env.REGISTRATION_OPEN !== "true" || !databaseUrl || !noticeUrl || !noticeVersion || noticeVersion.length > 30) {
    return null;
  }

  try {
    const database = new URL(databaseUrl);
    const notice = new URL(noticeUrl);
    if (database.protocol === "mysql:" && database.pathname.length > 1 && notice.protocol === "https:") {
      return { databaseUrl, noticeUrl: notice.href, noticeVersion };
    }
  } catch {
    return null;
  }

  return null;
}
