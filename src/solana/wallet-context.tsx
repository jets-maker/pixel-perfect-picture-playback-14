import { clusterApiUrl, Connection, type PublicKey } from "@solana/web3.js";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { getPhantomProvider, type PhantomSolanaProvider, type WalletPassthrough } from "./phantom";

const connection = new Connection(clusterApiUrl("devnet"), "confirmed");
type WalletContextValue = WalletPassthrough & { connecting: boolean; connect: () => Promise<void>; disconnect: () => Promise<void> };
const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [provider, setProvider] = useState<PhantomSolanaProvider | null>(null);
  const [publicKey, setPublicKey] = useState<PublicKey | null>(null);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    const phantom = getPhantomProvider();
    if (!phantom) return;
    setProvider(phantom);
  }, []);

  useEffect(() => {
    if (!provider) return;
    const phantom = provider;
    const connected = (key?: PublicKey | null) => setPublicKey(key ?? phantom.publicKey ?? null);
    const disconnected = () => setPublicKey(null);
    const accountChanged = (key?: PublicKey | null) => setPublicKey(key ?? null);
    phantom.on("connect", connected);
    phantom.on("disconnect", disconnected);
    phantom.on("accountChanged", accountChanged);
    return () => {
      phantom.off("connect", connected);
      phantom.off("disconnect", disconnected);
      phantom.off("accountChanged", accountChanged);
    };
  }, [provider]);

  const connect = useCallback(async () => {
    const phantom = getPhantomProvider();
    if (!phantom) {
      toast.error("Phantom belum terpasang. Pasang ekstensi Phantom untuk melanjutkan.");
      return;
    }
    setProvider(phantom);
    setConnecting(true);
    try {
      const result = await phantom.connect();
      setPublicKey(result.publicKey);
      toast.success("Wallet Phantom berhasil terhubung ke aplikasi.");
    } catch (error) {
      const code = typeof error === "object" && error !== null && "code" in error ? error.code : undefined;
      if (code === 4001) toast.info("Permintaan koneksi dibatalkan di Phantom.");
      else {
        console.error("Phantom connection failed", error);
        toast.error("Koneksi Phantom gagal. Coba lagi.");
      }
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    if (!provider) return;
    try {
      await provider.disconnect();
      setPublicKey(null);
      toast.success("Wallet terputus.");
    } catch (error) {
      console.error("Phantom disconnect failed", error);
      toast.error("Wallet gagal diputuskan.");
    }
  }, [provider]);

  const value = useMemo<WalletContextValue>(() => ({
    publicKey,
    connected: Boolean(publicKey),
    connecting,
    provider,
    connection,
    signTransaction: provider?.signTransaction.bind(provider) ?? null,
    signAndSendTransaction: provider?.signAndSendTransaction.bind(provider) ?? null,
    connect,
    disconnect,
  }), [publicKey, connecting, provider, connect, disconnect]);

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const value = useContext(WalletContext);
  if (!value) throw new Error("useWallet must be used within WalletProvider");
  return value;
}
