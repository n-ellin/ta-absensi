import { DispensationHistory, MyDispensations } from '../components/DispensationHistory';
import { useDispensationHistory } from '../hooks/useDispensations';

export default function DispensationHistoryPage() {
  const page = useDispensationHistory();
  return page.own ? <MyDispensations page={page} /> : <DispensationHistory page={page} />;
}
