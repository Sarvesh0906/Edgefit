"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Dumbbell, Eye, EyeOff } from "lucide-react"
import { toast } from "react-hot-toast"

import { login, ApiError } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { BackButton } from "@/components/BackButton"
import { LoadingSpinner } from "@/components/LoadingSpinner"

export default function LoginPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  })
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<{ [key: string]: string }>({})

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }))
    }
  }

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {}

    if (!formData.username.trim()) {
      newErrors.username = "Username is required"
    }

    if (!formData.password) {
      newErrors.password = "Password is required"
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsLoading(true)

    try {
      await login(formData)
      toast.success("Login successful!")
      router.push("/dashboard")
    } catch (error) {
      console.error("Login error:", error)

      if (error instanceof ApiError) {
        if (error.status === 401) {
          setErrors({ password: error.message })
          toast.error(error.message)
          return
        }
        toast.error(error.message)
        return
      }

      toast.error("Login failed")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-dvh bg-[radial-gradient(circle_at_top_left,rgba(42,157,143,0.12),transparent_28%),radial-gradient(circle_at_top_right,rgba(92,184,92,0.1),transparent_26%),linear-gradient(180deg,#ffffff_0%,#f7fbf7_100%)]">
      <div className="flex min-h-dvh flex-col lg:flex-row">
        <div className="fixed top-6 left-8 z-50 hidden lg:block">
          <BackButton href="/" text="Back to Home" />
        </div>

        <div className="relative hidden overflow-hidden border-r border-white/10 bg-brand-dark lg:flex lg:w-1/2">
          <img
            src="https://images.unsplash.com/photo-1576678927484-cc907957088c?w=1200&h=1600&fit=crop&crop=center"
            alt="Person starting their fitness journey"
            className="h-dvh w-full object-cover opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-brand-green/35 via-black/35 to-brand-dark/80" />
          <div className="absolute inset-0 z-20 flex items-center justify-center p-12">
            <div className="max-w-xl rounded-[2rem] border border-white/15 bg-white/10 p-8 text-center text-white shadow-2xl backdrop-blur-md">
              <div className="mb-5 inline-flex rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium">
                Protected sign in
              </div>
              <h1 className="text-5xl font-bold tracking-tight drop-shadow-lg">Welcome back</h1>
              <p className="mt-5 text-lg leading-8 text-white/85">
                Continue your fitness journey with clear guidance, a calmer dashboard, and an AI assistant built for momentum.
              </p>
            </div>
          </div>
        </div>

        <div className="flex w-full items-center justify-center px-4 py-8 sm:px-6 lg:w-1/2 lg:px-10 lg:py-12">
          <div className="w-full max-w-xl">
            <div className="mb-6 lg:hidden">
              <BackButton href="/" text="Back to Home" />
            </div>

            <div className="mb-8 text-center lg:hidden">
              <div className="mb-4 flex items-center justify-center gap-4">
                <Dumbbell className="h-8 w-8 text-brand-green" />
                <h1 className="text-3xl font-bold text-brand-green">EdgeFit-AI</h1>
              </div>
              <h2 className="mb-2 text-2xl font-bold text-brand-dark">Sign In</h2>
              <p className="text-brand-dark/70">Welcome back to your fitness journey</p>
            </div>

            <Card className="w-full rounded-[2rem] border border-brand-accent/15 bg-white/85 shadow-2xl shadow-brand-dark/10 backdrop-blur-sm">
              <CardHeader className="space-y-3 pb-2">
                <CardTitle className="hidden text-center text-3xl text-brand-dark lg:block">Sign In</CardTitle>
                <CardDescription className="hidden text-center text-brand-dark/70 lg:block">
                  Welcome back to your fitness journey
                </CardDescription>
              </CardHeader>

              <CardContent className="pt-6">
                {isLoading && <LoadingSpinner fullScreen text="Signing in..." />}
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="username" className="text-brand-dark">
                      Username
                    </Label>
                    <Input
                      id="username"
                      name="username"
                      type="text"
                      placeholder="johndoe"
                      value={formData.username}
                      onChange={handleChange}
                      className={`${errors.username ? "border-red-500" : ""} border-brand-accent/20 bg-white/90`}
                    />
                    {errors.username && <p className="text-sm text-red-500">{errors.username}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-brand-dark">
                      Password
                    </Label>
                    <div className="relative">
                      <Input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        value={formData.password}
                        onChange={handleChange}
                        className={`${errors.password ? "border-red-500" : ""} border-brand-accent/20 bg-white/90 pr-12`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 flex items-center pr-3"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? (
                          <EyeOff className="h-5 w-5 text-gray-400" />
                        ) : (
                          <Eye className="h-5 w-5 text-gray-400" />
                        )}
                      </button>
                    </div>
                    {errors.password && <p className="text-sm text-red-500">{errors.password}</p>}
                  </div>

                  <Button type="submit" className="w-full bg-brand-green py-6 text-base font-semibold hover:bg-green-700" disabled={isLoading}>
                    {isLoading ? "Signing in..." : "Sign In"}
                  </Button>
                </form>
              </CardContent>
              <CardFooter className="flex justify-center pb-6">
                <p className="text-sm text-brand-dark/65">
                  Don&apos;t have an account?{" "}
                  <Link href="/signup" className="font-medium text-brand-green hover:text-green-700">
                    Sign up
                  </Link>
                </p>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
