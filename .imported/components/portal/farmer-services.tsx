'use client'

import { type FormEvent, useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { Bell, Bot, CalendarClock, Check, CircleHelp, FileText, Landmark, LoaderCircle, Newspaper, Send, Sparkles } from 'lucide-react'
import { apiClient } from '@/services/api/client'
import type { FarmerNewsItem, FarmerNotification, FarmerScheme, FarmerWorkspace } from '@/services/api/farmer'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { EmptyState, ErrorNotice, SectionHeading, StatusBadge, downloadCsv, formatDate, formatDateTime, getErrorMessage, todayInputValue } from '@/components/portal/farmer-workspace-shared'

export type FarmerServiceViewProps = { slug: string; title: string; workspace: FarmerWorkspace; refresh: () => Promise<unknown> }

function futureInputDate(days = 1) {
  const value = new Date()
  value.setDate(value.getDate() + days)
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`
}

function AppointmentsView({ workspace, refresh }: Omit<FarmerServiceViewProps, 'slug' | 'title'>) {
  const [livestockId, setLivestockId] = useState(workspace.livestock[0]?.id ?? '')
  const [type, setType] = useState('General health check-up')
  const [date, setDate] = useState(futureInputDate(2))
  const [time, setTime] = useState('10:00')
  const [description, setDescription] = useState('')
  const [rescheduleId, setRescheduleId] = useState('')
  const [rescheduleDate, setRescheduleDate] = useState(futureInputDate(3))
  const [rescheduleTime, setRescheduleTime] = useState('10:00')
  const [working, setWorking] = useState(false)
  const [actionError, setActionError] = useState('')

  async function book(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setWorking(true)
    setActionError('')
    try {
      await apiClient.post('/farmers/me/appointments', { livestock_id: livestockId, appointment_type: type, appointment_date: date, start_time: time, issue_description: description.trim() })
      setDescription('')
      await refresh()
      toast.success('Appointment request saved. It is awaiting review, not confirmed.')
    } catch (error) {
      const message = getErrorMessage(error, 'Unable to save the appointment request.')
      setActionError(message)
      toast.error(message)
    } finally { setWorking(false) }
  }

  async function cancel(appointmentId: string) {
    setWorking(true)
    setActionError('')
    try {
      await apiClient.patch(`/farmers/me/appointments/${encodeURIComponent(appointmentId)}/cancel`, {})
      await refresh()
      toast.success('Appointment request cancelled.')
    } catch (error) {
      const message = getErrorMessage(error, 'Unable to cancel this appointment request.')
      setActionError(message)
      toast.error(message)
    } finally { setWorking(false) }
  }

  async function reschedule(appointmentId: string) {
    setWorking(true)
    setActionError('')
    try {
      await apiClient.patch(`/farmers/me/appointments/${encodeURIComponent(appointmentId)}/reschedule`, { appointment_date: rescheduleDate, start_time: rescheduleTime })
      setRescheduleId('')
      await refresh()
      toast.success('Appointment request rescheduled. It still requires provider review.')
    } catch (error) {
      const message = getErrorMessage(error, 'Unable to reschedule this request.')
      setActionError(message)
      toast.error(message)
    } finally { setWorking(false) }
  }

  return <div className="flex flex-col gap-5"><SectionHeading title="Appointment management" description="Book, review, or manage veterinary requests for your registered livestock. A saved request is not a medical diagnosis or confirmed visit." actions={<Button variant="outline" onClick={() => downloadCsv('farmer-appointments.csv', ['Animal tag', 'Animal', 'Type', 'Date', 'Time', 'Status', 'Issue'], workspace.appointments.map((item) => [item.livestock_tag, item.livestock_name, item.appointment_type, item.appointment_date, item.start_time, item.status, item.issue_description]))}>Export CSV</Button>} />
    {actionError && <ErrorNotice message={actionError} />}
    <Card><CardHeader><CardTitle>Request an appointment</CardTitle><CardDescription>Available demo slots are future dates from 08:00 to 16:59 and remain pending provider review.</CardDescription></CardHeader><CardContent><form onSubmit={book} className="flex flex-col gap-4"><FieldGroup className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Field><FieldLabel htmlFor="appointment-animal">Livestock</FieldLabel><select id="appointment-animal" required value={livestockId} onChange={(event) => setLivestockId(event.target.value)} className="h-10 rounded-lg border border-input bg-background px-3 text-sm"><option value="">Select an animal</option>{workspace.livestock.map((animal) => <option key={animal.id} value={animal.id}>{animal.name} · {animal.tag_number}</option>)}</select></Field><Field><FieldLabel htmlFor="appointment-type">Appointment type</FieldLabel><select id="appointment-type" value={type} onChange={(event) => setType(event.target.value)} className="h-10 rounded-lg border border-input bg-background px-3 text-sm"><option>General health check-up</option><option>Vaccination</option><option>Pregnancy examination</option><option>Illness consultation</option><option>Other</option></select></Field><Field><FieldLabel htmlFor="appointment-date">Requested date</FieldLabel><Input id="appointment-date" type="date" min={todayInputValue()} required value={date} onChange={(event) => setDate(event.target.value)} /></Field><Field><FieldLabel htmlFor="appointment-time">Requested time</FieldLabel><Input id="appointment-time" type="time" min="08:00" max="16:59" required value={time} onChange={(event) => setTime(event.target.value)} /></Field><Field className="sm:col-span-2 xl:col-span-4"><FieldLabel htmlFor="appointment-issue">Issue or visit notes</FieldLabel><Textarea id="appointment-issue" required minLength={5} maxLength={1000} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Describe the requested service; do not include urgent medical emergencies." /></Field></FieldGroup><Button type="submit" disabled={working || workspace.livestock.length === 0}>{working ? <><LoaderCircle className="animate-spin" data-icon="inline-start" />Saving request</> : 'Request appointment'}</Button>{workspace.livestock.length === 0 && <p className="text-sm text-muted-foreground">No active demo livestock is registered to this account.</p>}</form></CardContent></Card>
    <Card><CardHeader><CardTitle>Appointment history</CardTitle><CardDescription>Requests are scoped to the authenticated demo farmer.</CardDescription></CardHeader><CardContent>{workspace.appointments.length ? <div className="flex flex-col gap-3">{workspace.appointments.map((appointment) => <div key={appointment.id} className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-start sm:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><p className="font-semibold">{appointment.appointment_type}</p><StatusBadge status={appointment.status} /></div><p className="mt-1 text-sm text-muted-foreground">{appointment.livestock_name} · {appointment.livestock_tag} · {formatDate(appointment.appointment_date)} at {appointment.start_time}</p><p className="mt-2 text-sm">{appointment.issue_description}</p><p className="mt-1 text-xs text-muted-foreground">{appointment.doctor_name ?? 'Awaiting assignment'} · Request only; no veterinary confirmation</p></div>{appointment.status === 'requested' && <div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" disabled={working} onClick={() => setRescheduleId(rescheduleId === appointment.id ? '' : appointment.id)}>Reschedule</Button><Button variant="outline" size="sm" disabled={working} onClick={() => void cancel(appointment.id)}>Cancel</Button></div>}</div>)}{rescheduleId && <Card><CardHeader><CardTitle className="text-base">Choose a new slot</CardTitle><CardDescription>The server checks the future date, available hours, and conflicting requests.</CardDescription></CardHeader><CardContent className="flex flex-col gap-3 sm:flex-row sm:items-end"><Field><FieldLabel htmlFor="reschedule-date">New date</FieldLabel><Input id="reschedule-date" type="date" min={todayInputValue()} value={rescheduleDate} onChange={(event) => setRescheduleDate(event.target.value)} /></Field><Field><FieldLabel htmlFor="reschedule-time">New time</FieldLabel><Input id="reschedule-time" type="time" min="08:00" max="16:59" value={rescheduleTime} onChange={(event) => setRescheduleTime(event.target.value)} /></Field><Button disabled={working} onClick={() => void reschedule(rescheduleId)}>Save new request</Button></CardContent></Card>}</div> : <EmptyState title="No appointments yet" description="Your saved veterinary requests will appear here." icon={CalendarClock} />}</CardContent></Card>
  </div>
}

const notificationRoutes: Record<string, string> = {
  milk_collection: '/portal/farmer/milk-collection', payments: '/portal/farmer/payments', veterinary: '/portal/farmer/appointments',
  orders: '/portal/farmer/products', coupons: '/portal/farmer/coupons', news: '/portal/farmer/news', schemes: '/portal/farmer/schemes',
}

function NotificationsView({ workspace, refresh }: Omit<FarmerServiceViewProps, 'slug' | 'title'>) {
  const [category, setCategory] = useState('all')
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [search, setSearch] = useState('')
  const [working, setWorking] = useState(false)
  const [actionError, setActionError] = useState('')
  const categories = [...new Set(workspace.notifications.map((item) => item.category))].sort()
  const items = workspace.notifications.filter((item) => (category === 'all' || item.category === category) && (!unreadOnly || !item.is_read) && (!search || `${item.title} ${item.message}`.toLowerCase().includes(search.toLowerCase())))

  async function markRead(item: FarmerNotification) {
    setWorking(true)
    setActionError('')
    try { await apiClient.patch(`/notifications/${encodeURIComponent(item.id)}/read`, {}); await refresh(); toast.success('Notification marked as read.') }
    catch (error) { const message = getErrorMessage(error, 'Unable to update this notification.'); setActionError(message); toast.error(message) }
    finally { setWorking(false) }
  }

  async function markAllRead() {
    setWorking(true)
    setActionError('')
    try { await apiClient.patch('/notifications/read-all', {}); await refresh(); toast.success('All in-app notifications marked as read.') }
    catch (error) { const message = getErrorMessage(error, 'Unable to update notifications.'); setActionError(message); toast.error(message) }
    finally { setWorking(false) }
  }

  return <div className="flex flex-col gap-5"><SectionHeading title="Notifications" description="Persistent in-app notices are created by demo collections, payments, orders, coupons, and appointment requests. No external SMS, email, or push delivery is claimed." actions={<Button variant="outline" disabled={working || workspace.notifications.every((item) => item.is_read)} onClick={() => void markAllRead()}><Check data-icon="inline-start" />Mark all read</Button>} />
    {actionError && <ErrorNotice message={actionError} />}
    <Card><CardHeader><CardTitle>Notification centre</CardTitle><CardDescription>{workspace.dashboard.unread_notifications} unread notice(s).</CardDescription></CardHeader><CardContent className="flex flex-col gap-4"><FieldGroup className="grid gap-3 sm:grid-cols-3"><Field><FieldLabel htmlFor="notification-search">Search</FieldLabel><Input id="notification-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Title or message" /></Field><Field><FieldLabel htmlFor="notification-category">Category</FieldLabel><select id="notification-category" value={category} onChange={(event) => setCategory(event.target.value)} className="h-10 rounded-lg border border-input bg-background px-3 text-sm"><option value="all">All categories</option>{categories.map((item) => <option key={item} value={item}>{item.replaceAll('_', ' ')}</option>)}</select></Field><Field><FieldLabel htmlFor="notification-read">Read status</FieldLabel><select id="notification-read" value={unreadOnly ? 'unread' : 'all'} onChange={(event) => setUnreadOnly(event.target.value === 'unread')} className="h-10 rounded-lg border border-input bg-background px-3 text-sm"><option value="all">All</option><option value="unread">Unread only</option></select></Field></FieldGroup>{items.length ? <div className="flex flex-col gap-3">{items.map((item) => <article key={item.id} className={`rounded-xl border p-4 ${item.is_read ? 'bg-background' : 'bg-primary/5'}`}><div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold">{item.title}</h2><Badge variant={item.is_read ? 'outline' : 'secondary'}>{item.is_read ? 'Read' : 'Unread'}</Badge><Badge variant="outline">{item.category.replaceAll('_', ' ')}</Badge></div><p className="mt-2 text-sm text-muted-foreground">{item.message}</p><p className="mt-2 text-xs text-muted-foreground">{formatDateTime(item.created_at)} · {item.channel} only</p></div><div className="flex shrink-0 gap-2">{notificationRoutes[item.category] && <Button size="sm" variant="outline" render={<Link href={notificationRoutes[item.category]} />}>Open related page</Button>}{!item.is_read && <Button size="sm" variant="ghost" disabled={working} onClick={() => void markRead(item)}>Mark read</Button>}</div></div></article>)}</div> : <EmptyState title="No matching notifications" description="New demo actions will add in-app notices here when the saved preferences allow them." icon={Bell} />}</CardContent></Card>
  </div>
}

function NewsView({ workspace }: { workspace: FarmerWorkspace }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const categories = [...new Set(workspace.news.map((item) => item.category))].sort()
  const items = workspace.news.filter((item) => (category === 'all' || item.category === category) && (!search || `${item.title} ${item.description} ${item.issuing_organization}`.toLowerCase().includes(search.toLowerCase())))
  return <div className="flex flex-col gap-5"><SectionHeading title="News and announcements" description="Browse dated sample content. Each item identifies its issuing organisation and demo/source label; unverified examples are not official notices." actions={<Button variant="outline" onClick={() => downloadCsv('farmer-news.csv', ['Title', 'Category', 'Published', 'Organisation', 'Source', 'Demo content'], items.map((item) => [item.title, item.category, item.published_at, item.issuing_organization, item.source_label, item.is_demo ? 'Yes' : 'No']))}>Export CSV</Button>} />
    <FieldGroup className="grid gap-3 sm:grid-cols-2"><Field><FieldLabel htmlFor="news-search">Search news</FieldLabel><Input id="news-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Title or organisation" /></Field><Field><FieldLabel htmlFor="news-category">Category</FieldLabel><select id="news-category" value={category} onChange={(event) => setCategory(event.target.value)} className="h-10 rounded-lg border border-input bg-background px-3 text-sm"><option value="all">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></Field></FieldGroup>
    {items.length ? <div className="grid gap-4 md:grid-cols-2">{items.map((item: FarmerNewsItem) => <Card key={item.id}><CardHeader><div className="flex items-center justify-between gap-3"><Badge variant="outline">{item.category}</Badge><span className="text-xs text-muted-foreground">{formatDate(item.published_at)}</span></div><CardTitle className="pt-1 text-lg">{item.title}</CardTitle><CardDescription>{item.issuing_organization}</CardDescription></CardHeader><CardContent className="flex flex-col gap-3"><p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p><div className="flex items-center justify-between border-t pt-3"><span className="text-xs text-muted-foreground">Source: {item.source_label}</span><Badge variant={item.is_demo ? 'secondary' : 'outline'}>{item.is_demo ? 'Demo content' : 'Published'}</Badge></div></CardContent></Card>)}</div> : <EmptyState title="No announcements found" description="Try a different search or category." icon={Newspaper} />}
  </div>
}

function SchemesView({ workspace }: { workspace: FarmerWorkspace }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const categories = [...new Set(workspace.schemes.map((item) => item.category))].sort()
  const schemes = workspace.schemes.filter((item) => (category === 'all' || item.category === category) && (!search || `${item.name} ${item.description} ${item.category}`.toLowerCase().includes(search.toLowerCase())))
  return <div className="flex flex-col gap-5"><SectionHeading title="Government schemes" description="Examples are marked by verification status. Confirm eligibility, benefits, dates, and application links with the issuing authority before acting." actions={<Button variant="outline" onClick={() => downloadCsv('farmer-schemes.csv', ['Scheme', 'Category', 'Eligibility', 'Benefits', 'Source', 'Verified', 'Deadline'], schemes.map((item) => [item.name, item.category, item.eligibility, item.benefits, item.source_label, item.is_verified ? 'Yes' : 'No', item.deadline]))}>Export CSV</Button>} />
    <FieldGroup className="grid gap-3 sm:grid-cols-2"><Field><FieldLabel htmlFor="scheme-search">Search schemes</FieldLabel><Input id="scheme-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Scheme or description" /></Field><Field><FieldLabel htmlFor="scheme-category">Category</FieldLabel><select id="scheme-category" value={category} onChange={(event) => setCategory(event.target.value)} className="h-10 rounded-lg border border-input bg-background px-3 text-sm"><option value="all">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></Field></FieldGroup>
    {schemes.length ? <div className="grid gap-4 lg:grid-cols-2">{schemes.map((scheme: FarmerScheme) => <Card key={scheme.id}><CardHeader><div className="flex items-center justify-between gap-3"><Badge variant="outline">{scheme.category}</Badge><Badge variant={scheme.is_verified ? 'secondary' : 'outline'}>{scheme.is_verified ? 'Verified' : 'Illustrative demo'}</Badge></div><CardTitle className="pt-1 text-lg">{scheme.name}</CardTitle><CardDescription>{scheme.description}</CardDescription></CardHeader><CardContent className="flex flex-col gap-4"><div><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Eligibility</p><p className="mt-1 text-sm">{scheme.eligibility}</p></div><div><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Benefits</p><p className="mt-1 text-sm">{scheme.benefits}</p></div><div><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Required documents</p><p className="mt-1 text-sm">{scheme.required_documents.length ? scheme.required_documents.join(', ') : 'No document list supplied'}</p></div><div><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Application procedure</p><p className="mt-1 text-sm">{scheme.application_procedure}</p></div><div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3"><span className="text-xs text-muted-foreground">Source: {scheme.source_label}</span>{scheme.is_verified && scheme.official_url ? <a className="text-sm font-medium text-primary underline underline-offset-4" href={scheme.official_url} target="_blank" rel="noreferrer">Official application information</a> : <span className="text-xs text-muted-foreground">Verify with the issuing authority before applying.</span>}</div>{scheme.is_verified && scheme.deadline && <p className="text-xs text-muted-foreground">Verified deadline: {formatDate(scheme.deadline)}</p>}</CardContent></Card>)}</div> : <EmptyState title="No schemes found" description="Try another search or category." icon={Landmark} />}
  </div>
}

function HelpView({ workspace, refresh }: Omit<FarmerServiceViewProps, 'slug' | 'title'>) {
  const [category, setCategory] = useState('account')
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [working, setWorking] = useState(false)
  const [actionError, setActionError] = useState('')
  async function createTicket(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setWorking(true)
    setActionError('')
    try {
      const ticket = await apiClient.post<{ reference: string }>('/farmers/me/support-tickets', { category, subject: subject.trim(), description: description.trim() })
      setSubject('')
      setDescription('')
      await refresh()
      toast.success(`Support request ${ticket.reference} saved.`)
    } catch (error) {
      const message = getErrorMessage(error, 'Unable to submit the support request.')
      setActionError(message)
      toast.error(message)
    } finally { setWorking(false) }
  }
  const faqs = [
    ['Milk collection', 'Collection entries in this demo are simulated and use the configurable demo rate rule. Contact your society to confirm official weighment or rate details.'],
    ['Payments and passbook', 'The passbook shows saved credits and debits. A completed demo payment is not a bank transfer.'],
    ['Veterinary appointments', 'Requests remain pending until a provider confirms them. This demo does not produce diagnoses or medical advice.'],
    ['Orders and coupons', 'The catalogue and checkout use simulated products, inventory, tax, and offers. No real payment is taken.'],
    ['Account and privacy', 'Use the settings page for supported profile and preference updates. Submit correction or data requests as a support ticket.'],
  ]
  return <div className="flex flex-col gap-5"><SectionHeading title="Help center" description="Browse practical guidance or create a support ticket that is saved against your farmer account." />
    <div className="grid gap-3 md:grid-cols-2">{faqs.map(([question, answer]) => <details key={question} className="group rounded-xl border bg-card p-4"><summary className="cursor-pointer list-none font-semibold marker:hidden">{question}<span className="float-right text-muted-foreground group-open:rotate-45">+</span></summary><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{answer}</p></details>)}</div>
    {actionError && <ErrorNotice message={actionError} />}
    <Card><CardHeader><CardTitle>Submit a support request</CardTitle><CardDescription>Submission feedback appears only after the backend confirms the ticket was stored.</CardDescription></CardHeader><CardContent><form onSubmit={createTicket} className="flex flex-col gap-4"><FieldGroup className="grid gap-4 sm:grid-cols-2"><Field><FieldLabel htmlFor="ticket-category">Category</FieldLabel><select id="ticket-category" value={category} onChange={(event) => setCategory(event.target.value)} className="h-10 rounded-lg border border-input bg-background px-3 text-sm"><option value="account">Account and privacy</option><option value="collections">Milk collection</option><option value="payments">Payments and passbook</option><option value="appointments">Veterinary appointment</option><option value="orders">Product order</option><option value="other">Other</option></select></Field><Field><FieldLabel htmlFor="ticket-subject">Subject</FieldLabel><Input id="ticket-subject" minLength={3} maxLength={160} required value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="Briefly describe the issue" /></Field><Field className="sm:col-span-2"><FieldLabel htmlFor="ticket-description">Description</FieldLabel><Textarea id="ticket-description" minLength={10} maxLength={3000} required value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Include details that will help the support team." /></Field></FieldGroup><Button type="submit" disabled={working}>{working ? 'Submitting…' : 'Submit support request'}</Button></form></CardContent></Card>
    <Card><CardHeader><CardTitle>Your support history</CardTitle><CardDescription>Only tickets belonging to this signed-in farmer are shown.</CardDescription></CardHeader><CardContent>{workspace.support_tickets.length ? <Table><TableHeader><TableRow><TableHead>Reference</TableHead><TableHead>Subject</TableHead><TableHead>Category</TableHead><TableHead>Status</TableHead><TableHead>Date</TableHead></TableRow></TableHeader><TableBody>{workspace.support_tickets.map((item) => <TableRow key={item.id}><TableCell className="font-mono text-xs">{item.reference}</TableCell><TableCell>{item.subject}</TableCell><TableCell className="capitalize">{item.category}</TableCell><TableCell><StatusBadge status={item.status} /></TableCell><TableCell>{formatDate(item.created_at)}</TableCell></TableRow>)}</TableBody></Table> : <EmptyState title="No support tickets" description="Tickets you submit will be listed here." icon={CircleHelp} />}</CardContent></Card>
  </div>
}

function ChatbotView({ workspace, refresh }: Omit<FarmerServiceViewProps, 'slug' | 'title'>) {
  const [message, setMessage] = useState('')
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [working, setWorking] = useState(false)
  const [actionError, setActionError] = useState('')
  const currentConversation = conversationId ? workspace.chat_history.filter((item) => item.conversation_id === conversationId) : workspace.chat_history.slice(-12)
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const prompt = message.trim()
    if (!prompt) return
    setWorking(true)
    setActionError('')
    try {
      const result = await apiClient.post<{ conversation_id: string; answer: string }>('/farmers/me/assistant', { message: prompt, conversation_id: conversationId })
      setConversationId(result.conversation_id)
      setMessage('')
      await refresh()
    } catch (error) {
      const text = getErrorMessage(error, 'Unable to reach the farmer assistant.')
      setActionError(text)
      toast.error(text)
    } finally { setWorking(false) }
  }
  return <div className="flex min-h-[calc(100dvh-13rem)] flex-col gap-5"><SectionHeading title="Farmer assistant" description="Ask about your records. Replies are rule-based and calculated from this farmer’s saved demo data; this is not a live AI model or medical service." />
    {actionError && <ErrorNotice message={actionError} />}
    <Card className="flex min-h-[32rem] flex-1 flex-col"><CardHeader className="flex-row items-center gap-3 border-b"><div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><Bot aria-hidden="true" /></div><div><CardTitle className="text-base">KsheeraLink demo assistant</CardTitle><CardDescription>Rule-based · grounded in saved farmer records</CardDescription></div><Badge variant="outline" className="ml-auto">Demo responses</Badge></CardHeader><CardContent className="flex flex-1 flex-col gap-5 p-4 sm:p-6"><div className="flex flex-1 flex-col gap-3 overflow-y-auto" aria-live="polite">{currentConversation.length ? currentConversation.map((item) => <div key={item.id} className={`max-w-[88%] rounded-2xl p-3 text-sm leading-relaxed ${item.role === 'user' ? 'ml-auto rounded-tr-sm bg-primary text-primary-foreground' : 'mr-auto rounded-tl-sm bg-secondary'}`}><p className="mb-1 text-[10px] font-semibold uppercase tracking-wide opacity-70">{item.role === 'user' ? 'You' : 'Assistant'}</p>{item.message}</div>) : <div className="flex flex-col gap-3"><div className="mr-auto max-w-xl rounded-2xl rounded-tl-sm bg-secondary p-4 text-sm">Namaste. I can answer questions about this month’s milk, pending payments, your latest collection, appointments, and coupons from your saved demo records.</div><div className="flex flex-wrap gap-2">{['How much milk did I deliver this month?', 'What is my pending payment?', 'When is my next appointment?', 'Which coupons are available?'].map((question) => <Button key={question} variant="outline" size="sm" onClick={() => setMessage(question)}>{question}</Button>)}</div></div>}</div><form onSubmit={send} className="flex flex-col gap-3 border-t pt-4 sm:flex-row"><Textarea aria-label="Ask the farmer assistant" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Ask about your dairy records…" maxLength={1000} rows={2} /><Button type="submit" disabled={working || !message.trim()}>{working ? <><LoaderCircle className="animate-spin" data-icon="inline-start" />Checking</> : <><Send data-icon="inline-start" />Send</>}</Button></form><p className="text-xs text-muted-foreground">Voice input is not enabled in this demo. Do not use this assistant for urgent veterinary decisions.</p></CardContent></Card>
  </div>
}

function RoadmapView({ refresh, title }: { refresh: () => Promise<unknown>; title: string }) {
  const [message, setMessage] = useState('')
  const [feature, setFeature] = useState('Mobile offline mode')
  const [working, setWorking] = useState(false)
  const features = [
    ['Mobile offline mode', 'Queue eligible records while offline and sync when connectivity returns.', 'Planned'],
    ['Voice-first Kannada', 'Explore voice navigation after supported browser and accessibility testing.', 'Planned'],
    ['Predictive payouts', 'Provide estimated settlement timing when a verified payment schedule is available.', 'Planned'],
  ]
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setWorking(true)
    try {
      await apiClient.post('/farmers/me/feature-feedback', { feature_name: feature, message: message.trim() })
      setMessage('')
      await refresh()
      toast.success('Feature feedback saved.')
    } catch (error) { toast.error(getErrorMessage(error, 'Unable to save feature feedback.')) }
    finally { setWorking(false) }
  }
  return <div className="flex flex-col gap-5"><SectionHeading title={title} description="These items are planned, not active features. Submit feedback to record your interest." />
    <div className="grid gap-4 md:grid-cols-3">{features.map(([name, description, status]) => <Card key={name}><CardHeader><div className="flex items-center justify-between gap-2"><Sparkles className="size-5 text-primary" aria-hidden="true" /><Badge variant="outline">{status}</Badge></div><CardTitle className="text-base">{name}</CardTitle><CardDescription>{description}</CardDescription></CardHeader></Card>)}</div>
    <Card><CardHeader><CardTitle>Share feedback</CardTitle><CardDescription>Feedback is persisted for review; it does not change feature availability.</CardDescription></CardHeader><CardContent><form onSubmit={submit} className="flex flex-col gap-4"><FieldGroup className="grid gap-4 sm:grid-cols-2"><Field><FieldLabel htmlFor="feedback-feature">Feature</FieldLabel><select id="feedback-feature" value={feature} onChange={(event) => setFeature(event.target.value)} className="h-10 rounded-lg border border-input bg-background px-3 text-sm">{features.map(([name]) => <option key={name}>{name}</option>)}</select></Field><Field><FieldLabel htmlFor="feedback-message">Your feedback</FieldLabel><Textarea id="feedback-message" minLength={5} maxLength={1000} required value={message} onChange={(event) => setMessage(event.target.value)} placeholder="What would make this feature useful?" /></Field></FieldGroup><Button type="submit" disabled={working}>{working ? 'Saving…' : 'Submit feedback'}</Button></form></CardContent></Card>
  </div>
}

export function FarmerServiceViews(props: FarmerServiceViewProps) {
  if (props.slug === 'appointments') return <AppointmentsView workspace={props.workspace} refresh={props.refresh} />
  if (props.slug === 'notifications') return <NotificationsView workspace={props.workspace} refresh={props.refresh} />
  if (props.slug === 'news') return <NewsView workspace={props.workspace} />
  if (props.slug === 'schemes') return <SchemesView workspace={props.workspace} />
  if (props.slug === 'chatbot') return <ChatbotView workspace={props.workspace} refresh={props.refresh} />
  if (props.slug === 'roadmap') return <RoadmapView title={props.title} refresh={props.refresh} />
  return <HelpView workspace={props.workspace} refresh={props.refresh} />
}
