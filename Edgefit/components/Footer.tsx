import { Dumbbell } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-brand-dark text-white">
      <div className="container flex flex-col gap-4 px-4 py-8 md:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3 font-semibold">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10">
            <Dumbbell className="h-5 w-5" />
          </span>
          <span className="text-xl">EdgeFit-AI</span>
        </div>

        <p className="max-w-lg text-sm leading-6 text-white/70">
          Personalized fitness support with a calmer, more focused experience for workouts, nutrition, and motivation.
        </p>

        <div className="text-sm text-white/60">
          &copy; {new Date().getFullYear()} - All Rights Reserved
        </div>
      </div>
    </footer>
  )
}
