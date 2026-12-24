export const positions = ["Ketua Kelas", "Wakil Ketua Kelas", "Sekretaris 1", "Sekretaris 2"] as const;
export type Position = typeof positions[number];

export interface Candidate {
  id: string;
  nama: string;
  detail: string;
}

export interface Assignment {
  /** "Wali Kelas" atau nama posisi Siswa Inti. */
  title: string;
  /** Diisi untuk penugasan Wali Kelas. */
  kelas?: string;
  holder?: Candidate;
  remove?: boolean;
  /** Kosong berarti calon dicari dari akun staf di server. */
  candidates?: Candidate[];
  save: (pick: Candidate | null) => Promise<void>;
  /** Muat ulang data saat server menolak karena data di layar sudah basi. */
  reload: () => void;
}
