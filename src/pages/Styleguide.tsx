import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Button, ButtonLink } from '../components/Button'
import { Card, GumroadCard } from '../components/Card'
import { SelectField, TextAreaField, TextField } from '../components/Field'
import { Logo } from '../components/Logo'
import { Mascot, type MascotMood } from '../components/Mascot'
import { Chip, Pill } from '../components/Pill'
import { PriceTag } from '../components/PriceTag'
import { SocialButtons } from '../components/SocialButtons'
import { StatTile } from '../components/StatTile'
import { SubjectCard } from '../components/SubjectCard'
import { SubjectTag } from '../components/SubjectTag'
import { SUBJECTS } from '../lib/subjects'
import { usePageMeta } from '../lib/usePageMeta'

const SWATCHES: { group: string; items: [string, string][] }[] = [
  {
    group: 'Dasar',
    items: [
      ['Cream bg', '#FFF8EE'],
      ['Ink', '#2A1A24'],
      ['Muted', '#5A4752'],
      ['Muted 2', '#4A3A44'],
      ['Border', '#F1DCCB'],
      ['Light pink', '#FFE4F2'],
      ['Primary', '#B8277E'],
      ['Primary shadow', '#7A1450'],
      ['Link', '#A01F6C'],
    ],
  },
  {
    group: 'Warna logo',
    items: [
      ['Merah · Matematika', '#EF4B4B'],
      ['Kuning · Ujian', '#EDD33A'],
      ['Hijau · Biologi', '#6BD81E'],
      ['Biru · Programming', '#52BBEA'],
      ['Ungu · aksen', '#BE6FE0'],
      ['Pink · aksen', '#EC64B8'],
    ],
  },
  {
    group: 'Tint tag',
    items: [
      ['Merah', '#FFC9C9'],
      ['Biru', '#C4E9FA'],
      ['Hijau', '#D3F5B8'],
      ['Ungu', '#E9D3F5'],
      ['Ujian', '#FDF1A8'],
    ],
  },
]

const MOODS: { mood: MascotMood; title: string; note: string; bg: string }[] = [
  { mood: 'idle', title: 'Santai (idle)', note: 'Naik-turun pelan. Hover buat goyang.', bg: '#FFE4F2' },
  { mood: 'jump', title: 'Lompat', note: 'Nilai naik, streak tercapai, sesi selesai.', bg: '#EEFBE3' },
  { mood: 'wiggle', title: 'Goyang (hover)', note: 'Diam, goyang saat di-hover.', bg: '#F4ECFB' },
  { mood: 'shake', title: 'Gemetar', note: 'Countdown ujian H-3 ke bawah.', bg: '#FFF6D6' },
]

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="flex flex-col gap-4">
      <h2 id={`${id}-h`} className="m-0 font-heading text-2xl font-semibold">
        {title}
      </h2>
      {children}
    </section>
  )
}

export default function Styleguide() {
  usePageMeta('Styleguide')
  const [chip, setChip] = useState('Semua')
  const [tab, setTab] = useState('Materi PDF')

  return (
    <div className="min-h-screen bg-cream font-body text-ink">
      <header className="border-b-2 border-ink bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-8 py-5">
          <Logo height={40} />
          <nav aria-label="Pratinjau layout" className="flex flex-wrap gap-4 font-bold">
            <Link to="/">PublicLayout</Link>
            <Link to="/tutors">PublicLayout (slim)</Link>
            <Link to="/app">AppLayout</Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto flex max-w-[1200px] flex-col gap-14 px-8 pt-10 pb-20">
        <div className="flex flex-col gap-2">
          <h1 className="m-0 font-heading text-[40px] font-bold">Styleguide teach'u</h1>
          <p className="m-0 max-w-[640px] text-[17px] text-muted">
            Semua komponen di satu halaman, buat dicek bareng mockup. Seru, santai, tapi tetap rapi.
          </p>
        </div>

        <Section id="warna" title="Warna">
          {SWATCHES.map((g) => (
            <div key={g.group} className="flex flex-col gap-2">
              <h3 className="m-0 text-sm font-extrabold text-muted">{g.group}</h3>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-3">
                {g.items.map(([name, hex]) => (
                  <div key={hex + name} className="flex flex-col gap-1.5">
                    <div className="h-14 rounded-2xl border border-line" style={{ background: hex }} />
                    <strong className="text-sm">{name}</strong>
                    <span className="text-[13px] text-muted-2">{hex}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </Section>

        <Section id="tipografi" title="Tipografi">
          <Card className="flex flex-col gap-3 p-6">
            <span className="font-heading text-[60px] leading-[1.05] font-bold">Fredoka 700 · 60</span>
            <span className="font-heading text-[38px] font-bold">Fredoka 700 · 38 (judul section)</span>
            <span className="font-heading text-[28px] font-semibold">Fredoka 600 · 28 (judul halaman app)</span>
            <span className="font-heading text-[17px] font-semibold">Fredoka 600 · 17 (judul panel)</span>
            <p className="m-0 text-[19px] leading-[1.6] text-muted">
              Nunito 400 · 19. Belajarnya santai, progresnya serius. Tutor sebaya yang ngerti cara kamu belajar.
            </p>
            <p className="m-0 font-semibold">Nunito 600 · label form dan teks kecil</p>
            <p className="m-0 font-bold">Nunito 700 · navigasi</p>
            <p className="m-0 font-extrabold">Nunito 800 · tombol dan tag</p>
            <p className="m-0">
              Ini <a href="#tipografi">link biasa</a> dengan warna #A01F6C.
            </p>
          </Card>
        </Section>

        <Section id="tombol" title="Button">
          <div className="flex flex-wrap items-center gap-3.5">
            <Button>Gas belajar!</Button>
            <Button variant="outline">Lihat contoh dashboard</Button>
            <Button variant="ghost">Nanti aja</Button>
            <Button variant="dark">Unggah</Button>
            <Button disabled>Nonaktif</Button>
          </div>
          <div className="flex flex-wrap items-center gap-3.5">
            <ButtonLink to="/tutors" size="lg">
              Cari tutor
            </ButtonLink>
            <ButtonLink to="/app" variant="outline" size="lg">
              Lihat contoh dashboard
            </ButtonLink>
          </div>
          <p className="m-0 text-sm text-muted">
            Klik dan tahan tombol primary/outline: turun 2px. Tekan Tab buat lihat focus ring.
          </p>
        </Section>

        <Section id="kartu" title="Card & GumroadCard">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
            <Card className="flex flex-col gap-2 p-5">
              <h3 className="m-0 font-heading text-[17px] font-semibold">Card · 22px · border tipis</h3>
              <span className="text-muted">Dipakai buat panel di dashboard.</span>
            </Card>
            <Card radius="lg" border="thick" className="flex flex-col gap-2 p-6">
              <h3 className="m-0 font-heading text-[17px] font-semibold">Card · 28px · border tebal</h3>
              <span className="text-muted">Banner profil dashboard.</span>
            </Card>
            <Card border="none" radius="md" className="flex flex-col gap-2 p-[22px]">
              <span className="flex size-11 items-center justify-center rounded-full bg-brand-red font-heading text-[22px] font-bold">
                1
              </span>
              <strong className="text-lg">Pilih tutor</strong>
              <span className="leading-normal text-muted">Card tanpa border, langkah "Cara kerja".</span>
            </Card>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-6">
            <GumroadCard to="/tutors/1">
              <div className="flex h-[200px] items-center justify-center border-b-2 border-ink bg-tint-red font-extrabold">
                [FOTO TUTOR]
              </div>
              <div className="flex flex-1 flex-col gap-2 px-[18px] py-4">
                <strong className="font-heading text-[21px] font-semibold">[Nama Tutor]</strong>
                <span className="text-muted-2">Kelas X–XI · Online &amp; onsite</span>
                <span className="flex flex-wrap gap-1.5">
                  <SubjectTag name="Matematika" />
                  <SubjectTag name="Programming" />
                </span>
              </div>
              <div className="flex items-center justify-between border-t-2 border-ink px-[18px] py-3">
                <PriceTag>Rp 35rb+</PriceTag>
                <span className="font-extrabold text-link underline">Lihat jadwal</span>
              </div>
            </GumroadCard>
            <GumroadCard raised className="p-[22px]">
              <PriceTag size="lg">Rp 35.000</PriceTag>
              <span className="mt-1.5 font-bold text-muted">per sesi · GumroadCard raised</span>
            </GumroadCard>
          </div>
        </Section>

        <Section id="pill" title="Pill & Chip">
          <div className="flex flex-wrap items-center gap-2">
            <Pill bg="#EDD33A" size="md" className="-rotate-3">
              Bimbel oleh pelajar, untuk pelajar
            </Pill>
            <Pill bg="#FDE68A">H-5</Pill>
            <Pill bg="#F7ECE2">H-12</Pill>
            <Pill bg="#D1FAE5">Selesai</Pill>
            <Pill bg="#FFFFFF" className="border-2 border-ink">
              Segera hadir
            </Pill>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter mapel (soft)">
            {['Semua', 'Matematika', 'Biologi', 'Programming'].map((l) => (
              <Chip key={l} selected={chip === l} onClick={() => setChip(l)}>
                {l}
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap gap-2.5" role="group" aria-label="Jenis file (dark)">
            {['Materi PDF', 'Past paper', 'Latihan soal'].map((l) => (
              <Chip key={l} tone="dark" selected={tab === l} onClick={() => setTab(l)}>
                {l}
              </Chip>
            ))}
          </div>
        </Section>

        <Section id="mapel" title="SubjectTag & SubjectCard">
          <div className="flex flex-wrap items-center gap-2">
            {SUBJECTS.map((s) => (
              <SubjectTag key={s.name} name={s.name} size="md" />
            ))}
            <SubjectTag name="PAS Matematika" exam size="md" />
            <SubjectTag name="Mapel lain" size="md" />
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
            {SUBJECTS.map((s) => (
              <SubjectCard key={s.name} subject={s} caption="[jumlah] tutor" />
            ))}
          </div>
        </Section>

        <Section id="harga" title="PriceTag">
          <div className="flex flex-wrap items-center gap-4">
            <PriceTag>Rp 35rb+</PriceTag>
            <PriceTag size="lg">Rp 35.000</PriceTag>
          </div>
        </Section>

        <Section id="stat" title="StatTile">
          <Card radius="lg" border="thick" className="p-6">
            <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))]">
              <StatTile value="78" label="Rata-rata nilai" note="+9 dari bulan lalu" />
              <StatTile value="12" label="Sesi selesai" note="3 minggu ini" />
              <StatTile value="18 j" label="Jam belajar" note="Target 20 j" />
              <StatTile value="5 mgg" label="Streak" note="Tidak bolong" />
              <StatTile value="H-5" label="Ujian terdekat" />
            </div>
          </Card>
        </Section>

        <Section id="maskot" title="Mascot">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-5">
            {MOODS.map((m) => (
              <div key={m.mood} className="flex flex-col gap-2.5 rounded-[26px] bg-white p-5">
                <div
                  className="flex h-[200px] items-center justify-center rounded-[18px]"
                  style={{ background: m.bg }}
                >
                  <Mascot size={140} mood={m.mood} alt="" />
                </div>
                <strong className="font-heading text-xl">
                  {m.title} <code className="text-sm font-normal text-muted">mood="{m.mood}"</code>
                </strong>
                <span className="text-[15px] leading-normal text-muted-2">{m.note}</span>
              </div>
            ))}
          </div>
          <div className="flex items-end gap-6 rounded-[26px] bg-white p-5">
            <div className="flex flex-col items-center gap-1.5">
              <Mascot size={80} mood="wiggle" alt="Maskot ukuran avatar" />
              <span className="text-[13px] text-muted-2">Avatar 80px</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <Mascot size={40} mood="wiggle" alt="Maskot ukuran ikon" />
              <span className="text-[13px] text-muted-2">Ikon 40px</span>
            </div>
          </div>
          <p className="m-0 text-sm text-muted">
            Semua animasi mati otomatis kalau "kurangi gerakan" (prefers-reduced-motion) aktif.
          </p>
        </Section>

        <Section id="form" title="Form">
          <Card className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3 p-6">
            <TextField label="Email" type="email" placeholder="nama@email.com" />
            <TextField label="Tanggal" type="date" />
            <SelectField label="Mapel">
              <option>Matematika</option>
              <option>Biologi</option>
              <option>Programming</option>
            </SelectField>
            <TextAreaField label="Catatan untuk siswa" rows={2} className="col-span-full" />
          </Card>
        </Section>

        <Section id="sosial" title="Tombol sosial (footer)">
          <div className="rounded-[22px] border-2 border-ink bg-blush p-6">
            <SocialButtons />
          </div>
        </Section>

        <Section id="kosong" title="Empty state">
          <Card className="flex flex-wrap items-center gap-5 p-6">
            <Mascot size={84} mood="wiggle" alt="" />
            <div className="flex flex-col gap-1">
              <strong className="font-heading text-xl">Belum ada sesi nih</strong>
              <span className="text-muted-2">Yuk booking sesi pertamamu, tutornya udah nungguin.</span>
            </div>
            <ButtonLink to="/tutors" className="ml-auto">
              Cari tutor
            </ButtonLink>
          </Card>
        </Section>
      </main>
    </div>
  )
}
