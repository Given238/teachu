import logo from '../assets/logo.png'

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <img src={logo} alt="teach'u" className="h-12 w-auto" />
      <img src="/mascot/mascot.png" alt="" className="bob h-40 w-auto" />
      <h1 className="font-heading text-4xl font-bold">
        teach'u — <span className="text-primary">coming soon</span>
      </h1>
      <p className="text-muted">Bimbel oleh pelajar, untuk pelajar.</p>
    </main>
  )
}
