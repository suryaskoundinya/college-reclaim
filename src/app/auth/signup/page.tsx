"use client"

import { useState } from "react"
import Link from "next/link"
import { signIn } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Loading } from "@/components/ui/loading"
import { Eye, EyeOff, User, Mail, Lock, AlertCircle } from "lucide-react"
import { toast } from "sonner"
import { AuthShell, GoogleIcon, OrDivider } from "@/components/auth-shell"

export default function SignUp() {
  const [showPassword, setShowPassword] = useState(false)
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: ""
  })
  const [errors, setErrors] = useState<{[key: string]: string}>({})

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {}
    
    if (formData.username.length < 3) {
      newErrors.username = "Username must be at least 3 characters"
    }
    
    if (!formData.email.includes("@") || !formData.email.includes(".")) {
      newErrors.email = "Please enter a valid email address"
    }
    
    if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters"
    }
    
    if (!acceptTerms) {
      newErrors.terms = "You must accept the terms and conditions"
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      toast.error("Please fix the errors in the form")
      return
    }
    
    setIsLoading(true)
    
    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.username,
          email: formData.email,
          password: formData.password,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed')
      }
      
      toast.success("Account created successfully! Redirecting to sign in...", {
        duration: 5000,
      })
      
      // Redirect to sign in
      setTimeout(() => {
        window.location.href = "/auth/signin"
      }, 1500)
      
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Registration failed. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleSignUp = async () => {
    try {
      await signIn("google", { callbackUrl: '/' })
    } catch (error) {
      toast.error("Failed to sign up with Google")
    }
  }

  const err = (k: string) => errors[k] && (
    <p className="flex items-center gap-1.5 text-sm text-destructive"><AlertCircle className="size-3.5" />{errors[k]}</p>
  )

  return (
    <AuthShell
      title="Create your account"
      sub="Join your campus community in under a minute."
      footer={<p>Already have an account? <Link href="/auth/signin" className="font-semibold text-primary hover:underline">Sign in</Link></p>}
    >
      <Button type="button" variant="outline" onClick={handleGoogleSignUp} disabled={isLoading} className="w-full h-11 text-[15px]">
        <GoogleIcon /> Sign up with Google
      </Button>

      <OrDivider text="or use your email" />

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="username">Your name</Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <Input id="username" autoComplete="name" placeholder="e.g. Priya Sharma" value={formData.username} aria-invalid={!!errors.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })} className="pl-10 h-11" required />
          </div>
          {err("username")}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">College email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <Input id="email" type="email" autoComplete="email" placeholder="you@college.edu" value={formData.email} aria-invalid={!!errors.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="pl-10 h-11" required />
          </div>
          {err("email")}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <Input id="password" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="At least 8 characters" value={formData.password} aria-invalid={!!errors.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })} className="pl-10 pr-11 h-11" required />
            <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-muted">
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {formData.password && (
            <div className="flex gap-1 pt-1" aria-hidden>
              {[1, 2, 3, 4].map((n) => {
                const score = (formData.password.length >= 8 ? 1 : 0) + (/[A-Z]/.test(formData.password) ? 1 : 0) + (/\d/.test(formData.password) ? 1 : 0) + (/[^A-Za-z0-9]/.test(formData.password) ? 1 : 0)
                return <span key={n} className={`h-1 flex-1 rounded-full ${n <= score ? (score < 2 ? "bg-lost" : score < 4 ? "bg-amber-500" : "bg-found") : "bg-muted"}`} />
              })}
            </div>
          )}
          {err("password")}
        </div>

        <div className="space-y-1.5">
          <label className="flex items-start gap-2.5 text-sm text-muted-foreground">
            <Checkbox id="terms" checked={acceptTerms} onCheckedChange={(c) => setAcceptTerms(c as boolean)} className="mt-0.5" />
            <span>I agree to the <Link href="/terms" className="font-medium text-foreground underline underline-offset-2">Terms</Link> and <Link href="/privacy" className="font-medium text-foreground underline underline-offset-2">Privacy Policy</Link></span>
          </label>
          {err("terms")}
        </div>

        <Button type="submit" className="w-full h-11 text-[15px]" disabled={isLoading}>
          {isLoading ? <><Loading size="sm" /> Creating account…</> : "Create account"}
        </Button>
      </form>
    </AuthShell>
  )
}
