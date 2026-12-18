"use client";

import { WalletButton } from "@/components/tw-blocks/wallet-kit/WalletButtons";
import { InitializeEscrowDialog } from "@/components/tw-blocks/escrows/single-release/initialize-escrow/dialog/InitializeEscrow";
import { EscrowsByRoleCards } from "@/components/tw-blocks/escrows/escrows-by-role/cards/EscrowsCards";
import { useWalletContext } from "@/components/tw-blocks/providers/WalletProvider";
import { ShieldCheck, Lock, Bug, BadgeDollarSign } from "lucide-react";

const steps = [
  {
    icon: <Lock className="h-5 w-5" />,
    title: "1. Company locks the reward",
    text: "The bounty is funded in USDC and held in a Soroban escrow before anyone reports a bug.",
  },
  {
    icon: <Bug className="h-5 w-5" />,
    title: "2. Researcher reports the bug",
    text: "The security researcher submits the finding and marks the milestone as done.",
  },
  {
    icon: <BadgeDollarSign className="h-5 w-5" />,
    title: "3. Approve and get paid",
    text: "The company approves the report and the USDC is released. A neutral reviewer settles disputes.",
  },
];

export default function Home() {
  const { walletAddress } = useWalletContext();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b">
        <div className="mx-auto max-w-6xl flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-7 w-7 text-primary" />
            <span className="text-xl font-bold">BountyBox</span>
            <span className="ml-2 text-xs px-2 py-1 rounded-md bg-muted text-muted-foreground">
              Stellar Testnet
            </span>
          </div>
          <WalletButton />
        </div>
      </header>

      <main className="mx-auto max-w-6xl w-full px-4 py-10 flex flex-col gap-10">
        <section className="flex flex-col gap-3">
          <h1 className="text-3xl sm:text-4xl font-bold">
            Bug bounties that always pay.
          </h1>
          <p className="text-muted-foreground max-w-2xl">
            Too many security researchers report real bugs and never get paid.
            With BountyBox, the reward is locked in a USDC escrow on Stellar
            <em> before</em> the hunt starts, so researchers know the money is
            really there.
          </p>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          {steps.map((s) => (
            <div key={s.title} className="rounded-xl border p-4 flex flex-col gap-2">
              <div className="flex items-center gap-2 font-semibold">
                {s.icon}
                {s.title}
              </div>
              <p className="text-sm text-muted-foreground">{s.text}</p>
            </div>
          ))}
        </section>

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
          <section className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
            Connect your Stellar wallet (top right) to create or view bounties.
          </section>
        )}
      </main>

      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        BountyBox · Built on Stellar with Trustless Work escrow · Testnet demo
      </footer>
    </div>
  );
}
