/**
 * Reflector price oracle (testnet) – read-only helpers for BountyBox.
 *
 * Reflector is a SEP-40 price oracle on Stellar. We call its contract's
 * `lastprice` and `decimals` functions through a *simulated* transaction,
 * so nothing is signed or paid – it's a free read.
 *
 * Testnet feeds (https://reflector.network/docs):
 *  - External CEX & DEX prices (base: USD)
 *  - Foreign exchange rates (base: USD)
 */
import {
  Account,
  BASE_FEE,
  Contract,
  Keypair,
  Networks,
  TransactionBuilder,
  rpc,
  scValToNative,
  xdr,
} from "@stellar/stellar-sdk";

const RPC_URL = "https://soroban-testnet.stellar.org";

export const REFLECTOR_TESTNET = {
  cex: "CCYOZJCOPG34LLQQ7N24YXBM7LL62R7ONMZ3G6WZAAYPB5OYKOMJRN63",
  forex: "CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W",
} as const;

const server = new rpc.Server(RPC_URL);

/** Reflector `Asset::Other(Symbol)` – used for tickers like "XLM" or "NGN". */
const otherAsset = (symbol: string) =>
  xdr.ScVal.scvVec([xdr.ScVal.scvSymbol("Other"), xdr.ScVal.scvSymbol(symbol)]);

async function simulate(
  contractId: string,
  method: string,
  args: xdr.ScVal[],
  sourceAddress?: string
) {
  const source = new Account(
    sourceAddress ?? Keypair.random().publicKey(),
    "0"
  );
  const tx = new TransactionBuilder(source, {
    fee: BASE_FEE,
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(new Contract(contractId).call(method, ...args))
    .setTimeout(30)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(sim)) {
    throw new Error(sim.error);
  }
  if (!sim.result) return undefined;
  return scValToNative(sim.result.retval);
}

export type OraclePrice = {
  /** Price in USD per 1 unit of the asset */
  usd: number;
  /** When Reflector recorded the price */
  updatedAt: Date;
};

/** Latest USD price for a ticker from a Reflector feed, or null if the feed doesn't list it. */
export async function getReflectorPrice(
  feed: keyof typeof REFLECTOR_TESTNET,
  symbol: string,
  sourceAddress?: string
): Promise<OraclePrice | null> {
  const contractId = REFLECTOR_TESTNET[feed];
  const [decimals, data] = await Promise.all([
    simulate(contractId, "decimals", [], sourceAddress) as Promise<number>,
    simulate(
      contractId,
      "lastprice",
      [otherAsset(symbol)],
      sourceAddress
    ) as Promise<{ price: bigint; timestamp: bigint } | null | undefined>,
  ]);

  if (!data || data.price === undefined) return null;

  return {
    usd: Number(data.price) / 10 ** Number(decimals),
    updatedAt: new Date(Number(data.timestamp) * 1000),
  };
}

/** Tickers a Reflector feed currently prices (e.g. ["EUR", "GBP", ...]). */
export async function getReflectorSymbols(
  feed: keyof typeof REFLECTOR_TESTNET,
  sourceAddress?: string
): Promise<string[]> {
  const assets = (await simulate(
    REFLECTOR_TESTNET[feed],
    "assets",
    [],
    sourceAddress
  )) as unknown[] | undefined;
  if (!Array.isArray(assets)) return [];
  return assets
    .map((a) => (Array.isArray(a) && a[0] === "Other" ? String(a[1]) : null))
    .filter((x): x is string => !!x);
}
