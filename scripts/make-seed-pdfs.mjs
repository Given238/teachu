// Generates the demo PDFs referenced by supabase/seed.sql (resources.file_path = demo/...).
// Run: node scripts/make-seed-pdfs.mjs   -> writes supabase/seed-files/demo/*.pdf
// Plain one-page PDFs (Helvetica, ASCII text only), no dependencies.

import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'supabase', 'seed-files', 'demo')

const DOCS = [
  {
    file: 'ringkasan-fungsi-kuadrat.pdf',
    title: 'Ringkasan Fungsi Kuadrat',
    sub: 'Matematika - Kelas 10 - Materi',
    lines: [
      'Bentuk umum: f(x) = ax^2 + bx + c, dengan a tidak sama dengan 0.',
      '- a > 0: grafik terbuka ke atas (punya titik minimum).',
      '- a < 0: grafik terbuka ke bawah (punya titik maksimum).',
      '',
      'Titik puncak',
      '- Sumbu simetri: x = -b / 2a',
      '- Nilai puncak: y = f(-b / 2a) = -D / 4a, dengan D = b^2 - 4ac',
      '',
      'Langkah menggambar grafik',
      '1. Cari titik potong sumbu x (akar-akar f(x) = 0), kalau ada.',
      '2. Cari titik potong sumbu y: (0, c).',
      '3. Cari sumbu simetri dan titik puncak.',
      '4. Hubungkan titik-titiknya jadi parabola yang mulus.',
      '',
      'Contoh: f(x) = x^2 - 4x + 3',
      'Akar: x = 1 dan x = 3. Potong sumbu y: (0, 3).',
      'Sumbu simetri x = 2, titik puncak (2, -1).',
    ],
  },
  {
    file: 'persamaan-kuadrat.pdf',
    title: 'Persamaan Kuadrat Lengkap',
    sub: 'Matematika - Kelas 10 - Materi',
    lines: [
      'Bentuk umum: ax^2 + bx + c = 0',
      '',
      '1. Faktorisasi',
      '   x^2 - 5x + 6 = 0  ->  (x - 2)(x - 3) = 0  ->  x = 2 atau x = 3',
      '',
      '2. Melengkapkan kuadrat sempurna',
      '   x^2 + 6x + 5 = 0  ->  (x + 3)^2 = 4  ->  x = -1 atau x = -5',
      '',
      '3. Rumus ABC',
      '   x = (-b +/- akar(b^2 - 4ac)) / 2a',
      '',
      'Diskriminan D = b^2 - 4ac',
      '- D > 0: dua akar real berbeda',
      '- D = 0: dua akar real kembar',
      '- D < 0: tidak punya akar real',
      '',
      'Tips: tulis dulu nilai a, b, c lengkap dengan tandanya sebelum',
      'masuk ke rumus ABC, biar tandanya nggak ketuker.',
    ],
  },
  {
    file: 'sistem-pencernaan.pdf',
    title: 'Peta Konsep Sistem Pencernaan',
    sub: 'Biologi - Kelas 8 - Materi',
    lines: [
      'Urutan saluran pencernaan',
      'Mulut -> kerongkongan -> lambung -> usus halus -> usus besar -> anus',
      '',
      'Pencernaan mekanik: makanan dihancurkan secara fisik',
      '(dikunyah gigi, diremas otot lambung).',
      'Pencernaan kimiawi: makanan diurai oleh enzim.',
      '',
      'Enzim penting',
      '- Amilase (mulut): amilum -> maltosa',
      '- Pepsin (lambung): protein -> pepton',
      '- HCl (lambung): membunuh kuman, mengaktifkan pepsinogen',
      '- Lipase (pankreas): lemak -> asam lemak + gliserol',
      '- Tripsin (pankreas): pepton -> asam amino',
      '',
      'Kelenjar pencernaan: kelenjar ludah, hati (empedu), pankreas.',
      'Penyerapan sari makanan terjadi di usus halus (vili).',
      'Usus besar menyerap air dan membentuk feses.',
    ],
  },
  {
    file: 'cheat-sheet-python.pdf',
    title: 'Cheat Sheet Python Dasar',
    sub: 'Programming - Kelas 10 - Materi',
    lines: [
      'Variabel',
      '   nama = "Budi"      umur = 15      tinggi = 1.62      lulus = True',
      '',
      'Tipe data: int, float, str, bool. Cek dengan type(x).',
      '',
      'Input & output',
      '   nama = input("Siapa namamu? ")',
      '   umur = int(input("Umur? "))',
      '   print("Halo", nama)',
      '',
      'Operator',
      '   + - * /   // (bagi bulat)   % (sisa bagi)   ** (pangkat)',
      '',
      'Ingat: = untuk mengisi variabel, == untuk membandingkan.',
      '',
      'Kondisi',
      '   if nilai >= 75:',
      '       print("Tuntas")',
      '   else:',
      '       print("Remedial")',
    ],
  },
  {
    file: 'pts-matematika-2025.pdf',
    title: 'PTS Ganjil Matematika 2025',
    sub: 'Matematika - Kelas 10 - Past paper (soal latihan contoh)',
    lines: [
      'Kerjakan soal berikut. Waktu: 90 menit.',
      '',
      '1. Tentukan himpunan penyelesaian dari 2x - 7 = 3x + 4.',
      '2. Tentukan nilai x yang memenuhi |x - 3| = 5.',
      '3. Selesaikan sistem persamaan: x + y = 10 dan 2x - y = 5.',
      '4. Tentukan akar-akar dari x^2 - 7x + 12 = 0.',
      '5. Harga 3 buku dan 2 pensil Rp27.000, sedangkan 2 buku dan',
      '   1 pensil Rp17.000. Berapa harga 1 buku?',
      '6. Tentukan sumbu simetri grafik f(x) = x^2 + 6x - 1.',
      '7. Tentukan diskriminan dari 2x^2 - 3x + 5 = 0 dan jenis akarnya.',
      '',
      'Kunci singkat',
      '1. x = -11   2. x = 8 atau x = -2   3. x = 5, y = 5',
      '4. x = 3 atau x = 4   5. Rp7.000   6. x = -3   7. D = -31 (tidak real)',
    ],
  },
  {
    file: 'pas-biologi-2025.pdf',
    title: 'PAS Ganjil Biologi 2025',
    sub: 'Biologi - Kelas 8 - Past paper (soal latihan contoh)',
    lines: [
      'Pilih jawaban yang paling tepat.',
      '',
      '1. Enzim yang mengubah amilum menjadi maltosa adalah ...',
      '   a. pepsin   b. amilase   c. lipase   d. tripsin',
      '2. Penyerapan sari makanan terutama terjadi di ...',
      '   a. lambung   b. usus besar   c. usus halus   d. kerongkongan',
      '3. Tulang yang berbentuk pipa disebut tulang ...',
      '   a. pipa   b. pipih   c. pendek   d. rawan',
      '4. Sendi pada lutut termasuk sendi ...',
      '   a. putar   b. engsel   c. peluru   d. pelana',
      '5. Gerak peristaltik terjadi pada ...',
      '   a. mulut   b. kerongkongan   c. hidung   d. paru-paru',
      '',
      'Kunci: 1b  2c  3a  4b  5b',
    ],
  },
  {
    file: 'latihan-fungsi-kuadrat.pdf',
    title: '20 Soal Fungsi Kuadrat',
    sub: 'Matematika - Kelas 10 - Latihan soal',
    lines: [
      'Untuk setiap fungsi, tentukan: akar-akar, titik potong sumbu y,',
      'sumbu simetri, dan titik puncak.',
      '',
      ' 1. f(x) = x^2 - 6x + 8         11. f(x) = x^2 - 9',
      ' 2. f(x) = x^2 + 2x - 3         12. f(x) = -x^2 + 4',
      ' 3. f(x) = x^2 - 4x + 4         13. f(x) = 2x^2 - 8x',
      ' 4. f(x) = -x^2 + 2x + 8        14. f(x) = x^2 + 4x + 5',
      ' 5. f(x) = 2x^2 - 4x - 6        15. f(x) = -2x^2 + 8x - 6',
      ' 6. f(x) = x^2 - 2x - 15        16. f(x) = x^2 - x - 2',
      ' 7. f(x) = -x^2 - 4x + 5        17. f(x) = 3x^2 - 12',
      ' 8. f(x) = x^2 + 8x + 12        18. f(x) = x^2 + 6x + 9',
      ' 9. f(x) = 2x^2 + 3x - 2        19. f(x) = -x^2 + 6x - 9',
      '10. f(x) = x^2 - 10x + 21       20. f(x) = 4x^2 - 4x + 1',
      '',
      'Tantangan: gambar grafik nomor 1, 4, dan 14 di kertas berpetak.',
    ],
  },
  {
    file: 'latihan-if-else.pdf',
    title: 'Latihan Logika If-Else',
    sub: 'Programming - Kelas 7 - Latihan soal',
    lines: [
      'Bisa dikerjakan di Scratch atau Python.',
      '',
      '1. Minta pengguna memasukkan angka. Tampilkan "Genap" atau "Ganjil".',
      '2. Minta nilai ujian. Tampilkan "Tuntas" kalau nilai >= 75,',
      '   selain itu "Remedial".',
      '3. Minta suhu (Celcius). Tampilkan "Dingin" (< 20), "Sejuk" (20-27),',
      '   atau "Panas" (> 27).',
      '4. Game tebak angka: komputer menyimpan angka 7. Pengguna menebak,',
      '   program menjawab "Terlalu kecil", "Terlalu besar", atau "Benar!".',
      '5. Tambahkan skor ke game nomor 4: skor mulai dari 10,',
      '   berkurang 1 setiap tebakan salah.',
      '',
      'Operator perbandingan: <  >  <=  >=  ==  !=',
      'Gabungkan kondisi dengan and / or.',
    ],
  },
]

const esc = (s) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')

function pdf({ title, sub, lines }) {
  // A4: 595 x 842 pt
  const ops = [
    '0.722 0.153 0.494 rg 0 782 595 60 re f', // pink header band
    'BT /F2 22 Tf 1 1 1 rg 48 802 Td (' + esc(title) + ') Tj ET',
    'BT /F1 11 Tf 0.35 0.28 0.32 rg 48 758 Td (' + esc(sub) + ") Tj ET",
    'BT /F1 12 Tf 0.165 0.102 0.141 rg 16 TL 48 722 Td',
    ...lines.map((l, i) => (i === 0 ? '' : 'T* ') + '(' + esc(l) + ') Tj'),
    'ET',
    "BT /F1 9 Tf 0.45 0.4 0.43 rg 48 40 Td (teach'u - bimbel oleh pelajar, untuk pelajar - file demo) Tj ET",
  ].join('\n')

  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    `<< /Length ${Buffer.byteLength(ops, 'latin1')} >>\nstream\n${ops}\nendstream`,
    `<< /Title (${esc(title)}) /Producer (teach'u seed) >>`,
  ]

  let out = '%PDF-1.4\n'
  const offsets = []
  objects.forEach((body, i) => {
    offsets.push(Buffer.byteLength(out, 'latin1'))
    out += `${i + 1} 0 obj\n${body}\nendobj\n`
  })
  const xref = Buffer.byteLength(out, 'latin1')
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  out += offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')
  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 7 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  return Buffer.from(out, 'latin1')
}

mkdirSync(outDir, { recursive: true })
for (const d of DOCS) {
  const bytes = pdf(d)
  writeFileSync(join(outDir, d.file), bytes)
  console.log(`${d.file.padEnd(34)} ${bytes.length} bytes`)
}
