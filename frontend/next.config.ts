import type { NextConfig } from "next";

// Build-time sanity check: the browser API base URL is baked into the client
// bundle here, so a misconfigured value silently breaks the deployed site (an
// http:// URL on an https:// page is blocked by browsers as "mixed content").
// Fail the build loudly instead of shipping a broken frontend.
function assertApiUrl() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) return; // unset -> falls back to localhost dev default at runtime

  let url: URL;
  try {
    url = new URL(apiUrl);
  } catch {
    throw new Error(
      `NEXT_PUBLIC_API_URL is not a valid absolute URL: "${apiUrl}". ` +
        `Use e.g. https://api.example.com`
    );
  }

  const isLocal =
    ["localhost", "127.0.0.1", "::1"].includes(url.hostname) ||
    url.hostname.endsWith(".localhost");

  if (url.protocol === "http:" && !isLocal) {
    throw new Error(
      `NEXT_PUBLIC_API_URL is insecure ("${apiUrl}"). A production build must use ` +
        `https:// — an http:// API on an https:// site is blocked by browsers as ` +
        `mixed content, breaking all API calls. Set NEXT_PUBLIC_API_URL to ` +
        `"https://${url.host}${url.pathname === "/" ? "" : url.pathname}" and rebuild.`
    );
  }
}

assertApiUrl();

const nextConfig: NextConfig = {
  /* config options here */
};

export default nextConfig;
