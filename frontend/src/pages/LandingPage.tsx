import { Link } from 'react-router-dom'
import {
  Cloud, Shield, Share2, History, Search, BarChart3, FolderTree,
  ArrowRight, Check, Star, FileText, Sheet, Image,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/app/auth'

const FEATURES = [
  { icon: Shield, tag: 'ACCESS', title: 'Role-based security', desc: 'Five roles and seven permission types, enforced on the server for every request.' },
  { icon: Share2, tag: 'SHARE', title: 'Granular sharing', desc: 'Share documents with specific people and exact permissions — view, comment, edit, or more.' },
  { icon: History, tag: 'VERSION', title: 'Version history', desc: 'Every upload is versioned. Restore any previous version in a single click.' },
  { icon: Search, tag: 'FIND', title: 'Instant search', desc: 'Find any document across your organization with fast, full-text search.' },
  { icon: BarChart3, tag: 'INSIGHT', title: 'Usage analytics', desc: 'See storage usage, upload trends, and file-type breakdowns at a glance.' },
  { icon: FolderTree, tag: 'INDEX', title: 'Smart organization', desc: 'Nested folders, tags, and favorites keep everything exactly where you expect.' },
]

const PLANS = [
  { name: 'Starter', price: '$0', period: '/mo', features: ['Up to 5 users', '5 GB storage', 'Basic sharing', 'Email support'], cta: 'Get started', highlight: false },
  { name: 'Business', price: '$12', period: '/user/mo', features: ['Unlimited users', '1 TB storage', 'Advanced permissions', 'Audit logs', 'Priority support'], cta: 'Start free trial', highlight: true },
  { name: 'Enterprise', price: 'Custom', period: '', features: ['Everything in Business', 'SSO & SAML', 'Dedicated support', 'Custom retention', 'SLA'], cta: 'Contact sales', highlight: false },
]

// The hero's characteristic artifact: a catalog of records, exactly as the app indexes them.
const SAMPLE = [
  { icon: FileText, code: 'DOC-00428', name: 'Q3 Financials.pdf', meta: 'PDF · 2.4 MB · v3', stamp: 'SHARED', ink: 'text-accent' },
  { icon: Sheet, code: 'DOC-00429', name: 'Vendor Contract.xlsx', meta: 'XLSX · 880 KB · v1', stamp: 'OWNER', ink: 'text-primary' },
  { icon: Image, code: 'DOC-00431', name: 'Brand Assets.png', meta: 'PNG · 5.1 MB · v2', stamp: 'VIEW', ink: 'text-success' },
]

export default function LandingPage() {
  const { user } = useAuth()
  const cta = user ? { to: '/dashboard', label: 'Go to dashboard' } : { to: '/register', label: 'Get started free' }

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Cloud className="h-5 w-5" />
            </div>
            <span className="font-display font-bold tracking-tight">CloudDocs Pro</span>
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

      {/* Hero — split: thesis on the left, the record catalog on the right */}
      <section className="relative overflow-hidden border-b">
        <div className="bg-ledger absolute inset-0 opacity-[0.5]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:py-28">
          <div>
            <span className="eyebrow">Document management · for organizations</span>
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Every document,<br />
              <span className="text-accent">filed, sealed,</span><br />
              and accounted for.
            </h1>
            <p className="mt-6 max-w-md text-lg text-muted-foreground">
              CloudDocs Pro is the records registry for your team — granular permissions,
              full version history, and a catalog you can actually trust.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="gap-2">
                <Link to={cta.to}>{cta.label} <ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href="#features">See features</a>
              </Button>
            </div>
            <p className="registry mt-5">No credit card required · Free forever plan</p>
          </div>

          {/* Records card — the signature artifact */}
          <div className="relative">
            <div className="index-tab absolute -top-3 left-6 z-10 text-xs font-semibold">
              <FolderTree className="h-3.5 w-3.5" /> REGISTRY
            </div>
            <div className="rounded-lg border bg-card shadow-xl">
              <div className="flex items-center justify-between border-b px-5 pb-3 pt-6">
                <p className="font-display text-sm font-bold">Acme Corp · All documents</p>
                <span className="registry">428 records</span>
              </div>
              <ul>
                {SAMPLE.map((d) => (
                  <li key={d.code} className="flex items-center gap-3 border-b px-5 py-3.5 last:border-b-0">
                    <d.icon className="h-5 w-5 shrink-0 text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{d.name}</p>
                      <p className="registry">{d.code} · {d.meta}</p>
                    </div>
                    <span className={`stamp ${d.ink}`}>{d.stamp}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-b bg-secondary/40 py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">The system</span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight">Everything your team needs</h2>
            <p className="mt-3 text-muted-foreground">Powerful features, thoughtfully designed and secure by default.</p>
          </div>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-lg border bg-card p-6 transition-shadow hover:shadow-md">
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-md bg-accent/10 text-accent">
                    <f.icon className="h-5 w-5" />
                  </div>
                  <span className="registry">{f.tag}</span>
                </div>
                <h3 className="mt-4 font-display font-bold">{f.title}</h3>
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
            <span className="eyebrow">Pricing</span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight">Simple, transparent pricing</h2>
            <p className="mt-3 text-muted-foreground">Start free. Upgrade when your team grows.</p>
          </div>
          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {PLANS.map((p) => (
              <div
                key={p.name}
                className={`relative rounded-lg border bg-card p-8 ${
                  p.highlight ? 'border-accent shadow-lg ring-1 ring-accent' : ''
                }`}
              >
                {p.highlight && (
                  <span className="index-tab absolute -top-3 left-1/2 -translate-x-1/2 text-[11px] font-semibold">
                    <Star className="h-3 w-3" /> MOST POPULAR
                  </span>
                )}
                <h3 className="font-display font-bold">{p.name}</h3>
                <p className="mt-4">
                  <span className="font-display text-4xl font-extrabold">{p.price}</span>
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
      <section className="relative overflow-hidden border-t bg-[hsl(210_51%_8%)] py-20 text-[hsl(210_38%_91%)]">
        <div className="bg-ledger absolute inset-0 opacity-[0.4]" />
        <div className="relative mx-auto max-w-3xl px-6 text-center">
          <span className="index-tab mx-auto text-[11px] font-semibold"><FileText className="h-3.5 w-3.5" /> CLOUDDOCS PRO</span>
          <h2 className="mt-6 font-display text-3xl font-bold">Ready to organize your documents?</h2>
          <p className="mt-3 text-[hsl(210_16%_60%)]">Join teams who trust CloudDocs Pro with their most important files.</p>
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
          <p className="registry">© {new Date().getFullYear()} CloudDocs Pro · All rights reserved</p>
        </div>
      </footer>
    </div>
  )
}
