import Link from "next/link"
import { ArrowLeft, Mail, MessageSquare, Phone } from "lucide-react"

import ContactForm from "@/components/ContactForm"
import { Button } from "@/components/ui/button"
import { BackButton } from "@/components/BackButton";

export default function ContactPage() {
  return (
    <div className="min-h-dvh bg-[radial-gradient(circle_at_top_left,rgba(42,157,143,0.1),transparent_28%),radial-gradient(circle_at_top_right,rgba(92,184,92,0.08),transparent_26%),linear-gradient(180deg,#ffffff_0%,#f7fbf7_100%)]">
      <div className="container mx-auto px-4 py-6 sm:px-6 lg:py-16 mb-6">
        <div className="grid items-start gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-8">
            <div className="max-w-2xl space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-green/15 bg-white px-4 py-2 text-sm font-medium text-brand-green shadow-sm">
                <MessageSquare className="h-4 w-4" />
                Support
              </div>
              <h1 className="text-4xl font-bold tracking-tight text-brand-dark md:text-5xl">
                Need help with EdgeFit?
              </h1>
              <p className="text-lg leading-8 text-brand-dark/70">
                Send us a message if you need help with your account, workout plans, nutrition guidance, or the AI assistant experience.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[1.75rem] border border-brand-accent/15 bg-white/90 p-6 shadow-lg shadow-brand-dark/5 backdrop-blur-sm px-8">
                <div className="flex gap-4 items-center">
                  <Mail className="h-5 w-5 text-brand-green" />
                  <h2 className="text-lg font-semibold text-brand-dark">Email</h2>
                </div>
                <p className="mt-2 text-sm text-brand-dark/70">support@aifitness.com</p>
              </div>
              <div className="rounded-[1.75rem] border border-brand-accent/15 bg-white/90 p-6 shadow-lg shadow-brand-dark/5 backdrop-blur-sm px-8">
                <div className="flex gap-4 items-center">
                  <Phone className="h-5 w-5 text-brand-green" />
                  <h2 className="text-lg font-semibold text-brand-dark">Phone</h2>
                </div>
                <p className="mt-2 text-sm text-brand-dark/70">+1 (555) 123-FLEX</p>
              </div>
            </div>
          </div>

          <ContactForm />
        </div>
      </div>
    </div>
  )
}
