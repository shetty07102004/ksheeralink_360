'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { toast } from 'sonner'
import { ApiError, apiClient, clearAccessToken, getAccessToken, setAccessToken } from '@/services/api/client'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

export function setPortalSession(roleId: string) {
  window.sessionStorage.setItem('ksheeralink-session', JSON.stringify({ roleId, signedInAt: Date.now() }))
}

export function clearPortalSession() {
  window.sessionStorage.removeItem('ksheeralink-session')
  clearAccessToken()
}

export function SignOutControl({ collapsed = false, className }: { collapsed?: boolean; className?: string }) {
  const [open, setOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const router = useRouter()
  async function signOut() {
    setSigningOut(true)
    try {
      let token = getAccessToken()
      const hasPortalSession = Boolean(window.sessionStorage.getItem('ksheeralink-session'))
      if (!token && hasPortalSession) {
        const refreshed = await apiClient.post<{ data?: { access_token?: string }; access_token?: string }>('/auth/refresh', {})
        token = refreshed.data?.access_token ?? refreshed.access_token
        if (!token) throw new Error('Refresh response did not include an access token.')
        setAccessToken(token)
      }
      if (token) await apiClient.post('/auth/logout', { all_sessions: false })
      clearPortalSession()
      toast.success('You have signed out successfully.')
      setOpen(false)
      router.push('/')
    } catch (cause) {
      clearPortalSession()
      if (cause instanceof ApiError && cause.code === 'UNAUTHORIZED') {
        toast.success('You have signed out successfully.')
      } else {
        toast.error('This device was signed out, but server session revocation could not be confirmed.')
      }
      setOpen(false)
      router.push('/')
    } finally {
      setSigningOut(false)
    }
  }
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger render={<Button type="button" variant="ghost" className={`w-full justify-start gap-3 text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground ${collapsed ? 'justify-center px-2' : ''} ${className ?? ''}`} aria-label="Sign out" title={collapsed ? 'Sign out' : undefined}><LogOut className="size-[18px] shrink-0" />{!collapsed && <span>Sign out</span>}</Button>} />
    <DialogContent>
      <DialogHeader><DialogTitle>Sign out?</DialogTitle><DialogDescription>You will need to sign in again to access this protected portal.</DialogDescription></DialogHeader>
      <DialogFooter><DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose><Button type="button" onClick={signOut} disabled={signingOut}>{signingOut ? 'Signing out…' : 'Sign out'}</Button></DialogFooter>
    </DialogContent>
  </Dialog>
}
