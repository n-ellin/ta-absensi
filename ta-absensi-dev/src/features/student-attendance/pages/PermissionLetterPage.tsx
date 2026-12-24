import { useSessionRoles } from '@/core/dummy/session';
import { PermissionLetterList } from '../components/PermissionLetterList';
import { PermissionLetterUpload } from '../components/PermissionLetterUpload';
import { canUploadPermissionLetter } from '../utils/roles';

export default function PermissionLetterPage() {
  return useSessionRoles().some(canUploadPermissionLetter) ? <PermissionLetterUpload /> : <PermissionLetterList />;
}
