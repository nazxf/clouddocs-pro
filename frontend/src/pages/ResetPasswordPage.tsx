import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { z } from 'zod'
import { toast } from 'sonner'
import { api, apiError } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthShell } from './_AuthShell'

const schema = z
  .object({
    password: z.string().min(8, 'At least 8 characters'),
    password_confirmation: z.string(),
  })
  .refine((d) => d.password === d.password_confirmation, {
    message: 'Passwords do not match',
    path: ['password_confirmation'],
  })
type Values = z.infer<typeof schema>

export default function ResetPasswordPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const token = params.get('token') ?? ''
  const email = params.get('email') ?? ''
  const [submitting, setSubmitting] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) })

  // A reset link must carry both token and email — without them there's nothing to do.
  if (!token || !email) {
    return (
      <AuthShell title="Invalid reset link" subtitle="This link is missing or has expired">
        <div className="rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground">
          Request a new password reset link to continue.
        </div>
        <Button asChild className="mt-6 w-full">
          <Link to="/forgot-password">Request a new link</Link>
        </Button>
      </AuthShell>
    )
  }

  const onSubmit = async (values: Values) => {
    setSubmitting(true)
    try {
      await api.post('/reset-password', { token, email, ...values })
      toast.success('Password reset. Please sign in.')
      navigate('/login')
    } catch (e) {
      toast.error(apiError(e))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell title="Set a new password" subtitle={`Resetting password for ${email}`}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="password">New password</Label>
          <Input id="password" type="password" placeholder="••••••••" {...register('password')} />
          {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="password_confirmation">Confirm password</Label>
          <Input id="password_confirmation" type="password" placeholder="••••••••" {...register('password_confirmation')} />
          {errors.password_confirmation && <p className="text-xs text-destructive">{errors.password_confirmation.message}</p>}
        </div>
        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Reset password
        </Button>
      </form>
      <Button asChild variant="ghost" className="mt-4 w-full">
        <Link to="/login">
          <ArrowLeft className="h-4 w-4" /> Back to sign in
        </Link>
      </Button>
    </AuthShell>
  )
}
