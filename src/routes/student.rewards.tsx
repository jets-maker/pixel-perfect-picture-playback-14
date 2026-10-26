import { createFileRoute } from "@tanstack/react-router";
import { Coins, History } from "lucide-react";
import { toast } from "sonner";
import { Button, Card, EmptyState, formatDate, Pill, SimLabel, StatCard, statusTone } from "@/components/ui-kit";
import { useStudent } from "@/hooks/use-student";
import { rewardStatus, tokenBalance } from "@/services/learning";
import { actions } from "@/services/storage";

export const Route = createFileRoute("/student/rewards")({ component: RewardsPage });

function RewardsPage() {
  const { data, userId } = useStudent();
  const balance = tokenBalance(data, userId);
  const claims = data.claims.filter((c) => c.userId === userId).sort((a, b) => b.claimedAt.localeCompare(a.claimedAt));
  const claim = (moduleId: string) => {
    const r = actions.claimReward(userId, moduleId);
    r.ok ? toast.success(`Berhasil klaim ${r.claim.amount} token (simulasi).`) : toast.error(r.error);
  };

  return (
    <div className="space-y-6">
      <SimLabel />
      <p className="text-sm text-muted-foreground">Perlindungan klaim ganda saat ini hanya simulasi di browser dan belum menjadi jaminan keamanan. Pada tahap berikutnya akan ditegakkan oleh smart contract.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Saldo Token Saat Ini" value={`${balance} LTE`} icon={<Coins className="h-5 w-5" />} />
        <StatCard label="Total Token Diperoleh" value={`${balance} LTE`} hint={`${claims.length} klaim berhasil`} icon={<History className="h-5 w-5" />} />
      </div>
      <Card>
        <h3 className="font-semibold">Reward per Modul</h3>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="text-left text-muted-foreground">
              <tr className="border-b"><th className="py-2 pr-3">ID Modul</th><th className="py-2 pr-3">Modul</th><th className="py-2 pr-3">Token</th><th className="py-2 pr-3">Status</th><th className="py-2">Aksi</th></tr>
            </thead>
            <tbody>
              {data.modules.map((m) => {
                const s = rewardStatus(data, userId, m.id);
                return (
                  <tr key={m.id} className="border-b last:border-0">
                    <td className="py-3 pr-3 font-mono text-xs">{m.id}</td>
                    <td className="py-3 pr-3">{m.title}</td>
                    <td className="py-3 pr-3">{m.rewardAmount}</td>
                    <td className="py-3 pr-3"><Pill tone={statusTone(s)}>{s}</Pill></td>
                    <td className="py-3">{s === "Eligible" ? <Button size="sm" onClick={() => claim(m.id)}>Klaim Reward</Button> : <span className="text-xs text-muted-foreground">—</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <Card>
        <h3 className="font-semibold">Riwayat Klaim</h3>
        {claims.length === 0 ? (
          <div className="mt-3"><EmptyState title="Belum ada klaim" description="Lulus kuis lalu klaim reward untuk melihat riwayat." /></div>
        ) : (
          <ul className="mt-3 divide-y">
            {claims.map((c) => (
              <li key={c.id} className="space-y-1 py-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium">{c.moduleTitle} <span className="font-mono text-xs text-muted-foreground">({c.moduleId})</span></span>
                  <span className="font-semibold text-success">+{c.amount} LTE</span>
                </div>
                <p className="text-xs text-muted-foreground">Waktu simulasi: {formatDate(c.claimedAt)}</p>
                <p className="break-all font-mono text-xs text-muted-foreground"><span className="font-sans font-medium text-foreground">Simulation Hash:</span> {c.simulationHash}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
