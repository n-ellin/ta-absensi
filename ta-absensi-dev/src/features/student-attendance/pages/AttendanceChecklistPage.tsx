import { useSearchParams } from 'react-router-dom';
import { AttendanceChecklist } from '../components/AttendanceChecklist';

export default function AttendanceChecklistPage() {
  const [search] = useSearchParams();
  return <AttendanceChecklist mode={search.get('mode') === 'fallback' ? 'fallback' : 'guru'} />;
}
