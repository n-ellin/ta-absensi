import type { RouteObject } from "react-router-dom";
import { Guard } from "./components/common";
import { SiswaDetail, SiswaList } from "./pages/Siswa";
import { GuruForm, GuruList } from "./pages/Guru";
import { KelasDetail, KelasDiajar, KelasForm, KelasList, KelasSaya, SiswaKelasSaya } from "./pages/Kelas";
import { MapelForm, MapelList, MapelSaya } from "./pages/Mapel";
import { TahunAjaranForm, TahunAjaranList } from "./pages/TahunAjaran";

const routes: RouteObject[] = [
  // Siswa (Admin & Waka Kurikulum edit; Waka Kesiswaan lihat-saja)
  {
    element: <Guard allow={["admin", "waka_kurikulum", "waka_kesiswaan"]} />,
    children: [
      { path: "/data-master/siswa", element: <SiswaList /> },
      { path: "/data-master/siswa/:id", element: <SiswaDetail edit={false} /> },
    ],
  },
  {
    element: <Guard allow={["admin", "waka_kurikulum"]} />,
    children: [
      { path: "/data-master/siswa/:id/ubah", element: <SiswaDetail edit /> },
      { path: "/data-master/guru", element: <GuruList /> },
      { path: "/data-master/guru/tambah", element: <GuruForm /> },
      { path: "/data-master/guru/:id/ubah", element: <GuruForm /> },
      { path: "/data-master/kelas/tambah", element: <KelasForm /> },
      { path: "/data-master/kelas/:id/ubah", element: <KelasForm /> },
      { path: "/data-master/mata-pelajaran", element: <MapelList /> },
      { path: "/data-master/mata-pelajaran/tambah", element: <MapelForm /> },
      { path: "/data-master/mata-pelajaran/:id/ubah", element: <MapelForm /> },
      { path: "/data-master/mapel", element: <MapelList /> },
      { path: "/data-master/mapel/tambah", element: <MapelForm /> },
      { path: "/data-master/mapel/:id/ubah", element: <MapelForm /> },
    ],
  },
  // Kelas lihat (Admin, Waka Kurikulum, Waka Kesiswaan)
  {
    element: <Guard allow={["admin", "waka_kurikulum", "waka_kesiswaan"]} />,
    children: [
      { path: "/data-master/kelas", element: <KelasList /> },
      { path: "/data-master/kelas/:id", element: <KelasDetail /> },
    ],
  },
  // Tahun Ajaran (Admin penuh; Waka Kurikulum lihat-saja)
  {
    element: <Guard allow={["admin", "waka_kurikulum"]} />,
    children: [{ path: "/data-master/tahun-ajaran", element: <TahunAjaranList /> }],
  },
  {
    element: <Guard allow={["admin"]} message="Hanya Admin yang dapat menambah atau mengubah Tahun Ajaran secara manual." />,
    children: [
      { path: "/data-master/tahun-ajaran/tambah", element: <TahunAjaranForm /> },
      { path: "/data-master/tahun-ajaran/:id/ubah", element: <TahunAjaranForm /> },
    ],
  },
  // Guru Mapel
  {
    element: <Guard allow={["guru_mapel"]} />,
    children: [
      { path: "/kelas-diajar", element: <KelasDiajar /> },
      { path: "/kelas-diajar/:id", element: <KelasDetail hideStudents backTo="/kelas-diajar" /> },
      { path: "/mata-pelajaran", element: <MapelSaya /> },
      { path: "/mapel-saya", element: <MapelSaya /> },
    ],
  },
  // Wali Kelas & Siswa
  {
    element: <Guard allow={["wali_kelas"]} />,
    children: [{ path: "/kelas-saya/siswa", element: <SiswaKelasSaya /> }],
  },
  {
    element: <Guard allow={["wali_kelas", "siswa_inti", "siswa"]} />,
    children: [
      { path: "/kelas", element: <KelasSaya /> },
      { path: "/kelas-saya", element: <KelasSaya /> },
    ],
  },
];

export default routes;
