"use client"

import Link from 'next/link';
import { useRouter } from "next/navigation"
import { Activity, MessageSquare, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import Footer from '@/components/Footer';
import { logout } from '@/lib/auth-client';
import { useProtectedSession } from '@/lib/use-protected-session';
import { SessionStatus } from '@/components/SessionStatus';

const Dashboard = () => {
	const router = useRouter()
	const { isLoading, sessionError, retrySessionCheck } = useProtectedSession()

	const handleLogout = async () => {
		try {
			await logout()
		} catch (error) {
			console.error("Logout failed:", error)
		} finally {
			router.push("/")
		}
	}

	if (isLoading) {
		return <LoadingSpinner fullScreen text="Loading your dashboard..." />
	}

	if (sessionError) {
		return (
			<SessionStatus
				title="Unable to load dashboard"
				description={sessionError}
				retryLabel="Retry Session Check"
				onRetry={retrySessionCheck}
			/>
		)
	}

	return (
		<div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(42,157,143,0.1),transparent_28%),radial-gradient(circle_at_top_right,rgba(92,184,92,0.08),transparent_26%),linear-gradient(180deg,#ffffff_0%,#f7fbf7_100%)]">
			<div className="container mx-auto px-4 py-6 sm:py-8 lg:px-8 lg:py-12">
				<div className="mb-8 overflow-hidden rounded-[2rem] border border-brand-accent/20 bg-white/80 p-6 shadow-2xl shadow-brand-dark/5 backdrop-blur-sm lg:p-8">
					<div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
						<div className="space-y-6">
							<div className="inline-flex items-center gap-2 rounded-full border border-brand-green/15 bg-white px-4 py-2 text-sm font-medium text-brand-green shadow-sm">
								<Activity className="h-4 w-4" />
								Protected dashboard
							</div>
							<div className="space-y-3">
								<h1 className="text-4xl font-bold tracking-tight text-brand-dark sm:text-5xl">Your Fitness Dashboard</h1>
								<p className="max-w-3xl text-base leading-7 text-brand-dark/70 sm:text-lg">
									A calm command center for your AI guidance, quick support, and practical next steps.
								</p>
							</div>
							<div className="grid gap-3 sm:grid-cols-3">
								<div className="rounded-2xl border border-brand-accent/15 bg-white/80 p-4 shadow-sm">
									<p className="text-sm font-semibold text-brand-dark">AI guidance</p>
									<p className="mt-1 text-sm text-brand-dark/60">Fast answers for workouts and habits.</p>
								</div>
								<div className="rounded-2xl border border-brand-accent/15 bg-white/80 p-4 shadow-sm">
									<p className="text-sm font-semibold text-brand-dark">Progress focus</p>
									<p className="mt-1 text-sm text-brand-dark/60">Keep your goals visible and realistic.</p>
								</div>
								<div className="rounded-2xl border border-brand-accent/15 bg-white/80 p-4 shadow-sm">
									<p className="text-sm font-semibold text-brand-dark">Quick support</p>
									<p className="mt-1 text-sm text-brand-dark/60">Reach the team whenever you need help.</p>
								</div>
							</div>
						</div>

						<div>
							<Button
								variant="outline"
								className="w-full border-red-300 bg-red-600 text-white hover:bg-red-700 hover:text-white sm:w-auto"
								onClick={handleLogout}
							>
								<LogOut className="h-5 w-5" />
								Logout
							</Button>
						</div>
					</div>
				</div>

				<div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
					<Card className="overflow-hidden border-brand-accent/20 bg-white/90 shadow-xl shadow-brand-dark/5 backdrop-blur-sm animate-fade-in" style={{ animationDelay: '0ms' }}>
						<CardHeader className="bg-gradient-to-r from-brand-green to-green-700 p-4 text-white">
							<CardTitle className="flex items-center text-2xl text-white">
								<MessageSquare className="mr-3 h-6 w-6" />
								AI Assistant
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-5 p-6">
							<div className="rounded-[1.5rem] border border-brand-accent/20 bg-gradient-to-br from-white to-brand-light/70 p-5 shadow-sm">
								<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
									<div className="space-y-2">
										<h3 className="text-lg font-semibold text-brand-dark">Open your chat workspace</h3>
										<p className="text-sm leading-6 text-brand-dark/70">
											Ask for workout changes, nutrition ideas, or a quick reset when your plan needs a gentle adjustment.
										</p>
									</div>
									<Button asChild className="bg-brand-green hover:bg-green-700 sm:min-w-40">
										<Link href="/chat">Start Chat</Link>
									</Button>
								</div>
							</div>
						</CardContent>
					</Card>

					<Card className="border-brand-accent/20 bg-white/90 shadow-xl shadow-brand-dark/5 backdrop-blur-sm animate-fade-in" style={{ animationDelay: '150ms' }}>
						<CardHeader>
							<CardTitle className="flex items-center text-brand-dark text-xl">
								<MessageSquare className="w-6 h-6 mr-3 text-status-warning" />
								Get in Touch
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-5">
								<p className="text-brand-dark/70">
									Need help or want a human touch? Reach out and the support team will step in.
								</p>
								<Button asChild className="w-full bg-brand-green hover:bg-green-700">
									<Link href="/contact">Contact Support</Link>
								</Button>
							</div>
						</CardContent>
					</Card>
				</div>
			</div>

			<Footer />
		</div>
	);
};

export default Dashboard;
