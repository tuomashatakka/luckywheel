import SpinningWheel from '@/components/spinning-wheel'

export default function Home() {
  return (
    <main className="min-h-screen bg-[#FFF5F5] flex flex-col items-center justify-center p-4 overflow-hidden relative">
      <div className="max-w-2xl w-full text-center space-y-8">
        <header className="space-y-2">
          <h1 className="text-5xl md:text-7xl font-black text-rose-500 tracking-tighter drop-shadow-md">
            LUCKY SPIN!
          </h1>
          <p className="text-rose-400 font-medium text-lg md:text-xl italic">
            What does the universe have in store for you today? (◕‿◕✿)
          </p>
        </header>

        <div className="bg-white/50 backdrop-blur-sm rounded-[2rem] sm:rounded-[3rem] p-4 sm:p-12 shadow-xl border-4 border-white">
          <SpinningWheel />
        </div>

        <footer className="pt-8">
          <p className="text-rose-300 text-sm font-bold tracking-widest uppercase">
            Built with love and magic! ✧･ﾟ: *✧･ﾟ:*
          </p>
        </footer>
      </div>
    </main>
  )
}
