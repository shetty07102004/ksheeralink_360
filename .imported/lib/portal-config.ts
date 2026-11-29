import {
  LayoutDashboard, Droplets, BookOpen, Wallet, QrCode, ShoppingCart, Ticket,
  CalendarClock, FileBarChart, Newspaper, Bot, LifeBuoy, Landmark, Rocket,
  Settings, Database, Map, MapPin, Building2, Warehouse, Users, ShieldCheck,
  KeySquare, Bell, ScrollText, LineChart, HardDriveDownload, HardDriveUpload,
  Milk, PackageSearch, Tag, TrendingUp, Building, IndianRupee, Flame, Gavel,
  Dog, ScanLine, HeartPulse, Syringe, FileText, FilePlus2, BadgeCheck,
  RefreshCw, ClipboardCheck, PawPrint, Layers, CheckCircle2,
} from 'lucide-react'
import type { RoleConfig, RoleId } from '@/types'

export const ROLE_CONFIG: Record<RoleId, RoleConfig> = {
  farmer: {
    id: 'farmer',
    name: 'Farmer Portal',
    shortName: 'Farmer',
    audience: 'Dairy Farmer',
    accent: 'primary',
    icon: PawPrint,
    sections: [
      {
        title: 'Dashboard',
        items: [
          { label: 'Dashboard', slug: 'dashboard', icon: LayoutDashboard, kind: 'dashboard' },
        ],
      },
      {
        title: 'Milk & Money',
        items: [
          { label: 'Daily Milk Collection', slug: 'milk-collection', icon: Droplets, kind: 'table', dataset: 'milk-collection' },
          { label: 'Digital Passbook', slug: 'passbook', icon: BookOpen, kind: 'passbook', dataset: 'passbook' },
          { label: 'Payment Management', slug: 'payments', icon: Wallet, kind: 'table', dataset: 'payments' },
          { label: 'QR Digital Receipts', slug: 'receipts', icon: QrCode, kind: 'receipts' },
          { label: 'Reports', slug: 'reports', icon: FileBarChart, kind: 'table', dataset: 'reports' },
        ],
      },
      {
        title: 'Shopping & Booking',
        items: [
          { label: 'Product Purchase', slug: 'products', icon: ShoppingCart, kind: 'table', dataset: 'products' },
          { label: 'Coupons', slug: 'coupons', icon: Ticket, kind: 'table', dataset: 'coupons' },
          { label: 'Appointment Management', slug: 'appointments', icon: CalendarClock, kind: 'table', dataset: 'appointments' },
        ],
      },
      {
        title: 'Communication & Support',
        items: [
          { label: 'Notifications', slug: 'notifications', icon: Bell, kind: 'form' },
          { label: 'News & Announcements', slug: 'news', icon: Newspaper, kind: 'form' },
          { label: 'AI Chatbot & Voice Assistant', slug: 'chatbot', icon: Bot, kind: 'chatbot', badge: 'AI' },
          { label: 'Help Center', slug: 'support', icon: LifeBuoy, kind: 'help' },
        ],
      },
      {
        title: 'Services & Account',
        items: [
          { label: 'Government Schemes', slug: 'schemes', icon: Landmark, kind: 'schemes', badge: 'Demo' },
          { label: 'Upcoming Features', slug: 'roadmap', icon: Rocket, kind: 'roadmap', badge: 'Soon' },
          { label: 'Settings', slug: 'settings', icon: Settings, kind: 'settings' },
        ],
      },
    ],
  },

  'super-admin': {
    id: 'super-admin',
    name: 'Super Admin Console',
    shortName: 'Super Admin',
    audience: 'National Administrator',
    accent: 'primary',
    icon: ShieldCheck,
    sections: [
      {
        title: 'Overview',
        items: [
          { label: 'System Dashboard', slug: 'dashboard', icon: LayoutDashboard, kind: 'dashboard' },
          { label: 'Reports & Analytics', slug: 'analytics', icon: LineChart, kind: 'analytics' },
        ],
      },
      {
        title: 'Master Data',
        items: [
          { label: 'States', slug: 'states', icon: Map, kind: 'table', dataset: 'states' },
          { label: 'Districts', slug: 'districts', icon: MapPin, kind: 'table', dataset: 'districts' },
          { label: 'Taluks', slug: 'taluks', icon: Layers, kind: 'table', dataset: 'taluks' },
          { label: 'Villages', slug: 'villages', icon: Building, kind: 'table', dataset: 'villages' },
          { label: 'Dairy Societies', slug: 'societies', icon: Building2, kind: 'table', dataset: 'societies' },
          { label: 'Collection Centers', slug: 'collection-centers', icon: Warehouse, kind: 'table', dataset: 'collection-centers' },
        ],
      },
      {
        title: 'Access Control',
        items: [
          { label: 'Users', slug: 'users', icon: Users, kind: 'table', dataset: 'users' },
          { label: 'Roles', slug: 'roles', icon: ShieldCheck, kind: 'table', dataset: 'roles' },
          { label: 'Permissions', slug: 'permissions', icon: KeySquare, kind: 'table', dataset: 'permissions' },
        ],
      },
      {
        title: 'Governance',
        items: [
          { label: 'Notification Center', slug: 'notifications', icon: Bell, kind: 'form' },
          { label: 'Audit Logs', slug: 'audit-logs', icon: ScrollText, kind: 'table', dataset: 'audit-logs' },
          { label: 'Reports', slug: 'reports', icon: FileBarChart, kind: 'table', dataset: 'reports' },
        ],
      },
      {
        title: 'System',
        items: [
          { label: 'Backup', slug: 'backup', icon: HardDriveDownload, kind: 'table', dataset: 'backups' },
          { label: 'Restore', slug: 'restore', icon: HardDriveUpload, kind: 'form' },
          { label: 'Settings', slug: 'settings', icon: Settings, kind: 'settings' },
        ],
      },
    ],
  },

  'society-admin': {
    id: 'society-admin',
    name: 'Dairy Society Admin',
    shortName: 'Society Admin',
    audience: 'Cooperative Society',
    accent: 'primary',
    icon: Building2,
    sections: [
      {
        title: 'Overview',
        items: [
          { label: 'Dashboard', slug: 'dashboard', icon: LayoutDashboard, kind: 'dashboard' },
          { label: 'Reports & Analytics', slug: 'analytics', icon: LineChart, kind: 'analytics' },
        ],
      },
      {
        title: 'Operations',
        items: [
          { label: 'Farmer Management', slug: 'farmers', icon: Users, kind: 'table', dataset: 'farmers' },
          { label: 'Dairy Staff Management', slug: 'staff', icon: Users, kind: 'table', dataset: 'users' },
          { label: 'Milk Collection Management', slug: 'milk-collection', icon: Droplets, kind: 'table', dataset: 'milk-collection' },
          { label: 'Milk Rate Management', slug: 'milk-rates', icon: IndianRupee, kind: 'table', dataset: 'milk-rates' },
          { label: 'Inventory Management', slug: 'inventory', icon: PackageSearch, kind: 'table', dataset: 'inventory' },
        ],
      },
      {
        title: 'Insights',
        items: [
          { label: 'Report Management', slug: 'reports', icon: FileBarChart, kind: 'table', dataset: 'reports' },
          { label: 'Notification Management', slug: 'notifications', icon: Bell, kind: 'form' },
          { label: 'Analytics Dashboard', slug: 'analytics-dashboard', icon: LineChart, kind: 'analytics' },
          { label: 'Settings', slug: 'settings', icon: Settings, kind: 'settings' },
        ],
      },
    ],
  },

  'state-admin': {
    id: 'state-admin',
    name: 'State KMF Admin',
    shortName: 'State KMF',
    audience: 'State Federation',
    accent: 'primary',
    icon: Landmark,
    sections: [
      {
        title: 'Overview',
        items: [
          { label: 'Dashboard', slug: 'dashboard', icon: LayoutDashboard, kind: 'dashboard' },
        ],
      },
      {
        title: 'Analytics',
        items: [
          { label: 'District Comparison', slug: 'district-analytics', icon: Map, kind: 'analytics' },
          { label: 'Society Comparison', slug: 'society-analytics', icon: Building2, kind: 'analytics' },
          { label: 'Milk Production Analytics', slug: 'milk-analytics', icon: Milk, kind: 'analytics' },
          { label: 'Revenue Analytics', slug: 'revenue', icon: IndianRupee, kind: 'analytics' },
          { label: 'Heat Maps', slug: 'heat-maps', icon: Flame, kind: 'analytics' },
          { label: 'Farmer Statistics', slug: 'farmer-statistics', icon: Users, kind: 'analytics' },
          { label: 'Livestock Statistics', slug: 'livestock-statistics', icon: Dog, kind: 'analytics' },
        ],
      },
      {
        title: 'Governance',
        items: [
          { label: 'Policy Management', slug: 'policy', icon: Gavel, kind: 'form' },
          { label: 'Reports', slug: 'reports', icon: FileBarChart, kind: 'table', dataset: 'reports' },
        ],
      },
    ],
  },

  'ai-doctor': {
    id: 'ai-doctor',
    name: 'AI Doctor Portal',
    shortName: 'AI Doctor',
    audience: 'Veterinary Officer',
    accent: 'primary',
    icon: HeartPulse,
    sections: [
      {
        title: 'Overview',
        items: [
          { label: 'Dashboard', slug: 'dashboard', icon: LayoutDashboard, kind: 'dashboard' },
        ],
      },
      {
        title: 'Livestock',
        items: [
          { label: 'Animal Registration', slug: 'animal-registration', icon: FilePlus2, kind: 'form' },
          { label: 'Cow Management', slug: 'animals', icon: Dog, kind: 'table', dataset: 'animals' },
          { label: 'QR Scanner', slug: 'qr-scanner', icon: ScanLine, kind: 'receipts' },
          { label: 'New Insemination', slug: 'ai', icon: Syringe, kind: 'form' },
          { label: 'Animal History', slug: 'animal-history', icon: ClipboardCheck, kind: 'table', dataset: 'animals' },
          { label: 'Follow-up Reports', slug: 'follow-up', icon: FileBarChart, kind: 'table', dataset: 'reports' },
        ],
      },
      {
        title: 'Insights',
        items: [
          { label: 'Reports', slug: 'reports', icon: FileBarChart, kind: 'table', dataset: 'reports' },
          { label: 'Settings', slug: 'settings', icon: Settings, kind: 'settings' },
        ],
      },
    ],
  },

  'insurance-officer': {
    id: 'insurance-officer',
    name: 'Insurance Officer',
    shortName: 'Insurance',
    audience: 'Livestock Insurance',
    accent: 'primary',
    icon: BadgeCheck,
    sections: [
      {
        title: 'Overview',
        items: [
          { label: 'Dashboard', slug: 'dashboard', icon: LayoutDashboard, kind: 'dashboard' },
        ],
      },
      {
        title: 'Policies',
        items: [
          { label: 'Animal Registration', slug: 'animal-registration', icon: FilePlus2, kind: 'form' },
          { label: 'Policy Management', slug: 'policies', icon: FileText, kind: 'table', dataset: 'policies' },
          { label: 'Claim Verification', slug: 'claim-verification', icon: ClipboardCheck, kind: 'table', dataset: 'claims' },
          { label: 'Claim Approval', slug: 'claim-approval', icon: CheckCircle2, kind: 'table', dataset: 'claims' },
          { label: 'Claim Settlement', slug: 'settlement', icon: IndianRupee, kind: 'table', dataset: 'claims' },
          { label: 'Renewal Management', slug: 'renewal', icon: RefreshCw, kind: 'table', dataset: 'policies' },
          { label: 'Inspection Records', slug: 'inspection', icon: ScanLine, kind: 'table', dataset: 'inspections' },
        ],
      },
      {
        title: 'Insights',
        items: [
          { label: 'Reports', slug: 'reports', icon: FileBarChart, kind: 'table', dataset: 'reports' },
        ],
      },
    ],
  },
}

export const ROLE_ORDER: RoleId[] = [
  'farmer', 'super-admin', 'society-admin', 'state-admin', 'ai-doctor', 'insurance-officer',
]

export function getRole(id: string): RoleConfig | undefined {
  return ROLE_CONFIG[id as RoleId]
}

export function findNavItem(roleId: string, slug: string) {
  const role = getRole(roleId)
  if (!role) return undefined
  for (const section of role.sections) {
    const item = section.items.find((i) => i.slug === slug)
    if (item) return item
  }
  return undefined
}

export function allSlugs(roleId: string): string[] {
  const role = getRole(roleId)
  if (!role) return []
  return role.sections.flatMap((s) => s.items.map((i) => i.slug))
}
