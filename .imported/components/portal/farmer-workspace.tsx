'use client'

import useSWR from 'swr'
import { findNavItem } from '@/lib/portal-config'
import { farmerWorkspaceKey, fetchFarmerWorkspace, type FarmerWorkspace as FarmerWorkspaceData } from '@/services/api/farmer'
import { FarmerRecordViews } from '@/components/portal/farmer-records'
import { FarmerStoreViews } from '@/components/portal/farmer-store'
import { FarmerServiceViews } from '@/components/portal/farmer-services'
import { FarmerSettingsView } from '@/components/portal/farmer-settings'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { CircleAlert, RefreshCw } from 'lucide-react'
import { WorkspaceLoading } from '@/components/portal/farmer-workspace-shared'

const recordSlugs = new Set(['dashboard', 'milk-collection', 'passbook', 'payments', 'receipts', 'reports'])

export function FarmerWorkspace({ slug }: { slug: string }) {
  const { data, error, isLoading, mutate } = useSWR<FarmerWorkspaceData>(farmerWorkspaceKey, fetchFarmerWorkspace, { revalidateOnFocus: true })

  if (isLoading) return <WorkspaceLoading />
  if (error || !data) return <Card><CardContent className="p-5 sm:p-7"><Alert variant="destructive"><CircleAlert aria-hidden="true" /><AlertTitle>Farmer data is unavailable</AlertTitle><AlertDescription className="flex flex-col items-start gap-3">{error instanceof Error ? error.message : 'The Farmer Portal could not load its authenticated workspace.'}<p>Sign in with the Farmer Portal and confirm the backend migration and demo seed are available. No client-only sample records are shown as a fallback.</p><Button variant="outline" onClick={() => void mutate()}><RefreshCw data-icon="inline-start" />Retry</Button></AlertDescription></Alert></CardContent></Card>

  const navItem = findNavItem('farmer', slug)
  const title = navItem?.label ?? 'Farmer Portal'
  const ui = data.settings.ui_preferences
  const style = {
    zoom: ui.font_size === 'small' ? 0.92 : ui.font_size === 'large' ? 1.08 : 1,
    filter: ui.contrast === 'high' ? 'contrast(1.12)' : undefined,
  }
  const refresh = async () => { await mutate() }

  return <div className="farmer-workspace flex flex-col gap-5 pb-8" data-farmer-workspace data-font-size={ui.font_size} data-contrast={ui.contrast} style={style}>
    <div className="flex flex-col gap-2 border-b pb-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex flex-wrap items-center gap-2"><Badge variant="outline">{data.demo_label}</Badge><span className="text-xs text-muted-foreground">{data.profile.farmer_id} · {data.profile.society} · {data.profile.collection_center}</span></div><span className="text-xs text-muted-foreground">Workspace data is loaded from the authenticated backend.</span></div>
    {recordSlugs.has(slug) ? <FarmerRecordViews slug={slug} title={title} workspace={data} refresh={refresh} /> : slug === 'products' || slug === 'coupons' ? <FarmerStoreViews slug={slug} title={title} workspace={data} refresh={refresh} /> : slug === 'settings' ? <FarmerSettingsView title={title} workspace={data} refresh={refresh} /> : <FarmerServiceViews slug={slug} title={title} workspace={data} refresh={refresh} />}
  </div>
}
