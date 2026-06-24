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
      {/* Brand / marketing side — ink-navy archive */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[hsl(210_51%_8%)] p-12 text-[hsl(210_38%_91%)] lg:flex">
        <div className="bg-ledger absolute inset-0 opacity-[0.4]" />

        <Link to="/" className="relative flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[hsl(38_62%_54%)] text-[hsl(210_51%_8%)]">
            <Cloud className="h-6 w-6" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight">CloudDocs Pro</span>
        </Link>

        <div className="relative space-y-8">
          <div>
            <span className="eyebrow">Records registry</span>
            <h2 className="mt-3 font-display text-3xl font-bold leading-tight">
              The secure home for your<br />organization&apos;s documents.
            </h2>
            <p className="mt-3 max-w-md text-[hsl(210_16%_60%)]">
              Store, share, and collaborate on files with the control and visibility your team needs.
            </p>
          </div>
          <div className="space-y-5">
            {FEATURES.map((f) => (
              <div key={f.title} className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white/5 ring-1 ring-white/10">
                  <f.icon className="h-5 w-5 text-[hsl(38_62%_54%)]" />
                </div>
                <div>
                  <p className="font-medium">{f.title}</p>
                  <p className="text-sm text-[hsl(210_16%_60%)]">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="registry relative">© {new Date().getFullYear()} CloudDocs Pro · All rights reserved</p>
      </div>

      {/* Form side */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm">
          <Link to="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Cloud className="h-5 w-5" />
            </div>
            <span className="font-display font-bold tracking-tight">CloudDocs Pro</span>
          </Link>
          <h1 className="font-display text-2xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  )
}
