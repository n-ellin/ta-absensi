import { Button } from "@/components/ui/Button";
import { Crown, Pencil, Shield, UserMinus, UserPlus } from "lucide-react";
import type { Siswa } from "@/features/master-data/data/store";
import { positions } from "../types/homeroom";
import { assignOfficer, positionOf } from "../services/homeroomService";
import { useAssignment } from "../hooks/useHomeroom";
import { AssignmentDialog } from "./AssignmentDialog";
import { Person } from "./Shared";

export function Officers({ members }: { members: Siswa[] }) {
  const editor = useAssignment();
  return <div className="hr-grid">
    {positions.map((position, index) => {
      const Icon = [Crown, Shield, Pencil, Pencil][index];
      const holder = members.find(s => positionOf(s) === position);
      const edit = (remove = false) => editor.open({
        title: position, position, current: holder?.nama, remove,
        candidates: members.filter(s => s.aktif).map(s => ({ ...s, detail: "NISN " + s.nisn })),
        save: id => assignOfficer(position, id),
      });
      return <article className="hr-box hr-officer" key={position}>
        <div className="hr-line">
          <Icon size={19} /><div><b>{position}</b><small>Posisi Siswa Inti</small></div>
          <span className={"ms-auto hr-pill" + (holder ? " hr-ok" : "")}>{holder ? "Terisi" : "Kosong"}</span>
        </div>
        <div key={holder?.id} className="hr-selected hr-enter">
          {holder ? <Person name={holder.nama} detail={"NISN " + holder.nisn} /> : "Belum ditetapkan"}
        </div>
        <div className="hr-line">
          {holder ? <>
            <Button variant="custom" className="md-btn md-btn--outline" onClick={() => edit()}><Pencil size={15} /> Ubah</Button>
            <Button variant="custom" className="md-btn md-btn--soft-danger" onClick={() => edit(true)}><UserMinus size={15} /> Cabut Posisi</Button>
          </> : <Button variant="custom" className="md-btn md-btn--primary" onClick={() => edit()}><UserPlus size={15} /> Tetapkan</Button>}
        </div>
      </article>;
    })}
    {editor.dialog && <AssignmentDialog {...editor} />}
  </div>;
}
