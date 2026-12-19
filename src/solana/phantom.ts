import type { Connection, Transaction, VersionedTransaction } from "@solana/web3.js";
import type { PublicKey } from "@solana/web3.js";

export type SolanaTransaction = Transaction | VersionedTransaction;

export interface PhantomSolanaProvider {
  isPhantom: boolean;
  isConnected: boolean;
  publicKey: PublicKey | null;
  connect: () => Promise<{ publicKey: PublicKey }>;
  disconnect: () => Promise<void>;
  signTransaction: <T extends SolanaTransaction>(transaction: T) => Promise<T>;
  signAndSendTransaction: (transaction: SolanaTransaction) => Promise<{ signature: string }>;
  on: (event: "connect" | "disconnect" | "accountChanged", listener: (publicKey?: PublicKey | null) => void) => void;
  off: (event: "connect" | "disconnect" | "accountChanged", listener: (publicKey?: PublicKey | null) => void) => void;
}

declare global {
  interface Window {
    phantom?: { solana?: PhantomSolanaProvider };
  }
}

export const getPhantomProvider = () => {
  if (typeof window === "undefined") return undefined;
  const provider = window.phantom?.solana;
  return provider?.isPhantom ? provider : undefined;
};

export type WalletPassthrough = {
  publicKey: PublicKey | null;
  connected: boolean;
  provider: PhantomSolanaProvider | null;
  connection: Connection;
  signTransaction: PhantomSolanaProvider["signTransaction"] | null;
  signAndSendTransaction: PhantomSolanaProvider["signAndSendTransaction"] | null;
};
