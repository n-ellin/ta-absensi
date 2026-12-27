import { useId, useState, type ReactNode } from 'react';
import { Camera, FileText, Image, Upload } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ErrorText } from '@/components/ui/ErrorText';
import { EVIDENCE_ACCEPT } from '../schemas/evidenceSchema';
import './EvidenceField.css';

type Props = { label?: string; file?: File; onChange: (file?: File) => void; error?: string };

/** Kotak unggah bukti: seret file atau pilih dari komputer; di HP pilih dari kamera atau galeri. */
export function EvidenceField({ label = 'Bukti', file, onChange, error }: Props) {
  const id = useId();
  const [dragging, setDragging] = useState(false);

  const picker = (label: string, icon: ReactNode, className: string, camera = false) => (
    <label className={`evidence__pick ${className}`}>
      {icon} {label}
      <input
        type="file"
        className="visually-hidden"
        aria-describedby={`${id}-hint`}
        aria-invalid={!!error}
        accept={camera ? 'image/jpeg,image/png,image/webp' : EVIDENCE_ACCEPT}
        capture={camera ? 'environment' : undefined}
        onChange={(e) => {
          const picked = e.target.files?.[0];
          // Dikosongkan supaya file yang sama bisa dipilih lagi setelah dihapus.
          e.target.value = '';
          if (picked) onChange(picked);
        }}
      />
    </label>
  );

  return (
    <div className="ui-field" role="group" aria-labelledby={id}>
      <span id={id} className="ui-field__label">{label}<span className="ui-field__required" aria-hidden="true">*</span></span>
      <div
        className={`evidence${dragging ? ' is-dragging' : ''}${error ? ' is-invalid' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const dropped = e.dataTransfer.files[0];
          if (dropped) onChange(dropped);
        }}
      >
        {file ? (
          <>
            <FileText size={24} aria-hidden="true" />
            <strong className="evidence__name">{file.name}</strong>
          </>
        ) : (
          <>
            <Upload size={24} className="d-none d-md-block" aria-hidden="true" />
            <Camera size={24} className="d-md-none" aria-hidden="true" />
            <strong className="d-none d-md-block">Seret file ke sini atau pilih dari komputer</strong>
            <strong className="d-md-none">Ambil foto surat atau pilih dari galeri</strong>
          </>
        )}
        <div className="d-flex flex-wrap justify-content-center gap-2">
          {picker(file ? 'Ganti File' : 'Pilih File dari Komputer', <Upload size={14} />, 'd-none d-md-inline-flex')}
          {picker('Kamera', <Camera size={14} />, 'd-inline-flex d-md-none', true)}
          {picker('Galeri', <Image size={14} />, 'd-inline-flex d-md-none')}
          {file && <Button variant="custom" type="button" className="evidence__pick d-inline-flex" onClick={() => onChange(undefined)}>Hapus</Button>}
        </div>
      </div>
      {error ? <ErrorText id={`${id}-hint`} message={error} /> : <p id={`${id}-hint`} className="ui-field__help">JPG, PNG, WEBP, atau PDF, maksimal 5 MB</p>}
    </div>
  );
}
