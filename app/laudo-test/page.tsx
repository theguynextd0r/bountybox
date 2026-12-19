"use client";

/**
 * laudo-test branch only: a bare test page for running Laudo (dispute
 * resolver) against a BountyBox escrow. Not part of the submitted app.
 */
import * as React from "react";
import { WalletButton } from "@/components/tw-blocks/wallet-kit/WalletButtons";
import { useWalletContext } from "@/components/tw-blocks/providers/WalletProvider";
import { getWalletKit } from "@/components/tw-blocks/wallet-kit/wallet-kit";
import {
  EXPLORER,
  getCase,
  hasTerms,
  kitSigner,
  newSalt,
  openCase,
  payOut,
  revealOffer,
  sealOffer,
  signTerms,
  split,
  startTerms,
  submitTerms,
  vote,
} from "@/lib/laudo";

const store = {
  get: (k: string) => {
    try {
      return localStorage.getItem(k) ?? "";
    } catch {
      return "";
    }
  },
  set: (k: string, v: string) => {
    try {
      localStorage.setItem(k, v);
    } catch {}
  },
};

const toHex = (b: Uint8Array) =>
  Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
const fromHex = (h: string) =>
  new Uint8Array((h.match(/.{2}/g) ?? []).map((x) => parseInt(x, 16)));

function Field(props: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium">{props.label}</span>
      <input
        className="rounded-md border px-3 py-2 font-mono text-xs"
        value={props.value}
        placeholder={props.placeholder}
        onChange={(e) => props.onChange(e.target.value.trim())}
      />
    </label>
  );
}

function Btn(props: { onClick: () => void; children: React.ReactNode; busy: boolean }) {
  return (
    <button
      onClick={props.onClick}
      disabled={props.busy}
      className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50 cursor-pointer"
    >
      {props.children}
    </button>
  );
}

export default function LaudoTest() {
  const { walletAddress } = useWalletContext();
  const [escrow, setEscrow] = React.useState("");
  const [company, setCompany] = React.useState("");
  const [researcher, setResearcher] = React.useState("");
  const [panel, setPanel] = React.useState(["", "", ""]);
  const [quorum, setQuorum] = React.useState("2");
  const [evidenceSecs, setEvidenceSecs] = React.useState("300");
  const [voteSecs, setVoteSecs] = React.useState("1800");
  const [bps, setBps] = React.useState("5000");
  const [log, setLog] = React.useState<string[]>([]);
  const [busy, setBusy] = React.useState(false);

  // keep inputs across wallet switches / reloads (only save after loading,
  // so a reload never overwrites the saved values with empty boxes)
  const [loaded, setLoaded] = React.useState(false);
  React.useEffect(() => {
    setEscrow((v) => v || store.get("laudo.escrow"));
    setCompany((v) => v || store.get("laudo.company"));
    setResearcher((v) => v || store.get("laudo.researcher"));
    const p = store.get("laudo.panel");
    if (p) setPanel((old) => (old.some(Boolean) ? old : JSON.parse(p)));
    setLoaded(true);
  }, []);
  React.useEffect(() => {
    if (!loaded) return;
    store.set("laudo.escrow", escrow);
    store.set("laudo.company", company);
    store.set("laudo.researcher", researcher);
    store.set("laudo.panel", JSON.stringify(panel));
  }, [loaded, escrow, company, researcher, panel]);

  const say = (m: string) =>
    setLog((l) => [`${new Date().toLocaleTimeString()}  ${m}`, ...l]);

  const signer = async () => {
    if (!walletAddress) throw new Error("Connect a wallet first.");
    const kit = await getWalletKit();
    return kitSigner(kit as never, walletAddress);
  };

  const run = async (name: string, fn: () => Promise<unknown>) => {
    if (!escrow) {
      say(`${name}: FAILED – the Escrow ID box is empty. Paste BB-004's escrow ID first.`);
      return;
    }
    setBusy(true);
    say(`${name}…`);
    try {
      const out = await fn();
      say(`${name}: OK ${out ? JSON.stringify(out, (_k, v) => (typeof v === "bigint" ? v.toString() : v)) : ""}`);
    } catch (e) {
      console.error(e);
      say(`${name}: FAILED – ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  };

  const txLink = (hash: string) => `${EXPLORER}/tx/${hash}`;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Laudo test (BB-004)</h1>
          <p className="text-sm text-muted-foreground">
            Test page on the laudo-test branch. Connected as:{" "}
            <span className="font-mono">{walletAddress ?? "not connected"}</span>
          </p>
        </div>
        <WalletButton />
      </div>

      <section className="rounded-xl border p-4 grid gap-3">
        <h2 className="font-semibold">Bounty and parties</h2>
        <Field label="Escrow ID (BB-004)" value={escrow} onChange={setEscrow} placeholder="CAX56GF3QQ…" />
        <Field label="Company (Account 1)" value={company} onChange={setCompany} placeholder="GCAV…" />
        <Field label="Researcher (Account 2)" value={researcher} onChange={setResearcher} placeholder="GBZN…" />
        {panel.map((p, i) => (
          <Field
            key={i}
            label={`Panel member ${i + 1}`}
            value={p}
            onChange={(v) => setPanel((old) => old.map((x, j) => (j === i ? v : x)))}
            placeholder="G… (not company or researcher)"
          />
        ))}
        <div className="grid grid-cols-3 gap-3">
          <Field label="Quorum" value={quorum} onChange={setQuorum} />
          <Field label="Evidence seconds" value={evidenceSecs} onChange={setEvidenceSecs} />
          <Field label="Vote seconds" value={voteSecs} onChange={setVoteSecs} />
        </div>
        <p className="text-xs text-muted-foreground">
          Default split if nobody decides: 100% back to the company (refund).
        </p>
      </section>

      <section className="rounded-xl border p-4 flex flex-col gap-3">
        <h2 className="font-semibold">1. Terms (before funding)</h2>
        <div className="flex flex-wrap gap-2">
          <Btn
            busy={busy}
            onClick={() =>
              run("Start terms (company)", async () => {
                const r = await startTerms(await signer(), escrow, {
                  panel,
                  quorum: Number(quorum),
                  evidenceSecs: Number(evidenceSecs),
                  voteSecs: Number(voteSecs),
                  defaultSplit: split({ [company]: 10000 }),
                });
                store.set("laudo.termsJson", r.json);
                return { mustSign: r.mustSign };
              })
            }
          >
            Start terms (Account 1)
          </Btn>
          <Btn
            busy={busy}
            onClick={() =>
              run("Sign terms (researcher)", async () => {
                const r = await signTerms(store.get("laudo.termsJson"), await signer());
                store.set("laudo.termsJson", r.json);
                return { mustSign: r.mustSign };
              })
            }
          >
            Sign terms (Account 2)
          </Btn>
          <Btn
            busy={busy}
            onClick={() =>
              run("Submit terms (company)", async () => {
                const hash = await submitTerms(store.get("laudo.termsJson"), await signer());
                return { hash, link: txLink(hash) };
              })
            }
          >
            Submit terms (Account 1)
          </Btn>
          <Btn busy={busy} onClick={() => run("Has terms?", async () => ({ hasTerms: await hasTerms(escrow) }))}>
            Check terms
          </Btn>
        </div>
      </section>

      <section className="rounded-xl border p-4 flex flex-col gap-3">
        <h2 className="font-semibold">2. Case (after funding + Dispute in BountyBox)</h2>
        <div className="flex flex-wrap gap-2">
          <Btn busy={busy} onClick={() => run("Open case", async () => ({ hash: await openCase(escrow, await signer()) }))}>
            Open case
          </Btn>
          <Btn busy={busy} onClick={() => run("Case status", async () => await getCase(escrow))}>
            Case status
          </Btn>
          <Btn busy={busy} onClick={() => run("Pay out", async () => ({ hash: await payOut(escrow, await signer()) }))}>
            Pay out
          </Btn>
        </div>
        <Field label="Researcher share in basis points (5000 = 50%)" value={bps} onChange={setBps} />
        <div className="flex flex-wrap gap-2">
          <Btn
            busy={busy}
            onClick={() =>
              run("Seal offer (connected party)", async () => {
                const salt = newSalt();
                store.set(`laudo.salt.${walletAddress}`, toHex(salt));
                store.set(`laudo.bps.${walletAddress}`, bps);
                return { hash: await sealOffer(escrow, await signer(), Number(bps), salt) };
              })
            }
          >
            Seal offer
          </Btn>
          <Btn
            busy={busy}
            onClick={() =>
              run("Reveal offer (connected party)", async () => {
                const salt = fromHex(store.get(`laudo.salt.${walletAddress}`));
                const myBps = Number(store.get(`laudo.bps.${walletAddress}`));
                return { hash: await revealOffer(escrow, await signer(), myBps, salt) };
              })
            }
          >
            Reveal my offer
          </Btn>
          <Btn
            busy={busy}
            onClick={() =>
              run("Vote (panel member)", async () => {
                const r = Number(bps);
                return {
                  hash: await vote(
                    escrow,
                    await signer(),
                    split({ [researcher]: r, [company]: 10000 - r })
                  ),
                };
              })
            }
          >
            Vote (as panel member)
          </Btn>
        </div>
      </section>

      <section className="rounded-xl border p-4">
        <h2 className="font-semibold mb-2">Log</h2>
        <pre className="text-xs whitespace-pre-wrap break-all font-mono max-h-96 overflow-auto">
          {log.length ? log.join("\n") : "Nothing yet."}
        </pre>
      </section>
    </div>
  );
}
