'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { authAPI } from '@/lib/api'
import { setAuthTokens } from '@/lib/auth'

const registerSchema = z
  .object({
    full_name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

type RegisterFormData = z.infer<typeof registerSchema>

export const RegisterForm: React.FC = () => {
  const router = useRouter()
  const [error, setError] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)
  const [passwordStrength, setPasswordStrength] = useState(0)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  })

  const password = watch('password')

  useEffect(() => {
    let strength = 0
    if (password.length >= 8) strength++
    if (/[A-Z]/.test(password)) strength++
    if (/[0-9]/.test(password)) strength++
    if (/[^A-Za-z0-9]/.test(password)) strength++
    setPasswordStrength(strength)
  }, [password])

  const onSubmit = async (data: RegisterFormData) => {
    setError('')
    setIsLoading(true)

    try {
      const response = await authAPI.register({
        full_name: data.full_name,
        email: data.email,
        password: data.password,
      })
      const { access_token, refresh_token } = response.data
      setAuthTokens(access_token, refresh_token)
      router.push('/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Registration failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex justify-center mb-4">
          <div className="w-12 h-12 bg-violet-primary rounded-lg flex items-center justify-center">
            <span className="text-white text-xl font-bold">D</span>
          </div>
        </div>
        <h1 className="text-3xl font-bold text-text-primary mb-2">Create your account</h1>
        <p className="text-text-secondary">Start extracting documents in minutes</p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Full Name"
          type="text"
          placeholder="John Doe"
          {...register('full_name')}
          error={errors.full_name?.message}
        />

        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          {...register('email')}
          error={errors.email?.message}
        />

        <div>
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            {...register('password')}
            error={errors.password?.message}
          />
          {password && (
            <div className="mt-3">
              <div className="flex gap-1 h-1">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className={`flex-1 rounded-full ${
                      i < passwordStrength ? 'bg-cyan-accent' : 'bg-gray-200'
                    }`}
                  />
                ))}
              </div>
              <p className="text-xs text-text-secondary mt-1">
                {passwordStrength === 0 && 'Weak password'}
                {passwordStrength === 1 && 'Fair password'}
                {passwordStrength === 2 && 'Good password'}
                {passwordStrength === 3 && 'Strong password'}
                {passwordStrength === 4 && 'Very strong password'}
              </p>
            </div>
          )}
        </div>

        <Input
          label="Confirm Password"
          type="password"
          placeholder="••••••••"
          {...register('confirmPassword')}
          error={errors.confirmPassword?.message}
        />

        {/* Terms Checkbox */}
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" className="w-4 h-4 rounded mt-0.5 cursor-pointer" required />
          <span className="text-text-secondary">
            I agree to the{' '}
            <a href="#" className="text-violet-primary hover:underline">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="#" className="text-violet-primary hover:underline">
              Privacy Policy
            </a>
          </span>
        </label>

        {/* Submit Button */}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          isLoading={isLoading}
        >
          Create Account
        </Button>
      </form>

      {/* Sign In Link */}
      <p className="text-center text-text-secondary text-sm mt-6">
        Already have an account?{' '}
        <Link href="/login" className="text-violet-primary font-semibold hover:underline">
          Sign In →
        </Link>
      </p>
    </div>
  )
}
