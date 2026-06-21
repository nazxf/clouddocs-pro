import { Link } from 'react-router-dom'
import {
  Cloud, Shield, Share2, History, Search, BarChart3, FolderTree,
  ArrowRight, Check, FileText,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/app/auth'

const FEATURES = [
  { icon: Shield, title: 'Role-based security', desc: 'Five roles and seven permission types, enforced on the server for every request.' },
  { icon: Share2, title: 'Granular sharing', desc: 'Share documents with specific people and exact permissions — view, comment, edit, or more.' },
  { icon: History, title: 'Version history', desc: 'Every upload is versioned. Restore any previous version in a single click.' },
  { icon: Search, title: 'Instant search', desc: 'Find any document across your organization with fast, full-text search.' },
  { icon: BarChart3, title: 'Usage analytics', desc: 'See storage usage, upload trends, and file-type breakdowns at a glance.' },
  { icon: FolderTree, title: 'Smart organization', desc: 'Nested folders, tags, and favorites keep everything exactly where you expect.' },
]

const PLANS = [
  { name: 'Starter', price: '$0', period: '/mo', features: ['Up to 5 users', '5 GB storage', 'Basic sharing', 'Email support'], cta: 'Get started', highlight: false },
  { name: 'Business', price: '$12', period: '/user/mo', features: ['Unlimited users', '1 TB storage', 'Advanced permissions', 'Audit logs', 'Priority support'], cta: 'Start free trial', highlight: true },
  { name: 'Enterprise', price: 'Custom', period: '', features: ['Everything in Business', 'SSO & SAML', 'Dedicated support', 'Custom retention', 'SLA'], cta: 'Contact sales', highlight: false },
]

export default function LandingPage() {
  const { user } = useAuth()
  const cta = user ? { to: '/dashboard', label: 'Go to dashboard' } : { to: '/register', label: 'Get started free' }

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Cloud className="h-5 w-5" />
            </div>
            <span className="font-semibold">CloudDocs Pro</span>
          </div>
          <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#pricing" className="hover:text-foreground">Pricing</a>
          </nav>
          <div className="flex items-center gap-2">
            {user ? (
              <Button asChild><Link to="/dashboard">Dashboard</Link></Button>
            ) : (
              <>
                <Button asChild variant="ghost"><Link to="/login">Sign in</Link></Button>
                <Button asChild><Link to="/register">Get started</Link></Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="bg-grid absolute inset-0 opacity-[0.04]" />
        <div className="absolute -top-40 left-1/2 h-96 w-[40rem] -translate-x-1/2 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative mx-auto max-w-4xl px-6 py-24 text-center sm:py-32">
          <span className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-success" /> Secure document management for teams
          </span>
          <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-6xl">
            Your organization&apos;s documents,<br />
            <span className="text-primary">organized and secure.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            CloudDocs Pro gives your team a single, secure home for every file — with granular
            permissions, version history, and powerful search built in.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="gap-2">
              <Link to={cta.to}>{cta.label} <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="#features">See features</a>
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">No credit card required · Free forever plan</p>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t bg-muted/30 py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight">Everything your team needs</h2>
            <p className="mt-3 text-muted-foreground">
              Powerful features, thoughtfully designed and secure by default.
            </p>
          </div>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-2xl border bg-background p-6 transition-shadow hover:shadow-md">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold">{f.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight">Simple, transparent pricing</h2>
            <p className="mt-3 text-muted-foreground">Start free. Upgrade when your team grows.</p>
          </div>
          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {PLANS.map((p) => (
              <div
                key={p.name}
                className={`relative rounded-2xl border p-8 ${
                  p.highlight ? 'border-primary shadow-lg ring-1 ring-primary' : 'bg-background'
                }`}
              >
                {p.highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                    Most popular
                  </span>
                )}
                <h3 className="font-semibold">{p.name}</h3>
                <p className="mt-4">
                  <span className="text-4xl font-bold">{p.price}</span>
                  <span className="text-sm text-muted-foreground">{p.period}</span>
                </p>
                <ul className="mt-6 space-y-3 text-sm">
                  {p.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-success" /> {feat}
                    </li>
                  ))}
                </ul>
                <Button asChild className="mt-8 w-full" variant={p.highlight ? 'default' : 'outline'}>
                  <Link to="/register">{p.cta}</Link>
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t bg-[#020617] py-20 text-white">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <FileText className="mx-auto h-10 w-10 text-accent" />
          <h2 className="mt-5 text-3xl font-semibold">Ready to organize your documents?</h2>
          <p className="mt-3 text-slate-400">Join teams who trust CloudDocs Pro with their most important files.</p>
          <Button asChild size="lg" className="mt-8">
            <Link to={cta.to}>{cta.label}</Link>
          </Button>
        </div>
      </section>

      <footer className="border-t py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 text-sm text-muted-foreground sm:flex-row">
          <div className="flex items-center gap-2">
            <Cloud className="h-4 w-4" /> CloudDocs Pro
          </div>
          <p>© {new Date().getFullYear()} CloudDocs Pro. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
