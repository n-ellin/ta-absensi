import { Button } from "@/components/ui/Button";
import { useEffect, useRef, useState } from "react";
import { TriangleAlert, UserPlus, X } from "lucide-react";
import { SearchBox } from "@/features/master-data/components/common";
import { matches, type useAssignment } from "../hooks/useHomeroom";
import type { Candidate } from "../types/homeroom";
import { Person } from "./Shared";

export function AssignmentDialog({ dialog, close, save }: ReturnType<typeof useAssignment>) {
  const ref = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [selected, select] = useState<Candidate>();
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const node = ref.current;
    node?.showModal();
    return () => node?.close();
  }, []);

  if (!dialog) return null;
  const { current, position, title, candidates } = dialog;
  const remove = dialog.remove || (confirm && !selected);
  const action = remove ? (position ? "Cabut Posisi" : "Hapus Penugasan") : confirm ? "Ganti" : current ? "Ubah" : "Tetapkan";
  const results = candidates.filter(c => c.nama !== current && matches(query, c.nama, c.detail));
  async function submit() {
    if (current && !remove && !confirm) {
      setConfirm(true);
      return;
    }
    setSaving(true);
    try {
      await save(selected?.id ?? null);
    } catch (e) {
      setError((e as Error).message);
      setConfirm(false);
    } finally {
      setSaving(false);
    }
  }

  return <dialog className="hr-dialog" ref={ref} aria-labelledby="hr-title"
    onCancel={close} onClick={e => { if (e.target === ref.current) close(); }}>
    <div key={String(confirm)} className="hr-enter">
      <h2 id="hr-title">
        {confirm || remove ? <TriangleAlert size={20} /> : <UserPlus size={20} />}
        {action} {remove && position ? position : title}{confirm || remove ? "?" : ""}
        <Button variant="custom" className="hr-x" onClick={close} aria-label="Tutup"><X size={18} /></Button>
      </h2>
      {remove || confirm ? <p>
        {remove ? "Hapus penugasan " + current + " sebagai " + title + "?"
          : "Ganti " + title + " dari " + current + " menjadi " + selected?.nama + "?"}
        {!position && " Anggota kelas dan posisi Siswa Inti tetap utuh."}
      </p> : <>
        {current && <p>Pemegang saat ini <b>{current}</b></p>}
        <b>{position ? "Siswa" : "Akun staf"}</b>
        <SearchBox value={query} onChange={v => { setQuery(v); select(undefined); setError(""); }}
          placeholder={position ? "Cari nama atau NISN siswa" : "Cari nama atau email staf"} />
        {selected ? <div className="hr-selected"><Person name={selected.nama} detail={selected.detail} />
          <Button variant="custom" className="hr-x" aria-label="Batalkan pilihan" onClick={() => select(undefined)}><X size={16} /></Button>
        </div> : query.trim() && <div className="hr-options hr-enter">
          {!results.length && <p className="m-2">Tidak ada hasil pencarian.</p>}
          {results.map(c => <Button variant="custom" key={c.id} onClick={() => { select(c); setError(""); }}>
            <Person name={c.nama} detail={c.detail} />
          </Button>)}
        </div>}
      </>}
      {error && <p role="alert" className="text-danger mt-2">{error}</p>}
      <footer>
        {current && !remove && !confirm && !position &&
          <Button variant="custom" className="md-btn md-btn--soft-danger me-auto" onClick={() => {
            select(undefined);
            setError("");
            setConfirm(true);
          }}>Hapus Penugasan</Button>}
        <Button variant="custom" className="md-btn md-btn--outline" onClick={close}>Batal</Button>
        <Button variant="custom" className="md-btn md-btn--primary" disabled={saving || (!remove && !selected && !confirm)} onClick={submit}>
          {saving ? "Menyimpan..." : remove || confirm ? "Ya, " + action : "Simpan"}
        </Button>
      </footer>
    </div>
  </dialog>;
}
