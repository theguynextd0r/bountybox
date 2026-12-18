"use client";

import { WalletButton } from "@/components/tw-blocks/wallet-kit/WalletButtons";
import { InitializeEscrowDialog } from "@/components/tw-blocks/escrows/single-release/initialize-escrow/dialog/InitializeEscrow";
import { EscrowsByRoleCards } from "@/components/tw-blocks/escrows/escrows-by-role/cards/EscrowsCards";
import { useWalletContext } from "@/components/tw-blocks/providers/WalletProvider";
import { ReflectorRates } from "@/components/bountybox/ReflectorRates";
import { ShieldCheck, Lock, Bug, BadgeDollarSign, Scale, Globe2 } from "lucide-react";

const steps = [
  {
    icon: <Lock className="h-5 w-5" />,
    color: "bg-emerald-100 text-emerald-700",
    title: "1. Company locks the reward",
    text: "The bounty is funded in USDC and held in a Soroban escrow before anyone reports a bug.",
  },
  {
    icon: <Bug className="h-5 w-5" />,
    color: "bg-amber-100 text-amber-700",
    title: "2. Researcher reports the bug",
    text: "The security researcher submits the finding and marks the milestone as done.",
  },
  {
    icon: <BadgeDollarSign className="h-5 w-5" />,
    color: "bg-sky-100 text-sky-700",
    title: "3. Approve and get paid",
    text: "The company approves the report and the USDC is released. A neutral reviewer settles disputes.",
  },
];

const highlights = [
  { icon: <ShieldCheck className="h-4 w-4" />, text: "Reward locked on-chain up front" },
  { icon: <Scale className="h-4 w-4" />, text: "Neutral dispute resolution" },
  { icon: <Globe2 className="h-4 w-4" />, text: "Paid in USDC, anywhere, in seconds" },
];

export default function Home() {
  const { walletAddress } = useWalletContext();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header + hero share the dark navy band */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white">
        <header className="mx-auto max-w-6xl flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-emerald-500/20 p-1.5">
              <ShieldCheck className="h-6 w-6 text-emerald-400" />
            </div>
            <span className="text-xl font-bold tracking-tight">BountyBox</span>
            <span className="ml-2 text-xs px-2 py-1 rounded-md bg-white/10 text-emerald-300">
              Stellar Testnet
            </span>
          </div>
          <div className="rounded-lg bg-white text-slate-900">
            <WalletButton />
          </div>
        </header>

        <section className="mx-auto max-w-6xl px-4 pt-10 pb-16 flex flex-col gap-5">
          <span className="w-fit text-xs font-medium px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
            Bug bounty escrow on Stellar
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-3xl">
            Bug bounties that{" "}
            <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
              always pay.
            </span>
          </h1>
          <p className="text-slate-300 max-w-2xl text-lg">
            Too many security researchers report real bugs and never get paid.
            With BountyBox, the reward is locked in a USDC escrow on Stellar{" "}
            <em>before</em> the hunt starts, so researchers know the money is
            really there.
          </p>
          <div className="flex flex-wrap gap-3">
            {highlights.map((h) => (
              <span
                key={h.text}
                className="flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-200"
              >
                <span className="text-emerald-400">{h.icon}</span>
                {h.text}
              </span>
            ))}
          </div>
        </section>
      </div>

      <main className="mx-auto max-w-6xl w-full px-4 -mt-8 pb-12 flex flex-col gap-8">
        <section className="grid gap-4 sm:grid-cols-3">
          {steps.map((s) => (
            <div
              key={s.title}
              className="rounded-xl border bg-card p-5 flex flex-col gap-3 shadow-sm"
            >
              <div className={`w-fit rounded-lg p-2 ${s.color}`}>{s.icon}</div>
              <div className="font-semibold">{s.title}</div>
              <p className="text-sm text-muted-foreground">{s.text}</p>
            </div>
          ))}
        </section>

        <ReflectorRates />

        {walletAddress ? (
          <section className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-2xl font-semibold">Your bounties</h2>
              <div className="shrink-0">
                <InitializeEscrowDialog />
              </div>
            </div>
            <EscrowsByRoleCards />
          </section>
        ) : (
          <section className="rounded-xl border-2 border-dashed border-emerald-200 bg-emerald-50/50 p-8 text-center text-emerald-900">
            Connect your Stellar wallet (top right) to create or view bounties.
          </section>
        )}
      </main>

      <footer className="border-t bg-slate-950 text-slate-400 py-6 text-center text-xs">
        BountyBox · Built on Stellar with Trustless Work escrow and Reflector
        oracle · Testnet demo
      </footer>
    </div>
  );
}
