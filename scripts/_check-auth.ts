// Temporary: checks Better Auth's runtime config without printing secrets.
import "dotenv/config";

async function main() {
  const { auth } = await import("../src/lib/auth");
  const ctx = await auth.$context;
  const env = process.env;
  const gh = ctx.socialProviders.find((p) => p.id === "github") as
    { options?: { clientId?: string } } | undefined;
  console.log(
    "secret used = BETTER_AUTH_SECRET:",
    ctx.secret === env.BETTER_AUTH_SECRET,
  );
  console.log(
    "secret length >= 32:",
    (env.BETTER_AUTH_SECRET ?? "").length >= 32,
  );
  console.log("baseURL:", ctx.baseURL);
  console.log(
    "GitHub client id from env:",
    !!env.GITHUB_CLIENT_ID && gh?.options?.clientId === env.GITHUB_CLIENT_ID,
  );
}

main().then(
  () => process.exit(0),
  (e) => {
    console.error("ERROR", (e as Error).message);
    process.exit(1);
  },
);
