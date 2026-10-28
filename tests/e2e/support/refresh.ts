import { E2E_BASE_URL } from "./test-env";

// Robot and software pages are ready copies kept 5 minutes (the owner's
// capacity fix 3, 2026-10-28). After changing rows with SQL, a test asks
// the test server to make every copy again (src/app/api/test/refresh).
export async function refreshPages(): Promise<void> {
  const response = await fetch(`${E2E_BASE_URL}/api/test/refresh`, {
    method: "POST",
  });
  if (!response.ok) {
    throw new Error(`The pages were not refreshed (${response.status})`);
  }
}
