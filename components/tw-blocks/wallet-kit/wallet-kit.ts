import type { ModuleInterface } from "@creit-tech/stellar-wallets-kit/types";
type SdkModule = typeof import("@creit-tech/stellar-wallets-kit/sdk");
type TypesModule = typeof import("@creit-tech/stellar-wallets-kit/types");
type VarialModuleFile =
  typeof import("@creit-tech/stellar-wallets-kit/modules/varial");
type XBullModuleFile =
  typeof import("@creit-tech/stellar-wallets-kit/modules/xbull");
type AlbedoModuleFile =
  typeof import("@creit-tech/stellar-wallets-kit/modules/albedo");
type LobstrModuleFile =
  typeof import("@creit-tech/stellar-wallets-kit/modules/lobstr");
type StellarWalletsKitStatic = SdkModule["StellarWalletsKit"];
type NetworksEnum = TypesModule["Networks"];

/**
 * Stellar Wallet Kit helpers
 *
 * We only load and initialize the kit
 * on the client, and only in response to effects or user actions.
 */
let walletKitPromise: Promise<{
  StellarWalletsKit: StellarWalletsKitStatic;
  Networks: NetworksEnum;
}> | null = null;

const loadWalletKit = async () => {
  if (typeof window === "undefined") {
    throw new Error("StellarWalletsKit is only available in the browser");
  }

  if (!walletKitPromise) {
    walletKitPromise = (async () => {
      // BountyBox loads only the Stellar wallets we support (Varial/Freighter,
      // xBull, Albedo, LOBSTR). Skipping defaultModules() avoids the MetaMask
      // module, which logged "Failed to connect to MetaMask" errors.
      const [sdk, types, varial, xbull, albedo, lobstr] = await Promise.all([
        import("@creit-tech/stellar-wallets-kit/sdk") as Promise<SdkModule>,
        import("@creit-tech/stellar-wallets-kit/types") as Promise<TypesModule>,
        import(
          "@creit-tech/stellar-wallets-kit/modules/varial"
        ) as Promise<VarialModuleFile>,
        import(
          "@creit-tech/stellar-wallets-kit/modules/xbull"
        ) as Promise<XBullModuleFile>,
        import(
          "@creit-tech/stellar-wallets-kit/modules/albedo"
        ) as Promise<AlbedoModuleFile>,
        import(
          "@creit-tech/stellar-wallets-kit/modules/lobstr"
        ) as Promise<LobstrModuleFile>,
      ]);

      const { StellarWalletsKit } = sdk;
      const { Networks } = types;

      StellarWalletsKit.init({
        network: Networks.TESTNET, // Adjust this to the network you are using
        modules: [
          new varial.VarialModule(),
          new xbull.xBullModule(),
          new albedo.AlbedoModule(),
          new lobstr.LobstrModule(),
        ],
      });

      return { StellarWalletsKit, Networks };
    })();
  }

  return walletKitPromise;
};

interface SignTransactionParams {
  unsignedTransaction: string;
  address: string;
}

/**
 * Open the authentication modal and request the user's address.
 */
export const openAuthModal = async (): Promise<{ address: string }> => {
  const { StellarWalletsKit } = await loadWalletKit();
  return StellarWalletsKit.authModal();
};

/**
 * Get the currently selected wallet module.
 */
export const getSelectedWallet = async (): Promise<ModuleInterface> => {
  const { StellarWalletsKit } = await loadWalletKit();
  return StellarWalletsKit.selectedModule;
};

/**
 * Disconnect the current wallet.
 */
export const disconnectWalletKit = async (): Promise<void> => {
  const { StellarWalletsKit } = await loadWalletKit();
  return StellarWalletsKit.disconnect();
};

/**
 * Helper to sign a transaction XDR with the active wallet.
 */
export const signTransaction = async ({
  unsignedTransaction,
  address,
}: SignTransactionParams): Promise<string> => {
  const { StellarWalletsKit, Networks } = await loadWalletKit();

  const { signedTxXdr } = await StellarWalletsKit.signTransaction(
    unsignedTransaction,
    {
      address,
      networkPassphrase: Networks.TESTNET, // Adjust this to the network you are using
    }
  );

  return signedTxXdr;
};

/**
 * laudo-test: the initialised Stellar Wallets Kit (static API), so Laudo's
 * kitSigner can use it to sign transactions and auth entries.
 */
export const getWalletKit = async () => {
  const { StellarWalletsKit } = await loadWalletKit();
  return StellarWalletsKit;
};
