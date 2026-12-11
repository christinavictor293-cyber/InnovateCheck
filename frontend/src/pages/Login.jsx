import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, Link } from 'react-router-dom'
import { Zap } from 'lucide-react'

import api from '@/services/api'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const loginSchema = z.object({
    email: z.string().email('Enter a valid email address'),
    password: z.string().min(1, 'Password is required')
})

function Login() {
    const navigate = useNavigate()

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm({
        resolver: zodResolver(loginSchema)
    })

    const onSubmit = async (data) => {
        try {
            const response = await api.post('/auth/login', data)

            if (response.data.success) {
                navigate('/dashboard')
            }
        }
        catch (error) {
            alert(
                error.response?.data?.message ||
                'Login failed. Please try again.'
            )
        }
    }

    return (
        <div className="min-h-screen flex bg-background">
            {/* Left branding panel — hidden on mobile */}
            <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-sidebar p-10">
                <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                        <Zap className="size-4 text-primary-foreground" />
                    </span>
                    <span className="text-base font-semibold text-sidebar-foreground">
                        InnovateCheck
                    </span>
                </div>

                <div className="space-y-4">
                    <h2 className="text-3xl font-bold text-sidebar-foreground leading-snug">
                        Assess your ideas.<br />
                        Build with confidence.
                    </h2>
                    <p className="text-sm text-sidebar-foreground/60 max-w-sm leading-relaxed">
                        InnovateCheck uses AI-powered similarity analysis to help teams evaluate project ideas, avoid duplication, and ship with clarity.
                    </p>
                </div>

                <p className="text-xs text-sidebar-foreground/30">
                    © {new Date().getFullYear()} InnovateCheck
                </p>
            </div>

            {/* Right form panel */}
            <div className="flex flex-1 items-center justify-center p-6">
                <div className="w-full max-w-sm space-y-6">
                    {/* Mobile brand */}
                    <div className="flex items-center gap-2 lg:hidden">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary">
                            <Zap className="size-3.5 text-primary-foreground" />
                        </span>
                        <span className="text-sm font-semibold">InnovateCheck</span>
                    </div>

                    <div>
                        <h1 className="text-xl font-semibold tracking-tight">
                            Sign in to your account
                        </h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            Welcome back — enter your credentials below.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="you@example.com"
                                {...register('email')}
                            />
                            {errors.email && (
                                <p className="text-xs text-destructive">{errors.email.message}</p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                placeholder="••••••••"
                                {...register('password')}
                            />
                            {errors.password && (
                                <p className="text-xs text-destructive">{errors.password.message}</p>
                            )}
                        </div>

                        <Button
                            type="submit"
                            className="w-full"
                            size="lg"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Signing in…' : 'Sign in'}
                        </Button>
                    </form>

                    <p className="text-center text-sm text-muted-foreground">
                        Don't have an account?{' '}
                        <Link
                            to="/register"
                            className="font-medium text-primary hover:underline underline-offset-4"
                        >
                            Create one
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}

export default Login
