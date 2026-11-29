import { apiConfig, apiEndpoints } from '@/services/api/config'
import { apiClient } from '@/services/api/client'
import { mockGet, mockMutation } from '@/services/api/mock-transport'
import { resourceRepository } from './repositories'
import type { DashboardOverview, ResourceList } from './types'

export const resourceService = {
  list: (resource: string) => resourceRepository.list(resource),
  create: <T>(resource: string, payload: T) => resourceRepository.create(resource, payload),
}

export const dashboardService = {
  overview: () => apiConfig.mock ? mockGet<DashboardOverview>(apiEndpoints.dashboard) : apiClient.get<DashboardOverview>(apiEndpoints.dashboard),
}

export const domainServices = {
  farmers: { list: () => resourceService.list('farmers') },
  milk: { list: () => resourceService.list('milk') },
  payments: { list: () => resourceService.list('payments') },
  products: { list: () => resourceService.list('products'), purchase: <T>(payload: T) => apiConfig.mock ? mockMutation(payload) : apiClient.post<T>(apiEndpoints.products, payload) },
  appointments: { list: () => resourceService.list('appointments'), create: <T>(payload: T) => resourceService.create('appointments', payload) },
  coupons: { list: () => resourceService.list('coupons') },
  reports: { list: () => resourceService.list('reports') },
  notifications: { list: () => resourceService.list('notifications') },
  animals: { list: () => resourceService.list('animals') },
  insurance: { list: () => resourceService.list('insurance') },
  doctors: { list: () => resourceService.list('doctors') },
  users: { list: () => resourceService.list('users') },
  roles: { list: () => resourceService.list('roles') },
  analytics: { list: () => resourceService.list('analytics') },
}

export type DomainResource = keyof typeof domainServices
