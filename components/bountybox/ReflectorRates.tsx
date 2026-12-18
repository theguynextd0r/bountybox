"use client";

import * as React from "react";
import { Activity, RefreshCw } from "lucide-react";
import {
  getReflectorPrice,
  getReflectorSymbols,
  OraclePrice,
} from "@/lib/reflector";
import { useWalletContext } from "@/components/tw-blocks/providers/WalletProvider";

/** Example bounty sizes shown in local currency, so researchers in Nigeria
 * can see what a USDC reward is worth today. */
const EXAMPLE_BOUNTIES = [50, 100, 500];

/** Preferred local currencies, in order: Nigeria first, then other
 * African and LatAm/Türkiye markets, then EUR as a fallback. */
const PREFERRED_FIAT: { code: string; symbol: string; name: string }[] = [
  { code: "NGN", symbol: "₦", name: "Naira" },
  { code: "KES", symbol: "KSh ", name: "Kenyan shilling" },
  { code: "GHS", symbol: "GH₵", name: "Ghana cedi" },
  { code: "ZAR", symbol: "R ", name: "South African rand" },
  { code: "ARS", symbol: "AR$", name: "Argentine peso" },
  { code: "BRL", symbol: "R$", name: "Brazilian real" },
  { code: "MXN", symbol: "MX$", name: "Mexican peso" },
  { code: "CLP", symbol: "CLP$", name: "Chilean peso" },
  { code: "TRY", symbol: "₺", name: "Turkish lira" },
  { code: "EUR", symbol: "€", name: "Euro" },
];

type Rates = {
  xlm: OraclePrice | null;
  fiat: OraclePrice | null;
  fiatInfo: (typeof PREFERRED_FIAT)[number] | null;
};

const fmt = (n: number, max = 2) =>
  n.toLocaleString("en-US", { maximumFractionDigits: max });

export function ReflectorRates() {
  const { walletAddress } = useWalletContext();
  const [rates, setRates] = React.useState<Rates | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const source = walletAddress ?? undefined;
      const available = await getReflectorSymbols("forex", source).catch(
        () => [] as string[]
      );
      const fiatInfo =
        PREFERRED_FIAT.find((f) => available.includes(f.code)) ?? null;
      const [xlm, fiat] = await Promise.all([
        getReflectorPrice("cex", "XLM", source).catch(() => null),
        fiatInfo
          ? getReflectorPrice("forex", fiatInfo.code, source).catch(() => null)
          : Promise.resolve(null),
      ]);
      if (!xlm && !fiat) {
        setError("Reflector oracle is not reachable right now.");
      }
      setRates({ xlm, fiat, fiatInfo: fiat ? fiatInfo : null });
    } catch (e) {
      console.error("Reflector error", e);
      setError("Reflector oracle is not reachable right now.");
    } finally {
      setLoading(false);
    }
  }, [walletAddress]);

  React.useEffect(() => {
    load();
    const id = setInterval(load, 60_000);
    return () => clearInterval(id);
  }, [load]);

  const localPerUsd = rates?.fiat ? 1 / rates.fiat.usd : null;
  const fiat = rates?.fiatInfo;
  const updatedAt = rates?.fiat?.updatedAt ?? rates?.xlm?.updatedAt;

  return (
    <section className="rounded-xl border bg-card p-5 flex flex-col gap-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-semibold">
          <Activity className="h-5 w-5 text-primary" />
          Live reward value
          <span className="text-xs font-normal px-2 py-0.5 rounded-md bg-muted text-muted-foreground">
            Reflector oracle · on-chain
          </span>
        </div>
        <button
          onClick={load}
          className="text-muted-foreground hover:text-foreground cursor-pointer"
          aria-label="Refresh rates"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {error && <p className="text-sm text-muted-foreground">{error}</p>}

      {!rates && !error && (
        <p className="text-sm text-muted-foreground">Loading on-chain prices…</p>
      )}

      {rates && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg bg-muted/50 p-3">
            <p className="text-xs text-muted-foreground">
              1 USDC in {fiat ? `${fiat.name} (${fiat.code})` : "local currency"}
            </p>
            <p className="text-lg font-semibold">
              {localPerUsd && fiat ? `${fiat.symbol}${fmt(localPerUsd)}` : "—"}
            </p>
          </div>
          <div className="rounded-lg bg-muted/50 p-3">
            <p className="text-xs text-muted-foreground">XLM price (USD)</p>
            <p className="text-lg font-semibold">
              {rates.xlm ? `$${fmt(rates.xlm.usd, 4)}` : "—"}
            </p>
          </div>
          <div className="rounded-lg bg-muted/50 p-3">
            <p className="text-xs text-muted-foreground">Bounty rewards today</p>
            {localPerUsd && fiat ? (
              <ul className="text-sm">
                {EXAMPLE_BOUNTIES.map((b) => (
                  <li key={b}>
                    {b} USDC ≈{" "}
                    <strong>
                      {fiat.symbol}
                      {fmt(b * localPerUsd, 0)}
                    </strong>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                Local currency feed unavailable
              </p>
            )}
          </div>
        </div>
      )}

      {updatedAt && (
        <p className="text-xs text-muted-foreground">
          Prices read live from Reflector&apos;s Soroban contracts on Stellar
          testnet · updated {updatedAt.toLocaleTimeString()}
        </p>
      )}
    </section>
  );
}
