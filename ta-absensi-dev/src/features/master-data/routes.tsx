import type { RouteObject } from "react-router-dom";
import { Guard, MasterDetail } from "./components/common";
import { SiswaDetail, SiswaList } from "./pages/Siswa";
import { GuruForm, GuruList } from "./pages/Guru";
import { KelasDetail, KelasDiajar, KelasForm, KelasList, SiswaKelasSaya } from "./pages/Kelas";
import { MapelForm, MapelList, MapelSaya } from "./pages/Mapel";
import { TahunAjaranForm, TahunAjaranList } from "./pages/TahunAjaran";

const routes: RouteObject[] = [
  // Siswa (Admin & Waka Kurikulum edit; Waka Kesiswaan lihat-saja)
  {
    element: <Guard allow={["admin", "waka_kurikulum", "waka_kesiswaan"]} />,
    children: [
      { path: "/data-master/siswa", element: <SiswaList /> },
      { path: "/data-master/siswa/:id", element: <MasterDetail entity="siswa"><SiswaDetail edit={false} /></MasterDetail> },
    ],
  },
  {
    element: <Guard allow={["admin", "waka_kurikulum"]} />,
    children: [
      { path: "/data-master/siswa/:id/ubah", element: <MasterDetail entity="siswa"><SiswaDetail edit /></MasterDetail> },
      { path: "/data-master/guru", element: <GuruList /> },
      { path: "/data-master/guru/tambah", element: <GuruForm /> },
      { path: "/data-master/guru/:id/ubah", element: <MasterDetail entity="guru"><GuruForm /></MasterDetail> },
      { path: "/data-master/kelas/tambah", element: <KelasForm /> },
      { path: "/data-master/kelas/:id/ubah", element: <MasterDetail entity="kelas"><KelasForm /></MasterDetail> },
      { path: "/data-master/mata-pelajaran", element: <MapelList /> },
      { path: "/data-master/mata-pelajaran/tambah", element: <MapelForm /> },
      { path: "/data-master/mata-pelajaran/:id/ubah", element: <MasterDetail entity="mapel"><MapelForm /></MasterDetail> },
      { path: "/data-master/mapel", element: <MapelList /> },
      { path: "/data-master/mapel/tambah", element: <MapelForm /> },
      { path: "/data-master/mapel/:id/ubah", element: <MasterDetail entity="mapel"><MapelForm /></MasterDetail> },
    ],
  },
  // Kelas lihat (Admin, Waka Kurikulum, Waka Kesiswaan)
  {
    element: <Guard allow={["admin", "waka_kurikulum", "waka_kesiswaan"]} />,
    children: [
      { path: "/data-master/kelas", element: <KelasList /> },
      { path: "/data-master/kelas/:id", element: <MasterDetail entity="kelas"><KelasDetail /></MasterDetail> },
    ],
  },
  // Tahun Ajaran (Admin penuh; Waka Kurikulum lihat-saja)
  {
    element: <Guard allow={["admin", "waka_kurikulum"]} />,
    children: [{ path: "/data-master/tahun-ajaran", element: <TahunAjaranList /> }],
  },
  {
    element: <Guard allow={["admin"]} message="Penambahan, pengubahan, dan penghapusan Tahun Ajaran manual hanya dapat diakses oleh Admin." />,
    children: [
      { path: "/data-master/tahun-ajaran/tambah", element: <TahunAjaranForm /> },
      { path: "/data-master/tahun-ajaran/:id/ubah", element: <MasterDetail entity="tahun"><TahunAjaranForm /></MasterDetail> },
    ],
  },
  // Guru Mapel
  {
    element: <Guard allow={["guru_mapel"]} />,
    children: [
      { path: "/kelas-diajar", element: <KelasDiajar /> },
      { path: "/kelas-diajar/:id", element: <MasterDetail entity="kelas"><KelasDetail hideStudents backTo="/kelas-diajar" /></MasterDetail> },
      { path: "/mata-pelajaran", element: <MapelSaya /> },
      { path: "/mapel-saya", element: <MapelSaya /> },
    ],
  },
  // Wali Kelas & Siswa
  {
    element: <Guard allow={["wali_kelas"]} />,
    children: [{ path: "/kelas-saya/siswa", element: <SiswaKelasSaya /> }],
  },
];

export default routes;
