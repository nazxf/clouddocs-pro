import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Loader2, MailCheck } from 'lucide-react'
import { z } from 'zod'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthShell } from './_AuthShell'

const schema = z.object({ email: z.string().email('Enter a valid email') })
type Values = z.infer<typeof schema>

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) })

  const onSubmit = async (values: Values) => {
    setSubmitting(true)
    try {
      await api.post('/forgot-password', values).catch(() => {})
    } finally {
      // Always show success — don't leak which emails exist.
      setSubmitting(false)
      setSent(true)
    }
  }

  if (sent) {
    return (
      <AuthShell title="Check your inbox" subtitle="We&apos;ve sent you a reset link">
        <div className="rounded-lg border bg-muted/40 p-4 text-sm">
          <MailCheck className="mb-2 h-6 w-6 text-success" />
          If an account exists for <span className="font-medium">{getValues('email')}</span>, you&apos;ll
          receive an email with instructions to reset your password.
        </div>
        <Button asChild variant="outline" className="mt-6 w-full">
          <Link to="/login">
            <ArrowLeft className="h-4 w-4" /> Back to sign in
          </Link>
        </Button>
      </AuthShell>
    )
  }

  return (
    <AuthShell title="Reset your password" subtitle="Enter your email and we&apos;ll send a reset link">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="you@company.com" {...register('email')} />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>
        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Send reset link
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
