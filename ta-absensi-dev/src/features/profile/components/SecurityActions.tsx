import { ChevronRight, LockKeyhole, LogOut, MonitorSmartphone } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal/Modal";

type Target = "this" | "all" | null;
type Props = { confirm: Target; busy: boolean; onAsk: (target: Target) => void; onLogout: () => void };

export function SecurityActions({ confirm, busy, onAsk, onLogout }: Props) {
  const all = confirm === "all";
  const label = all ? "Keluar dari Semua" : "Keluar";
  return (
    <section className="pf-section">
      <h2>Keamanan</h2>
      <Link to="/change-password" className="pf-action">
        <LockKeyhole size={18} aria-hidden="true" />
        <span>Ganti Kata Sandi<small>Kode verifikasi dikirim ke email Anda</small></span>
        <ChevronRight size={18} aria-hidden="true" />
      </Link>
      <Button variant="custom" type="button" className="pf-action" onClick={() => onAsk("this")}>
        <LogOut size={18} aria-hidden="true" />
        <span>Keluar dari perangkat ini<small>Perangkat lain tetap masuk</small></span>
      </Button>
      <Button variant="custom" type="button" className="pf-action pf-action--danger" onClick={() => onAsk("all")}>
        <MonitorSmartphone size={18} aria-hidden="true" />
        <span>Keluar dari semua perangkat<small>Pakai ini jika akun Anda terbuka di perangkat orang lain</small></span>
      </Button>

      <Modal
        open={confirm !== null}
        variant="start"
        title={all ? "Keluar dari semua perangkat?" : "Yakin ingin keluar dari perangkat ini?"}
        description={all ? "Anda harus masuk lagi di setiap perangkat, termasuk yang ini." : "Sesi Anda di perangkat lain tetap aktif."}
        onClose={() => { if (!busy) onAsk(null); }}
        footer={
          <>
            <Button variant="custom" type="button" className="app-logout-btn" disabled={busy} onClick={() => onAsk(null)}>Batal</Button>
            <Button variant="custom" type="button" className="app-logout-btn app-logout-btn--danger" disabled={busy} onClick={onLogout}>
              {busy ? "Keluar..." : label}
            </Button>
          </>
        }
      />
    </section>
  );
}
