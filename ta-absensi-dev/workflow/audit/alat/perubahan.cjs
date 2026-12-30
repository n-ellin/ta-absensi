// Menyusun audit/PERUBAHAN.md dari laporan section + riwayat commit. Jalankan ulang setelah tiap section.
const fs=require('fs'),{execFileSync}=require('child_process');
const EXTRA={'01':['508ed8a']};
const sec=(t,h)=>{const L=t.split(/\r?\n/),a=L.findIndex(l=>l.startsWith(h));if(a<0)return '';let b=L.findIndex((l,i)=>i>a&&l.startsWith('## '));return L.slice(a+1,b<0?undefined:b).join('\n').trim()};
const log=(...a)=>execFileSync('git',['log','--reverse','--format=%h|%ad|%s','--date=format:%d %b %H.%M',...a],{encoding:'utf8'}).trim().split('\n').filter(Boolean);
const files=fs.readdirSync('audit/sections').filter(f=>/^section-\d\d\.md$/.test(f)).sort();
let toc=[],body=[];
for(const f of files){const n=f.slice(8,10),t=fs.readFileSync('audit/sections/'+f,'utf8'),name=t.split(/\r?\n/)[0].replace(/^# Section \d\d: /,'').trim();
 const c=sec(t,'## C. Perubahan kode');if(!c)throw new Error('bagian C kosong: '+f);
 const commits=[...(EXTRA[n]||[]).flatMap(h=>log('-1',h)),...log('--','audit/sections/'+f)];
 toc.push(`| ${n} | ${name} | ${commits.length} | [laporan](sections/${f}) |`);
 body.push(`## Section ${n}: ${name}\n\n**Commit**\n\n${commits.map(x=>{const[h,d,...s]=x.split('|');return `- \`${h}\` ${s.join('|')} (${d})`}).join('\n')||'- belum di-commit'}\n\n**File yang diubah**\n\n${c}\n`);
 const fig=sec(t,'## F. Perubahan Figma');if(fig)body.push(`**Perubahan di Figma**\n\n${fig}\n`);
 const al=sec(t,'## F. Alert danger');if(al)body.push(`**Alert danger**\n\n${al}\n`);}
fs.writeFileSync('audit/PERUBAHAN.md',`# Daftar perubahan audit Figma

Semua perubahan dari tiap section dalam satu file. Diperbarui setiap section selesai. Temuan dan pertanyaan lengkap ada di laporan masing-masing section. Data yang belum dikirim backend: [KEKURANGAN-BE.md](KEKURANGAN-BE.md).

| Section | Nama | Jumlah commit | Rincian |
|---|---|---|---|
${toc.join('\n')}

## Berlaku untuk semua section

- \`src/components/\` dan \`src/styles/\` tidak diubah, kecuali gaya Alert \`danger\` di \`src/components/ui/fields.css\` dan lebar modal di \`src/components/ui/Modal/Modal.css\` (\`7ea539c\`). Komponen baru: \`NotePopover\` dan \`FilterSheet\`.
- Langkah foundation (\`1270dd0\`) sudah dibatalkan seluruhnya di \`b54cfa2\`: komponen di kode menjadi acuan.

${body.join('\n')}`);
console.log(files.length+' section');
