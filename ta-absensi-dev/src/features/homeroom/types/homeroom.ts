export const positions = ["Ketua Kelas", "Wakil Ketua Kelas", "Sekretaris 1", "Sekretaris 2"] as const;
export type Position = typeof positions[number];

export interface Candidate {
  id: string;
  nama: string;
  detail: string;
}

export interface Assignment {
  title: string;
  position?: Position;
  current?: string | null;
  remove?: boolean;
  candidates: Candidate[];
  save: (id: string | null) => void | Promise<void>;
}
