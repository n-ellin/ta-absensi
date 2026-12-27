import { PRD_REVISI } from '@/core/prdRevisi';
import { DispensationForm } from '../components/DispensationForm';
import { PermissionLetterUpload } from '../components/PermissionLetterUpload';

export default function DispensationSubmitPage() {
  return PRD_REVISI ? <DispensationForm /> : <PermissionLetterUpload type="dispensasi" />;
}
