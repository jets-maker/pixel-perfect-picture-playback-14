import { Check, Copy, Wallet } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui-kit";
import { useWallet } from "@/solana/wallet-context";

export function WalletButton() {
  const { publicKey, connected, connecting, connect, disconnect } = useWallet();
  const [menuOpen, setMenuOpen] = useState(false);
  const address = publicKey?.toBase58();
  const shortAddress = address ? `${address.slice(0, 4)}...${address.slice(-4)}` : "";

  if (connected && address) {
    return (
      <div className="relative">
        <Button variant="outline" size="sm" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen}>
          <Wallet className="h-4 w-4" /> {shortAddress}
        </Button>
        {menuOpen && <div className="absolute right-0 z-30 mt-2 w-56 rounded-lg border bg-card p-2 shadow-soft">
          <p className="px-2 py-1 text-xs text-muted-foreground">Jaringan aplikasi: Devnet</p>
          <Button variant="ghost" size="sm" className="w-full justify-start" onClick={async () => {
            await navigator.clipboard.writeText(address);
            toast.success("Alamat wallet disalin.");
            setMenuOpen(false);
          }}><Copy className="h-4 w-4" /> Salin alamat</Button>
          <Button variant="ghost" size="sm" className="w-full justify-start" onClick={() => { setMenuOpen(false); void disconnect(); }}>
            <Check className="h-4 w-4" /> Disconnect
          </Button>
        </div>}
      </div>
    );
  }

  return <Button variant="primary" size="sm" disabled={connecting} onClick={() => void connect()}>
    <Wallet className="h-4 w-4" /> {connecting ? "Connecting..." : "Connect Wallet"}
  </Button>;
}
