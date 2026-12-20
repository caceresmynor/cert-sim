import { collectTrackDocUrls } from "../src/shared/trackSchema.ts";
import { TRACKS } from "../src/tracks/registry.ts";

const REQUEST_TIMEOUT_MS = 15_000;
const USER_AGENT = "cert-sim-link-verifier/0.1.0 (+https://github.com/caceresmynor/cert-sim)";

const allUrls = new Set();
for (const track of TRACKS) {
  for (const url of collectTrackDocUrls(track)) {
    allUrls.add(url);
  }
}

const sortedUrls = Array.from(allUrls).sort();

async function checkUrl(url) {
  for (const method of ["HEAD", "GET"]) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const response = await fetch(url, {
        method,
        redirect: "follow",
        signal: controller.signal,
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
        },
      });
      if (response.status === 200) {
        return { url, ok: true, status: 200, method };
      }
      if (method === "HEAD" && (response.status === 405 || response.status === 403 || response.status === 400)) {
        continue;
      }
      if (method === "GET") {
        return { url, ok: false, status: response.status, method };
      }
    } catch (error) {
      if (method === "GET") {
        const message = error instanceof Error ? error.message : String(error);
        return { url, ok: false, status: 0, method, error: message };
      }
    } finally {
      clearTimeout(timer);
    }
  }
  return { url, ok: false, status: 0, method: "GET", error: "Unknown error" };
}

console.log(`Verifying ${sortedUrls.length} unique official documentation URLs...`);

const results = [];
for (const url of sortedUrls) {
  const result = await checkUrl(url);
  results.push(result);
  if (result.ok) {
    console.log(`  [200 OK] ${result.url}`);
  } else {
    const detail = result.error ? ` (${result.error})` : "";
    console.error(`  [FAIL ${result.status}] ${result.url}${detail}`);
  }
}

const failures = results.filter((item) => !item.ok);
if (failures.length > 0) {
  console.error(`\nLink verification FAILED: ${failures.length}/${results.length} URLs did not return HTTP 200.`);
  process.exit(1);
}

console.log(`\nLink verification PASSED: ${results.length}/${results.length} URLs returned HTTP 200 OK.`);
