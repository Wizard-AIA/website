export const CLOUD_APP_URL =
  process.env.NEXT_PUBLIC_CLOUD_APP_URL?.trim().replace(/\/+$/, "") ||
  "https://wizardw2-cloud.vercel.app";
