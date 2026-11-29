'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Bell, ChevronDown, ChevronLeft, ChevronRight, Globe2, Menu, Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Logo } from '@/components/brand/logo'
import { ThemeToggle } from '@/components/brand/theme-toggle'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { ROLE_ORDER, ROLE_CONFIG } from '@/lib/portal-config'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { getRole } from '@/lib/portal-config'
import type { RoleId } from '@/types'
import { AssistantWidget } from '@/components/assistant/assistant-widget'
import { SignOutControl, clearPortalSession, setPortalSession } from '@/components/auth/sign-out-control'
import { ApiError, apiClient, getAccessToken, setAccessToken } from '@/services/api/client'
import { useRouter } from 'next/navigation'
import { LANGUAGES, useLanguage, type LanguageCode } from '@/components/providers/language-provider'
import { useTheme } from 'next-themes'
import useSWR from 'swr'
import { toast } from 'sonner'
import { farmerWorkspaceKey, fetchFarmerWorkspace } from '@/services/api/farmer'

export function PortalShell({ roleId, children }: { roleId: RoleId; children: React.ReactNode }) {
  const role = getRole(roleId)!
  const pathname = usePathname()
  const router = useRouter()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({ Dashboard: true })
  const { language, setLanguage } = useLanguage()
  const { setTheme } = useTheme()
  const isFarmer = roleId === 'farmer'
  const [farmerAuthenticated, setFarmerAuthenticated] = useState(!isFarmer)
  const [farmerAuthError, setFarmerAuthError] = useState<string | null>(null)
  const [verificationAttempt, setVerificationAttempt] = useState(0)
  const [farmerName, setFarmerName] = useState('Ramesh Kumar')
  const [farmerId, setFarmerId] = useState('KL-FAR-0426')
  const appliedFarmerPreferences = useRef<string | null>(null)
  const { data: farmerWorkspace, mutate: refreshFarmerWorkspace } = useSWR(isFarmer && farmerAuthenticated ? farmerWorkspaceKey : null, fetchFarmerWorkspace)

  useEffect(() => {
    const rawSession = window.sessionStorage.getItem('ksheeralink-session')
    let sessionRole: string | undefined
    try {
      sessionRole = rawSession ? (JSON.parse(rawSession) as { roleId?: string }).roleId : undefined
    } catch {
      sessionRole = undefined
    }
    if (sessionRole === 'farmer' && !isFarmer) {
      clearPortalSession()
      router.replace(`/login/${roleId}?session=expired`)
      return
    }
    if (!isFarmer) {
      if (!rawSession) {
        clearPortalSession()
        router.replace(`/login/${roleId}?session=expired`)
      }
      return
    }
    if (sessionRole && sessionRole !== 'farmer') {
      clearPortalSession()
      router.replace('/login/farmer?session=expired')
      return
    }
    setFarmerAuthError(null)

    let cancelled = false
    async function verifyFarmerSession() {
      try {
        let token = getAccessToken()
        if (!token) {
          const refreshed = await apiClient.post<{ data?: { access_token?: string }; access_token?: string }>('/auth/refresh', {})
          token = refreshed.data?.access_token ?? refreshed.access_token
          if (token) setAccessToken(token)
        }
        if (!token) throw new ApiError('Refresh session did not return an access token.', 'UNAUTHORIZED', 401)
        const response = await apiClient.get<{ data?: { role?: string; full_name?: string; identifier?: string }; role?: string; full_name?: string; identifier?: string }>('/auth/me')
        const currentUser = response.data ?? response
        if (cancelled) return
        if (currentUser.role !== 'farmer') {
          clearPortalSession()
          router.replace('/login/farmer?session=expired')
          return
        }
        setPortalSession(roleId)
        setFarmerName(currentUser.full_name || 'Farmer')
        setFarmerId(currentUser.identifier || '')
        setFarmerAuthenticated(true)
      } catch (cause) {
        if (cancelled) return
        if (cause instanceof ApiError && cause.code === 'UNAUTHORIZED') {
          clearPortalSession()
          router.replace('/login/farmer?session=expired')
          return
        }
        setFarmerAuthError(cause instanceof Error ? cause.message : 'Unable to verify your farmer session.')
      }
    }

    void verifyFarmerSession()
    return () => { cancelled = true }
  }, [isFarmer, roleId, router, verificationAttempt])

  useEffect(() => {
    const profile = farmerWorkspace?.profile
    if (!isFarmer || !profile || appliedFarmerPreferences.current === profile.id) return
    appliedFarmerPreferences.current = profile.id
    setFarmerName(profile.full_name || 'Farmer')
    setFarmerId(profile.farmer_id || '')
    setTheme(farmerWorkspace.settings.ui_preferences.theme)
    setLanguage(farmerWorkspace.settings.ui_preferences.language as LanguageCode)
  }, [farmerWorkspace, isFarmer, setLanguage, setTheme])

  const persistFarmerTheme = (nextTheme: 'light' | 'dark') => {
    if (!farmerAuthenticated) return
    void apiClient.put('/farmers/me/settings', { ui_preferences: { theme: nextTheme } })
      .then(() => refreshFarmerWorkspace())
      .catch(() => toast.error('Theme changed for this session, but could not be saved to your farmer settings.'))
  }

  const changeLanguage = (nextLanguage: LanguageCode) => {
    const previousLanguage = language
    setLanguage(nextLanguage)
    if (!isFarmer || !farmerAuthenticated) return
    void apiClient.put('/farmers/me/settings', { ui_preferences: { language: nextLanguage } })
      .then(() => refreshFarmerWorkspace())
      .catch(() => { setLanguage(previousLanguage); toast.error('Could not save your language preference.') })
  }

  useEffect(() => {
    if (!isFarmer) return
    const activeSection = role.sections.find((section) => section.items.some((item) => pathname === `/portal/${roleId}/${item.slug}` || (item.slug === 'dashboard' && pathname === `/portal/${roleId}`)))?.title
    if (activeSection) setExpandedSections((current) => ({ ...current, [activeSection]: true }))
  }, [isFarmer, pathname, role.sections, roleId])

  const toggleSection = (title: string) => setExpandedSections((current) => ({ ...current, [title]: !current[title] }))

  return (
    <div className="flex min-h-dvh bg-background">
      {mobileOpen && <button className="fixed inset-0 z-30 bg-foreground/30 lg:hidden" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex flex-col bg-sidebar text-sidebar-foreground transition-all duration-200 lg:sticky lg:top-0 lg:h-dvh ${collapsed ? 'w-[72px]' : 'w-64'} ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} ${isFarmer ? 'print:hidden' : ''}`}>
        <div className="flex h-16 items-center justify-between px-4">
          <Logo showText={!collapsed} tone="invert" />
          <Button variant="ghost" size="icon" className="text-sidebar-foreground hover:bg-sidebar-accent lg:hidden" aria-label="Close navigation" onClick={() => setMobileOpen(false)}><X /></Button>
        </div>
        <Separator className="bg-sidebar-border" />
        <div className="flex items-center gap-3 px-4 py-4">
          <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground"><role.icon className="size-5" /></div>
          {!collapsed && <div className="min-w-0"><p className="truncate text-sm font-semibold">{role.name}</p><p className="truncate text-xs text-sidebar-foreground/60">{role.audience}</p></div>}
        </div>
        <nav className="flex-1 overflow-y-auto px-3 pb-4">
          {role.sections.map((section) => {
            const isExpanded = !isFarmer || expandedSections[section.title] !== false
            const sectionActive = section.items.some((item) => pathname === `/portal/${roleId}/${item.slug}` || (item.slug === 'dashboard' && pathname === `/portal/${roleId}`))
            return <div key={section.title} className="mb-4">
              {!collapsed && (isFarmer && section.items.length > 1 ? <button type="button" onClick={() => toggleSection(section.title)} aria-expanded={isExpanded} className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[10px] font-bold uppercase tracking-[0.15em] transition-colors hover:bg-sidebar-accent ${sectionActive ? 'text-sidebar-foreground' : 'text-sidebar-foreground/55'}`}><span>{section.title}</span><ChevronRight className={`size-3.5 transition-transform ${isExpanded ? 'rotate-90' : ''}`} /></button> : <p className={`mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.15em] ${sectionActive ? 'text-sidebar-foreground' : 'text-sidebar-foreground/45'}`}>{section.title}</p>)}
              {(isExpanded || collapsed) && <div className="flex flex-col gap-1">
                {section.items.map((item) => {
                  const href = `/portal/${roleId}/${item.slug}`
                  const active = pathname === href || (item.slug === 'dashboard' && pathname === `/portal/${roleId}`)
                  return <Link key={item.slug} href={href} title={collapsed ? item.label : undefined} onClick={() => setMobileOpen(false)} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${collapsed ? 'justify-center' : ''} ${active ? 'bg-sidebar-primary font-semibold text-sidebar-primary-foreground' : 'text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground'}`}><item.icon className="size-[18px] shrink-0" />{!collapsed && <><span className="min-w-0 flex-1 truncate">{item.label}</span>{item.badge && <Badge variant="secondary" className="h-5 px-1.5 text-[9px]">{item.badge}</Badge>}</>}</Link>
                })}
              </div>}
            </div>
          })}
        </nav>
        <div className="border-t border-sidebar-border p-3">
          <div className={`flex items-center gap-3 rounded-lg bg-sidebar-accent/70 p-2.5 ${collapsed ? 'justify-center' : ''}`}><Avatar className="size-8"><AvatarFallback className="bg-accent text-accent-foreground text-xs">{(isFarmer ? farmerName : 'Ramesh Kumar').split(' ').map((part) => part[0]).join('').slice(0, 2)}</AvatarFallback></Avatar>{!collapsed && <div className="min-w-0"><p className="truncate text-xs font-semibold">{isFarmer ? farmerName : 'Ramesh Kumar'}</p><p className="truncate text-[10px] text-sidebar-foreground/55">{isFarmer ? farmerId : 'Demo account'}</p></div>}</div>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className={`sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-border bg-background/90 px-4 backdrop-blur sm:px-6 ${isFarmer ? 'print:hidden' : ''}`}>
          <div className="flex items-center gap-3"><Button variant="outline" size="icon" className="lg:hidden" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu /></Button>{!isFarmer && <div className="hidden items-center gap-2 text-sm text-muted-foreground sm:flex"><Globe2 className="size-4" /> Karnataka / All districts <ChevronDown className="size-3.5" /></div>}<div className="relative hidden md:block"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input placeholder="Search anything..." className="h-9 w-60 pl-9" /></div></div>
          <div className="flex items-center gap-1.5"><label className="sr-only" htmlFor="portal-language">Language</label><select id="portal-language" aria-label="Language" value={language} onChange={(event) => changeLanguage(event.target.value as LanguageCode)} className="hidden h-8 max-w-28 rounded-md border border-border bg-background px-1.5 text-xs sm:block">{LANGUAGES.map((item) => <option key={item.code} value={item.code}>{item.label}</option>)}</select><ThemeToggle onChange={isFarmer ? persistFarmerTheme : undefined} /><Link href={`/portal/${roleId}/notifications`} aria-label="Notifications" className="inline-flex size-8 items-center justify-center rounded-lg transition-colors hover:bg-muted"><Bell /><span className="sr-only">Notifications</span></Link><Separator orientation="vertical" className="mx-1 h-7" /><DropdownMenu><DropdownMenuTrigger render={<button type="button" className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium transition-colors hover:bg-muted"><Avatar className="size-8"><AvatarFallback className="bg-primary text-primary-foreground text-xs">{(isFarmer ? farmerName : 'Ramesh Kumar').split(' ').map((part) => part[0]).join('').slice(0, 2)}</AvatarFallback></Avatar><span className="hidden sm:inline">{isFarmer ? farmerName : 'Ramesh Kumar'}</span><ChevronDown className="hidden size-4 sm:inline" /></button>} /><DropdownMenuContent align="end" className="w-60">{!isFarmer && <><DropdownMenuGroup><DropdownMenuLabel>Preview another portal</DropdownMenuLabel><DropdownMenuSeparator />{ROLE_ORDER.map((id) => <DropdownMenuItem key={id} render={<Link href={`/portal/${id}`} />}>{ROLE_CONFIG[id].shortName}{id === roleId ? ' · Current' : ''}</DropdownMenuItem>)}</DropdownMenuGroup><DropdownMenuSeparator /></>}<div className="p-1"><SignOutControl /></div></DropdownMenuContent></DropdownMenu></div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{isFarmer && !farmerAuthenticated ? farmerAuthError ? <div className="mx-auto flex min-h-64 max-w-2xl flex-col items-start justify-center gap-4 rounded-2xl border bg-card p-6" role="alert"><div><p className="font-semibold">Could not verify your farmer session.</p><p className="mt-1 text-sm text-muted-foreground">{farmerAuthError}</p></div><div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => { setFarmerAuthError(null); setVerificationAttempt((attempt) => attempt + 1) }}>Retry session check</Button><Button variant="ghost" render={<Link href="/login/farmer" />}>Return to sign in</Button></div></div> : <div className="mx-auto flex min-h-64 max-w-2xl items-center justify-center rounded-2xl border bg-card p-6 text-sm text-muted-foreground" role="status">Verifying your farmer account…</div> : children}</main>
        {(!isFarmer || farmerAuthenticated) && <div className={isFarmer ? 'print:hidden' : ''}><AssistantWidget role={roleId} /></div>}
      </div>
    </div>
  )
}
