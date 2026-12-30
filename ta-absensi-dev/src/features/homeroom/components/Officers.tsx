import { Button } from "@/components/ui/Button";
import { Crown, Pencil, Shield, UserMinus, UserPlus, Users } from "lucide-react";
import type { Kelas, Siswa } from "@/features/master-data/data/store";
import { positions } from "../types/homeroom";
import { assignOfficer, positionOf, reloadMaster } from "../services/homeroomService";
import { useAssignment } from "../hooks/useHomeroom";
import { AssignmentDialog } from "./AssignmentDialog";
import { Completeness, Person, Progress } from "./Shared";

const asCandidate = (s: Siswa) => ({ id: s.id, nama: s.nama, detail: "NISN " + s.nisn });

export function Officers({ room, members }: { room: Kelas; members: Siswa[] }) {
  const editor = useAssignment();
  const count = members.filter(s => s.siswaInti).length;
  return <>
    <div className="hr-box hr-overview">
      <span className="md-icon-box d-none d-md-inline-flex"><Users size={18} /></span>
      <div><h1>{room.nama}</h1><small>Tahun ajaran {room.tahun}</small></div>
      <div><small>Jumlah anggota</small><b>{members.length}</b></div>
      <div><small>Siswa Inti terisi</small><span className="hr-line"><Progress count={count} /><Completeness count={count} /></span></div>
    </div>
    <div className="hr-grid">
    {positions.map((position, index) => {
      const Icon = [Crown, Shield, Pencil, Pencil][index];
      const holder = members.find(s => positionOf(s) === position);
      const edit = (remove = false) => editor.open({
        title: position, holder: holder && asCandidate(holder), remove,
        candidates: members.filter(s => s.aktif && !s.siswaInti).map(asCandidate),
        save: pick => assignOfficer(position, pick?.id ?? null),
        reload: reloadMaster,
      });
      return <article className="hr-box hr-officer" key={position}>
        <div className="hr-line">
          <span className="md-icon-box"><Icon size={18} /></span><div><b>{position}</b><small>Posisi Siswa Inti</small></div>
          <span className={"ms-auto hr-pill" + (holder ? " hr-ok" : "")}>{holder ? "Terisi" : "Kosong"}</span>
        </div>
        <div key={holder?.id} className="hr-selected hr-enter">
          {holder ? <Person name={holder.nama} detail={"NISN " + holder.nisn} /> : <>
            <span className="hr-vacant" aria-hidden="true"><UserPlus size={16} /></span> Belum ditetapkan
          </>}
        </div>
        <div className="hr-line hr-actions">
          {holder ? <>
            <Button variant="custom" className="md-btn md-btn--outline" onClick={() => edit()}><Pencil size={15} /> Ubah</Button>
            <Button variant="custom" className="md-btn md-btn--soft-danger" onClick={() => edit(true)}><UserMinus size={15} /> Cabut Posisi</Button>
          </> : <Button variant="custom" className="md-btn md-btn--primary" onClick={() => edit()}><UserPlus size={15} /> Tetapkan</Button>}
        </div>
      </article>;
    })}
    </div>
    {editor.dialog && <AssignmentDialog {...editor} />}
  </>;
}
