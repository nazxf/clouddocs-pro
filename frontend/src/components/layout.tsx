import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Files, Upload, FolderTree, Share2, Star, Trash2,
  Activity, Users, Settings, Cloud, Moon, Sun, Search, LogOut, User as UserIcon,
  ChevronDown, Menu, ShieldCheck,
} from 'lucide-react'
import { cn, initials } from '@/lib/utils'
import { useAuth } from '@/app/auth'
import { useTheme } from '@/app/theme'
import { isAdmin, ROLE_LABELS } from '@/lib/permissions'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import {
  CommandDialog, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem,
} from '@/components/ui/command'
import { useDocuments } from '@/hooks/useDocuments'
import { fileIcon } from '@/lib/file-utils'

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/documents', label: 'Documents', icon: Files },
  { to: '/upload', label: 'Upload', icon: Upload },
  { to: '/folders', label: 'Folders', icon: FolderTree },
  { to: '/shared', label: 'Shared with me', icon: Share2 },
  { to: '/favorites', label: 'Favorites', icon: Star },
  { to: '/trash', label: 'Trash', icon: Trash2 },
]

const ADMIN_NAV = [
  { to: '/activity', label: 'Activity logs', icon: Activity },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
]

function Brand() {
  return (
    <div className="flex items-center gap-2.5 px-2">
      <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <Cloud className="h-5 w-5" />
      </div>
      <div className="leading-tight">
        <p className="font-display text-sm font-bold tracking-tight">CloudDocs Pro</p>
        <p className="eyebrow !tracking-[0.18em]">Records Registry</p>
      </div>
    </div>
  )
}

function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useAuth()
  const admin = isAdmin(user)
  const item = (to: string, label: string, Icon: typeof Files) => (
    <NavLink
      key={to}
      to={to}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-md border-l-2 px-3 py-2 text-sm font-medium transition-colors',
          isActive
            ? 'border-accent bg-accent/10 text-foreground'
            : 'border-transparent text-muted-foreground hover:bg-secondary hover:text-foreground',
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon className={cn('h-[18px] w-[18px]', isActive && 'text-accent')} />
          {label}
        </>
      )}
    </NavLink>
  )
  return (
    <nav className="flex flex-1 flex-col gap-1 px-3">
      {NAV.map((n) => item(n.to, n.label, n.icon))}
      {admin && (
        <>
          <p className="eyebrow mt-5 px-3 pb-1">Administration</p>
          {ADMIN_NAV.map((n) => item(n.to, n.label, n.icon))}
        </>
      )}
    </nav>
  )
}

function ThemeToggle() {
  const { theme, toggle } = useTheme()
  return (
    <Button variant="ghost" size="icon" onClick={toggle} aria-label="Toggle theme">
      {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </Button>
  )
}

function UserNav() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  if (!user) return null
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2 rounded-full p-1 pr-2 transition-colors hover:bg-secondary">
          <Avatar className="h-8 w-8">
            {user.avatar_url && <AvatarImage src={user.avatar_url} alt={user.name} />}
            <AvatarFallback>{initials(user.name)}</AvatarFallback>
          </Avatar>
          <ChevronDown className="hidden h-4 w-4 text-muted-foreground sm:block" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <p className="text-sm font-medium">{user.name}</p>
          <p className="text-xs font-normal text-muted-foreground">{user.email}</p>
          <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-primary">
            <ShieldCheck className="h-3 w-3" /> {ROLE_LABELS[user.role]}
          </p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate('/profile')}>
          <UserIcon className="mr-2 h-4 w-4" /> Profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate('/settings')}>
          <Settings className="mr-2 h-4 w-4" /> Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-destructive focus:text-destructive"
          onClick={async () => {
            await logout()
            navigate('/login')
          }}
        >
          <LogOut className="mr-2 h-4 w-4" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function CommandSearch() {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  const { data } = useDocuments({ search: q || undefined, per_page: 6 })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex h-9 w-full max-w-xs items-center gap-2 rounded-lg border bg-background px-3 text-sm text-muted-foreground transition-colors hover:bg-secondary"
      >
        <Search className="h-4 w-4" />
        <span className="flex-1 text-left">Search documents…</span>
        <kbd className="hidden rounded border bg-muted px-1.5 text-[10px] sm:inline">⌘K</kbd>
      </button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Search documents…" value={q} onValueChange={setQ} />
        <CommandList>
          <CommandEmpty>No documents found.</CommandEmpty>
          <CommandGroup heading="Documents">
            {data?.data.map((doc) => {
              const { icon: Icon, color } = fileIcon(doc.file_type)
              return (
                <CommandItem
                  key={doc.id}
                  value={doc.title}
                  onSelect={() => {
                    setOpen(false)
                    navigate(`/documents/${doc.id}`)
                  }}
                >
                  <Icon className={cn('h-4 w-4', color)} />
                  <span className="truncate">{doc.title}</span>
                </CommandItem>
              )
            })}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  )
}

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  useEffect(() => setMobileOpen(false), [location.pathname])

  return (
    <div className="flex min-h-screen bg-muted/30">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r bg-background py-4 lg:flex">
        <div className="mb-6">
          <Brand />
        </div>
        <NavItems />
      </aside>

      <div className="flex flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur lg:px-8">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0 py-4">
              <div className="mb-6">
                <Brand />
              </div>
              <NavItems onNavigate={() => setMobileOpen(false)} />
            </SheetContent>
          </Sheet>

          <div className="flex flex-1 justify-center lg:justify-start">
            <CommandSearch />
          </div>
          <ThemeToggle />
          <UserNav />
        </header>

        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
