import { Button } from "@/components/ui/Button";
import { ErrorText } from "@/components/ui/ErrorText";
import { useEffect, useRef, useState } from "react";
import { Pencil, Trash2, TriangleAlert, UserPlus, X } from "lucide-react";
import { SearchBox } from "@/features/master-data/components/common";
import { useCandidates, type useAssignment } from "../hooks/useHomeroom";
import type { Assignment, Candidate } from "../types/homeroom";
import { Person } from "./Shared";

function confirmation({ title, kelas, holder }: Assignment, pick?: Candidate) {
  if (kelas && pick) return {
    heading: `Ganti Wali Kelas ${kelas}?`, action: "Ya, Ganti Wali Kelas",
    body: `Ganti Wali Kelas ${kelas} dari ${holder?.nama} ke ${pick.nama}? ${holder?.nama} akan langsung kehilangan akses role Wali Kelas secara real-time (role staf lain seperti Guru Mapel tetap utuh).`,
  };
  if (kelas) return {
    heading: "Hapus penugasan Wali Kelas?", action: "Ya, Hapus Penugasan",
    body: `Hapus penugasan Wali Kelas untuk kelas ${kelas}? ${holder?.nama} akan langsung kehilangan akses role Wali Kelas secara real-time.`,
  };
  if (pick) return {
    heading: `Ganti pemegang ${title}?`, action: "Ya, Ganti",
    body: `${holder?.nama} akan kehilangan posisi ${title} dan hak akses Siswa Inti secara real-time. Lanjutkan?`,
  };
  return {
    heading: `Cabut posisi ${title}?`, action: "Ya, Cabut Posisi",
    body: `Cabut posisi ${title} dari ${holder?.nama}? Hak akses Siswa Inti (generate QR, unggah surat pulang, dan ajukan dispensasi) akan langsung dicabut secara real-time.`,
  };
}

export function AssignmentDialog({ dialog, close, save }: ReturnType<typeof useAssignment>) {
  const ref = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [selected, select] = useState<Candidate>();
  const [confirm, setConfirm] = useState(!!dialog?.remove);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const found = useCandidates(dialog, query);

  useEffect(() => {
    const node = ref.current;
    node?.showModal();
    return () => node?.close();
  }, []);

  if (!dialog) return null;
  const { title, kelas, holder } = dialog;
  const ask = confirmation(dialog, selected);
  const Icon = confirm ? TriangleAlert : holder && !kelas ? Pencil : UserPlus;
  const field = kelas ? (holder ? "Wali Kelas baru" : "Akun staf") : holder ? "Pengganti" : "Siswa";
  const pickedLabel = selected && (kelas ? `${selected.nama} — ${selected.detail}` : selected.nama);

  async function submit() {
    if (holder && !confirm) {
      setConfirm(true);
      return;
    }
    setSaving(true);
    try {
      await save(selected ?? null);
    } catch (e) {
      setError((e as Error).message);
      setConfirm(!!dialog?.remove);
    } finally {
      setSaving(false);
    }
  }

  return <dialog className="hr-dialog" ref={ref} aria-labelledby="hr-title"
    onCancel={close} onClick={e => { if (e.target === ref.current) close(); }}>
    <div key={String(confirm)} className="hr-enter">
      <h2 id="hr-title">
        <span className={"md-icon-box" + (confirm ? " hr-caution" : "")}><Icon size={18} /></span>
        {confirm ? ask.heading : `${holder ? "Ubah" : "Tetapkan"} ${title}${kelas ? " — " + kelas : ""}`}
        <Button variant="custom" className="hr-x" onClick={close} aria-label="Tutup"><X size={18} /></Button>
      </h2>
      {confirm ? <p className="mb-0">{ask.body}</p> : <>
        {holder && <>
          {!kelas && <b className="d-block mb-2">Pemegang saat ini</b>}
          <div className="hr-selected mb-3">
            <Person name={holder.nama} detail={holder.detail} label={kelas && "Wali Kelas saat ini"} />
          </div>
        </>}
        <b>{field}</b>
        <SearchBox value={pickedLabel ?? query} onChange={v => { setQuery(v); select(undefined); setError(""); }}
          placeholder={kelas ? "Cari nama atau surel staf aktif" : "Cari nama anggota kelas"} />
        {!selected && query.trim() && <div className="hr-options hr-enter">
          {found.error ? <p className="m-2" role="alert">{found.error} <Button variant="custom" className="btn btn-link btn-sm p-0" onClick={found.retry}>Coba lagi</Button></p>
            : !found.results ? <p className="m-2" role="status">Mencari…</p>
            : !found.results.length ? <p className="m-2">Tidak ada hasil pencarian.</p>
            : found.results.map(c => <Button variant="custom" key={c.id} onClick={() => { select(c); setError(""); }}>
              <Person name={c.nama} detail={c.detail} />
            </Button>)}
        </div>}
        {!error && <small>{kelas ? "Hanya akun staf aktif yang dapat dipilih." : "Hanya anggota aktif kelas yang belum memegang posisi lain yang dapat dipilih."}</small>}
      </>}
      {error && <ErrorText message={error} />}
      <footer>
        {kelas && holder && !confirm &&
          <Button variant="custom" className="md-btn md-btn--soft-danger me-md-auto" onClick={() => {
            select(undefined);
            setError("");
            setConfirm(true);
          }}><Trash2 size={16} /> Hapus Penugasan</Button>}
        <Button variant="custom" className="md-btn md-btn--outline" disabled={saving} onClick={close}>Batal</Button>
        <Button variant="custom" className="md-btn md-btn--primary" disabled={saving || (!confirm && !selected)} onClick={submit}>
          {saving ? "Menyimpan…" : confirm ? ask.action : "Simpan"}
        </Button>
      </footer>
    </div>
  </dialog>;
}
