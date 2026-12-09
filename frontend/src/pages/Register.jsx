
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, Link } from 'react-router-dom'

import api from '@/services/api'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const registerSchema = z.object({
    name: z.string().min(2, 'Name must contain at least 2 characters'),
    email: z.string().email('Enter a valid email address'),
    password: z.string().min(6, 'Password must contain at least 6 characters')
})

function Register() {
    const navigate = useNavigate()

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm({
        resolver: zodResolver(registerSchema)
    })

    const onSubmit = async (data) => {
        try {
            const response = await api.post('/auth/register', data)

            if (response.data.success) {
                alert('Registration successful!')
                navigate('/dashboard')
            }
        }
        catch (error) {
            alert(
                error.response?.data?.message ||
                'Registration failed. Please try again.'
            )
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">

            <Card className="w-full max-w-md shadow-lg">

                <CardHeader className="text-center">
                    <CardTitle className="text-3xl font-bold">
                        Create Account
                    </CardTitle>

                    <CardDescription>
                        Join InnovateCheck
                    </CardDescription>
                </CardHeader>

                <CardContent>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>

                            <Input
                                id="name"
                                type="text"
                                placeholder="Enter your name"
                                {...register('name')}
                            />

                            {errors.name && (
                                <p className="text-sm text-red-500">
                                    {errors.name.message}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>

                            <Input
                                id="email"
                                type="email"
                                placeholder="Enter your email"
                                {...register('email')}
                            />

                            {errors.email && (
                                <p className="text-sm text-red-500">
                                    {errors.email.message}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>

                            <Input
                                id="password"
                                type="password"
                                placeholder="Create a password"
                                {...register('password')}
                            />

                            {errors.password && (
                                <p className="text-sm text-red-500">
                                    {errors.password.message}
                                </p>
                            )}
                        </div>

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Creating account...' : 'Register'}
                        </Button>

                    </form>

                    <p className="mt-5 text-center text-sm text-slate-600">
                        Already have an account?{' '}
                        <Link
                            to="/"
                            className="font-semibold text-blue-600 hover:underline"
                        >
                            Login
                        </Link>
                    </p>

                </CardContent>

            </Card>

        </div>
    )
}

export default Register
