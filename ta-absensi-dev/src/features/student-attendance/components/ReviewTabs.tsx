import { RouteTabs } from '@/components/ui/RouteTabs';

export const ReviewTabs = () => (
  <RouteTabs label="Jenis pengajuan" tabs={[{ to: '/tinjau-izin', label: 'Izin/Sakit' }, { to: '/tinjau-dispensasi', label: 'Dispensasi' }]} />
);
