import { type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Cloud, FileCheck2, Lock, Users } from 'lucide-react'

const FEATURES = [
  { icon: Lock, title: 'Enterprise-grade security', desc: 'Role-based access, signed URLs, audit logs.' },
  { icon: Users, title: 'Built for teams', desc: 'Granular sharing across your organization.' },
  { icon: FileCheck2, title: 'Version history', desc: 'Every change tracked and restorable.' },
]

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: ReactNode
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand / marketing side */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#020617] p-12 text-white lg:flex">
        <div className="bg-grid absolute inset-0 opacity-[0.07]" />
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary/30 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-accent/20 blur-3xl" />

        <Link to="/" className="relative flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
            <Cloud className="h-6 w-6" />
          </div>
          <span className="text-lg font-semibold">CloudDocs Pro</span>
        </Link>

        <div className="relative space-y-8">
          <div>
            <h2 className="text-3xl font-semibold leading-tight">
              The secure home for your<br />organization&apos;s documents.
            </h2>
            <p className="mt-3 max-w-md text-slate-400">
              Store, share, and collaborate on files with the control and visibility your team needs.
            </p>
          </div>
          <div className="space-y-5">
            {FEATURES.map((f) => (
              <div key={f.title} className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10">
                  <f.icon className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <p className="font-medium">{f.title}</p>
                  <p className="text-sm text-slate-400">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-slate-500">© {new Date().getFullYear()} CloudDocs Pro. All rights reserved.</p>
      </div>

      {/* Form side */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm">
          <Link to="/" className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Cloud className="h-5 w-5" />
            </div>
            <span className="font-semibold">CloudDocs Pro</span>
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  )
}
