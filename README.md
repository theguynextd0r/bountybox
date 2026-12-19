<p align="center"><img src="public/banner.png" alt="BountyBox: bug bounties that always pay" width="100%"></p>

# BountyBox – bug bounties that always pay

**Security researchers get paid anywhere in the world, in seconds, and the reward is guaranteed before the hunt starts.**

BountyBox is a cross-border bug bounty payout app on Stellar. A company locks the bounty reward in USDC escrow *before* anyone starts hunting. The researcher submits their report, the company approves it, and the USDC lands in the researcher's Stellar wallet in seconds, wherever they live. If they disagree, a neutral reviewer settles the dispute.

> Built for the **Build Your Bridge Hackathon** (Stellar Chile · Stellar Türkiye · Rise In) · Main track: **Payments & Remittances**

🌐 **Live app:** https://bountybox-kappa.vercel.app · 🎥 **Demo video:** https://youtu.be/b3_4KBY-5u8 · ⛓️ **Network:** Stellar Testnet

---

## The problem

- **Researchers report real bugs and don't get paid.** Even on the largest crypto bounty platform, Immunefi, a project was removed for failing to pay at least $500,000 in bounties ([CryptoSlate](https://cryptoslate.com/a-silent-security-scandal-defi-bug-bounty-wall-of-shame-shows-millions-of-unpaid-bounties/)). Outside the big platforms, a researcher has only the company's word.
- **The reward isn't visible up front.** A researcher can't check that a bounty is actually funded before spending days on it.
- **Paying researchers across borders is slow.** Researchers are spread around the world, and bank transfers between countries can take days and lose money to fees. A Stellar USDC payment settles in seconds.

## The solution

BountyBox puts the reward in a **Soroban smart-contract escrow** (via Trustless Work) the moment a bounty is created:

1. **Company locks the reward.** The bounty is funded in USDC and held in escrow, so researchers can verify the money is really there.
2. **Researcher reports the bug.** The researcher (service provider) marks the milestone as done, with a link to or summary of the report.
3. **Approve and get paid.** The company approves and releases. USDC goes straight to the researcher's Stellar wallet, anywhere in the world, in seconds.
4. **Disputes.** Either side can raise a dispute, and a neutral **dispute resolver** decides how the funds are split.

The page also shows the **live value of rewards in local currency** using the **Reflector** price oracle, so researchers see what a USDC bounty is worth today. BountyBox asks Reflector which currencies its feed supports and picks the best match (NGN first, then other African and LatAm currencies). On testnet this is currently the **Argentine peso (ARS)**.

### Roles

| BountyBox role | Escrow role (Trustless Work) |
|---|---|
| Company (bounty owner) | Approver, Release Signer |
| Security researcher | Service Provider, Receiver |
| Neutral reviewer | Dispute Resolver |
| BountyBox (1% fee) | Platform |

---

## Stellar tools used

| Tool | How BountyBox uses it |
|---|---|
| **Stellar + Soroban** | Every bounty is its own escrow smart contract on Stellar testnet, holding **USDC** (Circle testnet USDC) |
| **Trustless Work** (escrow) | Deploys, funds, approves, releases and disputes the single-release escrow, through the Escrow Blocks SDK and the Trustless Work API |
| **Reflector** (price oracle) | Reads `assets` and `lastprice` from Reflector's Soroban oracle contracts (forex feed for local currency, CEX/DEX feed for XLM) through free read-only simulations, to show reward values in local currency |
| **Stellar Wallets Kit** | Wallet connection (Varial/Freighter, xBull, Albedo, LOBSTR) and transaction signing |

**Ecosystem bonus:** BountyBox combines **two** of the hackathon's ecosystem tools, **Trustless Work** (escrow) and **Reflector** (price oracle).

Reflector testnet contracts used:
- Forex feed: `CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W`
- CEX & DEX feed: `CCYOZJCOPG34LLQQ7N24YXBM7LL62R7ONMZ3G6WZAAYPB5OYKOMJRN63`

---

## Demo on testnet

Two bounties were run end to end on Stellar testnet with two separate wallets (company and researcher). You can check both escrow contracts on-chain:

| Bounty | Escrow contract | Result |
|---|---|---|
| **BB-003** – Mobile app login (shown in the demo video) | [`CAPVHY62AWT5WIQHKZCWI6KODVL5DPRGURD3JC5FXT5J2RDTCLJ44UYN`](https://stellar.expert/explorer/testnet/contract/CAPVHY62AWT5WIQHKZCWI6KODVL5DPRGURD3JC5FXT5J2RDTCLJ44UYN) | Funded 10 USDC, report approved, released |
| **BB-002** – Checkout payment API | [`CAI22JXA4IGSXCOJ52KV3JXGC2LI7JLW2UUG25UG2JHQDOO5LJWPNRAB`](https://stellar.expert/explorer/testnet/contract/CAI22JXA4IGSXCOJ52KV3JXGC2LI7JLW2UUG25UG2JHQDOO5LJWPNRAB) | Funded 10 USDC, report approved, released |

Each release split the 10 USDC on-chain: **9.87 USDC to the researcher**, 0.10 USDC (1%) to the BountyBox platform and 0.03 USDC (0.3%) to Trustless Work.

| Step | Who | What happens |
|---|---|---|
| Create + fund 10 USDC | Company wallet | Escrow balance 10.00 USDC |
| Mark report as done | Researcher wallet | Milestone completed |
| Approve + release | Company wallet | Researcher receives 9.87 USDC |

### Experimental: disputes without a single key (test bounty BB-004)

In the main flow, one neutral reviewer's wallet resolves disputes. BountyBox was also tested with [Laudo](https://github.com/phoenix-2203/laudo), a dispute contract built on Trustless Work, as an escrow's dispute resolver instead. Both sides seal offers first; if they overlap, Laudo pays the midpoint. Otherwise a panel both sides agreed to votes, and if nobody acts, an agreed default split is paid.

It was tested on one testnet bounty, separate from the main flow, on the `laudo-test` branch:

| Step | Transaction |
|---|---|
| Escrow BB-004 (Laudo as dispute resolver) | [`CAX56GF3…N2UC`](https://stellar.expert/explorer/testnet/contract/CAX56GF3QQZCBEKUC5BB3Q54DDIMXZSBIHQRBR2CGP77IUYMZGOTN2UC) |
| Dispute terms signed by both sides before funding | [`693335a9…`](https://stellar.expert/explorer/testnet/tx/693335a9960892b3ffff7f11f0de414e603c8c2e5a14f65d5d08e9b0af4d9f09) |
| Case opened | [`dbee1fa0…`](https://stellar.expert/explorer/testnet/tx/dbee1fa0b5b5bee0e5076769ed06485dc44f704c69f9a96fb91fc0ac07fa5806) |
| Offers 60% max / 40% min overlapped, settled 50/50, paid with no resolver key | [`ca261ea8…`](https://stellar.expert/explorer/testnet/tx/ca261ea82c32314e34e264461bb5989123d431915a38cd2e1dfecd7afa68a36b) |

The 10 USDC was split on-chain: researcher 4.935 USDC, company 4.935 USDC, BountyBox platform fee 0.10, Trustless Work 0.03. Six minutes from case opened to paid.

The main bounty flow is unchanged; this is a tested option for a later release. Thanks to the Laudo team for the integration.

---

## Run it locally

**Requirements:** Node.js 20+ (tested on Node 24), Git, and a Stellar wallet extension (Varial/Freighter recommended) set to **Testnet**.

```bash
git clone https://github.com/theguynextd0r/bountybox.git
cd bountybox
npm install
```

Create a file named `.env.local` in the project root with your **Trustless Work testnet API key** (get one at https://dapp.trustlesswork.com → Settings → API Keys → Testnet):

```
NEXT_PUBLIC_API_KEY=your_testnet_api_key
```

Start the app:

```bash
npm run dev
```

Open http://localhost:3000 (or use the live app at https://bountybox-kappa.vercel.app), connect your wallet and click **Initialize** to create a bounty.

**Test funds:** use Friendbot (in your wallet) for test XLM, add the USDC trustline (issuer `GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5`), then get testnet USDC from https://faucet.circle.com (Stellar Testnet).

> ⚠️ This is a **testnet demo**. The API key is exposed to the browser (`NEXT_PUBLIC_`), which is fine for testnet but would move to a server route before mainnet.

---

## Tech stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS · shadcn/ui · Trustless Work Escrow Blocks (`@trustless-work/blocks`, `@trustless-work/escrow`) · `@stellar/stellar-sdk` · Stellar Wallets Kit

## Roadmap

- Bounty pages for researchers to browse open programmes
- Severity tiers (low / medium / high / critical) as multi-release milestones
- Panel-based dispute resolution with Laudo (tested on BB-004, see above)
- Private report hashing on-chain, so researchers can prove *when* they reported a bug
- Passkey / embedded wallets so companies can fund bounties without a seed phrase

## About the builder

Built solo by [@theguynextd0r](https://github.com/theguynextd0r), an IT support specialist working toward cybersecurity. Security researchers deserve to get paid reliably for responsible disclosure, and BountyBox makes the reward provable before the work starts.
