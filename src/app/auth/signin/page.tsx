"use client"

import { useState } from "react"
import Link from "next/link"
import { signIn, getSession } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Loading } from "@/components/ui/loading"
import { Eye, EyeOff, Mail, Lock, Shield } from "lucide-react"
import { toast } from "sonner"
import { AuthShell, GoogleIcon, OrDivider } from "@/components/auth-shell"

export default function SignIn() {
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    
    try {
      const result = await signIn("credentials", {
        email: formData.email,
        password: formData.password,
        redirect: false,
      })

      if (result?.error) {
        toast.error("Invalid credentials. Please check your email and password.")
      } else {
        toast.success("Welcome back! Redirecting to dashboard...", {
          duration: 3000,
        })
        
        // Check session and redirect
        const session = await getSession()
        if (session) {
          window.location.href = "/"
        }
      }
      
    } catch (error) {
      toast.error("Sign in failed. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    setIsLoading(true)
    try {
      const result = await signIn("google", {
        callbackUrl: "/",
        redirect: true,
      })
      if (result?.error) {
        toast.error("Google sign in failed. Please try again.")
      }
    } catch (error) {
      toast.error("Google sign in failed. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleGitHubLogin = async () => {
    setIsLoading(true)
    try {
      const result = await signIn("github", {
        callbackUrl: window.location.origin,
      })
      if (result?.error) {
        toast.error("GitHub sign in failed. Please try again.")
      }
    } catch (error) {
      toast.error("GitHub sign in failed. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      sub="Sign in to post, message and track your items."
      footer={
        <div className="space-y-4">
          <p>New here? <Link href="/auth/signup" className="font-semibold text-primary hover:underline">Create an account</Link></p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-4 border-t border-border">
            <Shield className="size-4" /> Staff:
            <Link href="/auth/admin-signin" className="font-medium text-foreground hover:text-primary">Admin login</Link>
            <span aria-hidden>·</span>
            <Link href="/auth/coordinator-signin" className="font-medium text-foreground hover:text-primary">Coordinator login</Link>
          </p>
        </div>
      }
    >
      <Button type="button" variant="outline" onClick={handleGoogleLogin} disabled={isLoading} className="w-full h-11 text-[15px]">
        <GoogleIcon /> Continue with Google
      </Button>

      <OrDivider text="or sign in with email" />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">College email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <Input id="email" type="email" autoComplete="email" placeholder="you@college.edu" value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="pl-10 h-11" required />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link href="/auth/forgot-password" className="text-sm font-medium text-primary hover:underline">Forgot password?</Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <Input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Your password"
              value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} className="pl-10 pr-11 h-11" required />
            <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-muted">
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <Checkbox id="remember" checked={rememberMe} onCheckedChange={(checked) => setRememberMe(checked as boolean)} />
          Keep me signed in
        </label>

        <Button type="submit" className="w-full h-11 text-[15px]" disabled={isLoading}>
          {isLoading ? <><Loading size="sm" /> Signing in…</> : "Sign in"}
        </Button>
      </form>
    </AuthShell>
  )
}
