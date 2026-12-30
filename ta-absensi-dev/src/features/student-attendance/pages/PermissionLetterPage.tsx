import { useSessionRoles } from '@/core/session';
import { PermissionLetterList } from '../components/PermissionLetterList';
import { PermissionLetterUpload } from '../components/PermissionLetterUpload';
import { canUploadPermissionLetter } from '../utils/roles';

export default function PermissionLetterPage() {
  return useSessionRoles().some(canUploadPermissionLetter) ? <PermissionLetterUpload type="pulang_tatib" /> : <PermissionLetterList />;
}
