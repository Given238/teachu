import { Link } from 'react-router'
import { Logo } from '../components/Logo'
import { Mascot } from '../components/Mascot'

export default function Login() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-5 py-12 font-body text-ink">
      <div className="flex w-full max-w-[420px] flex-col gap-5 rounded-[28px] border-2 border-ink bg-white p-9 shadow-[0_20px_40px_rgba(17,24,39,0.06)]">
        <Logo height={40} className="self-start" />
        <div className="flex items-center gap-3.5">
          <Mascot size={84} alt="Maskot teach'u menyapa" className="flex-none" />
          <div className="flex flex-col gap-1.5">
            <h1 className="m-0 font-heading text-[26px] font-semibold">Halo lagi!</h1>
            <p className="m-0 text-[15px] text-muted">Form masuk lagi disiapin. Sebentar ya!</p>
          </div>
        </div>
        <p className="m-0 text-center text-sm text-muted">
          Belum punya akun? Akun dibuatkan tutor setelah kamu <Link to="/#harga">mendaftar</Link>.
        </p>
      </div>
    </div>
  )
}
