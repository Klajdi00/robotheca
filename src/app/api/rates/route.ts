import { connection } from "next/server";
import { CURRENCIES } from "@/lib/money/currencies";
import { getEurRates } from "@/lib/money/rates";

// The ECB rates of the "≈" currencies (item 22.10, the owner's choice 4C):
// read by the visitor's browser only when they see prices in a currency
// other than the euro (src/components/robots/currency.tsx), so the pages
// themselves stay the same for everyone (ready copies). Made at each
// request, never at build time; browsers keep it an hour.

export async function GET() {
  await connection();
  const rates = await getEurRates();
  if (!rates) {
    return Response.json(null, {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
  const perEur = Object.fromEntries(
    CURRENCIES.flatMap(({ code }) =>
      rates.perEur[code] ? [[code, rates.perEur[code]]] : [],
    ),
  );
  return Response.json(
    { date: rates.date, perEur },
    { headers: { "Cache-Control": "public, max-age=3600" } },
  );
}
