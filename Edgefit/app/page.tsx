import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowRight, Dumbbell, MessageCircle, Shield, Phone, Mail, Clock } from "lucide-react"
import Footer from "@/components/Footer"
import BackToTop from "@/components/BackToTop"

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-[radial-gradient(circle_at_top_left,rgba(42,157,143,0.08),transparent_30%),radial-gradient(circle_at_top_right,rgba(92,184,92,0.08),transparent_28%),linear-gradient(180deg,#ffffff_0%,#f7fbf7_100%)]">
      {/* Header */}
      <header className="edge-nav-shell sticky top-0 z-50">
        <div className="edge-nav-inner text-white">
          <div className="edge-nav-brand">
            <Dumbbell className="h-6 w-6" />
            <span className="text-lg sm:text-2xl">EdgeFit-AI</span>
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <Button asChild variant="ghost" className="edge-nav-button text-lg font-semibold">
              <Link href="/login">Login</Link>
            </Button>

            <Button asChild className="text-md bg-brand-green font-semibold hover:bg-green-700">
              <Link href="/signup">Sign Up</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative px-6 py-6 md:py-12 lg:py-20">
        <div className="container relative z-10 grid items-center gap-12 px-0 md:grid-cols-[1.05fr_0.95fr] md:px-6">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-green/15 bg-white/80 px-4 py-2 text-sm font-medium text-brand-green shadow-sm backdrop-blur">
              <Shield className="h-4 w-4" />  
              Personalized coaching, built for your pace
            </div>

            <div className="space-y-5">
              <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-brand-green sm:text-5xl lg:text-6xl">
                Your personal fitness assistant, reimagined for everyday momentum
              </h1>
              <p className="max-w-2xl text-base leading-8 text-brand-dark/70 sm:text-lg">
                Get workout ideas, nutrition guidance, and progress tracking in a calm, focused experience that adapts to your goals.
              </p>
            </div>

            <div className="flex flex-col gap-4 min-[400px]:flex-row">
              <Button asChild className="bg-brand-green hover:bg-green-700">
                <Link href="/signup">
                  Get Started
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="border-brand-dark/15 font-semibold text-brand-dark hover:bg-brand-dark hover:text-white">
                <Link href="#features">Learn More</Link>
              </Button>
            </div>

            <div className="grid max-w-2xl gap-3 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-2xl border border-white/60 bg-white/70 p-4 shadow-sm backdrop-blur">
                <p className="text-sm font-semibold text-brand-dark">24/7 support</p>
                <p className="mt-1 text-sm text-brand-dark/60">Always-on guidance when motivation dips.</p>
              </div>
              <div className="rounded-2xl border border-white/60 bg-white/70 p-4 shadow-sm backdrop-blur">
                <p className="text-sm font-semibold text-brand-dark">Tailored plans</p>
                <p className="mt-1 text-sm text-brand-dark/60">Made around your habits, goals, and pace.</p>
              </div>
              <div className="rounded-2xl border border-white/60 bg-white/70 p-4 shadow-sm backdrop-blur">
                <p className="text-sm font-semibold text-brand-dark">Simple tracking</p>
                <p className="mt-1 text-sm text-brand-dark/60">See the next step without the clutter.</p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto flex w-full max-w-lg justify-center">
            <div className="absolute -left-6 top-10 h-28 w-28 rounded-full bg-brand-green/15 blur-3xl" />
            <div className="absolute -right-8 bottom-10 h-36 w-36 rounded-full bg-brand-accent/20 blur-3xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/60 bg-white/80 p-3 shadow-2xl shadow-brand-dark/10 backdrop-blur">
              <img
                src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=1000&fit=crop&crop=center"
                alt="Fitness Chatbot"
                className="h-[420px] w-full rounded-[1.5rem] object-cover sm:h-[520px]"
                width={800}
                height={1000}
              />
              <div className="absolute inset-x-6 bottom-6 rounded-2xl border border-white/40 bg-black/50 p-4 text-white shadow-lg backdrop-blur">
                <p className="text-sm font-semibold">Smart guidance, calmer progress</p>
                <p className="mt-1 text-sm text-white/80">A cleaner starting point for every workout session.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* divider */}
      <div className="md:hidden">
        <div className="border-b-2 border-gray-400/60 w-[80%] mx-auto"></div>
      </div>

      {/* Features Section */}
      <section className="px-6 py-16 sm:py-20 lg:py-24" id="features">
        <div className="container px-4 md:px-6">
          <div className="mx-auto flex max-w-3xl flex-col items-center justify-center gap-3 text-center">
            <p className="inline-flex items-center rounded-full border border-brand-green/15 bg-white px-4 py-1.5 text-sm font-medium text-brand-green shadow-sm">
              Core benefits
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-brand-dark sm:text-4xl">
              Everything you need to stay consistent
            </h2>
            <p className="max-w-2xl text-base leading-7 text-brand-dark/70 sm:text-lg">
              A focused toolkit that keeps the interface calm while still covering the essentials for progress.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
            <Card className="group border-brand-accent/20 bg-white/85 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl animate-fade-in" style={{ animationDelay: "0ms" }}>
              <CardHeader>
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-green/10">
                  <MessageCircle className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="py-2 text-brand-dark">24/7 Chat Support</CardTitle>
                <CardDescription className="mx-auto w-[85%] italic text-brand-dark/70">Get answers to your fitness questions anytime, anywhere.</CardDescription>
              </CardHeader>
            </Card>

            <Card className="group border-brand-accent/20 bg-white/85 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl animate-fade-in" style={{ animationDelay: "100ms" }}>
              <CardHeader>
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-green/10">
                  <Dumbbell className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="py-2 text-brand-dark">Custom Workouts</CardTitle>
                <CardDescription className="mx-auto w-[85%] italic text-brand-dark/70">
                  Personalized workout plans based on your goals and fitness level.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="group border-brand-accent/20 bg-white/85 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl animate-fade-in" style={{ animationDelay: "200ms" }}>
              <CardHeader>
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-green/10">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="py-2 text-brand-dark">Progress Tracking</CardTitle>
                <CardDescription className="mx-auto w-[85%] italic text-brand-dark/70">
                  Monitor your fitness journey with detailed analytics and insights.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative flex min-h-[45vh] items-center justify-center bg-brand-dark px-6 py-16 text-white md:py-24 lg:py-28">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(92,184,92,0.18),transparent_30%),linear-gradient(180deg,rgba(5,46,22,0.96),rgba(13,148,136,0.88))]" />
        <div className="container relative z-10 mx-auto px-4 text-center">
          <p className="mb-4 inline-flex rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-sm font-medium text-white/90 backdrop-blur">
            Ready when you are
          </p>
          <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">Ready to transform your fitness?</h2>
          <p className="mx-auto mb-8 max-w-2xl text-base leading-7 text-white/85 sm:text-lg">
            Join thousands of users who have built better habits with AI-powered guidance that feels clear and approachable.
          </p>
          <Button asChild variant="secondary" className="text-lg px-8 py-3">
            <Link href="/login">Start Your Journey</Link>
          </Button>
        </div>
      </section>

      {/* Contact Section */}
      <section className="flex items-center justify-center px-6 py-16 sm:py-20 lg:py-24">
        <div className="container px-4 md:px-6">
          <div className="mb-12 text-center">
            <p className="mb-3 inline-flex rounded-full border border-brand-green/15 bg-white px-4 py-1.5 text-sm font-medium text-brand-green shadow-sm">
              Support
            </p>
            <h2 className="mb-4 text-3xl font-bold tracking-tight text-brand-dark sm:text-4xl">Get in touch</h2>
            <p className="mx-auto mb-8 max-w-2xl text-base leading-7 text-brand-dark/70 sm:text-lg">
              Need help or have questions? Our team is here to support you every step of the way.
            </p>
          </div>

          <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
            <Card className="border-brand-accent/20 bg-white/85 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl animate-fade-in" style={{ animationDelay: "0ms" }}>
              <CardHeader>
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-green/10">
                  <Phone className="h-8 w-8" />
                </div>
                <CardTitle className="text-brand-dark">Phone Support</CardTitle>
                <CardDescription>24/7 direct support</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="font-semibold text-sm mb-2">+1 (555) 123-4567</p>
              </CardContent>
            </Card>

            <Card className="border-brand-accent/20 bg-white/85 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl animate-fade-in" style={{ animationDelay: "100ms" }}>
              <CardHeader>
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-green/10">
                  <Mail className="h-8 w-8" />
                </div>
                <CardTitle className="text-brand-dark">Email Support</CardTitle>
                <CardDescription className="italic">Detailed responses</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="font-semibold text-sm mb-2">support@edgefit-ai.com</p>
              </CardContent>
            </Card>

            <Card className="border-brand-accent/20 bg-white/85 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl animate-fade-in" style={{ animationDelay: "200ms" }}>
              <CardHeader>
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-green/10">
                  <MessageCircle className="h-8 w-8" />
                </div>
                <CardTitle className="text-brand-dark">Live Chat</CardTitle>
                <CardDescription className="italic">Instant AI assistance</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="font-semibold text-sm mb-2">Available 24/7</p>
              </CardContent>
            </Card>

            <Card className="border-brand-accent/20 bg-white/85 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl animate-fade-in" style={{ animationDelay: "300ms" }}>
              <CardHeader>
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-green/10">
                  <Clock className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-brand-dark">Consultation</CardTitle>
                <CardDescription className="italic">Book expert sessions</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="font-semibold text-sm mb-2">Free 30-min sessions</p>
              </CardContent>
            </Card>
          </div>

          <div className="text-center">
            <Button asChild size="lg" className="bg-brand-green px-8 font-semibold text-white hover:bg-green-700">
              <Link href="/contact">
                View All Contact Options
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Back to Top Button */}
      <div className="fixed bottom-24 right-6">
        <BackToTop />
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
};
