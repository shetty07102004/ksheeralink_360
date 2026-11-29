import { apiConfig, apiEndpoints } from '@/services/api/config'
import { mockGet, mockMutation } from '@/services/api/mock-transport'
import { apiClient } from '@/services/api/client'
import type { ResourceList } from './types'

export interface ResourceRepository { list(resource: string): Promise<ResourceList>; create<T>(resource: string, payload: T): Promise<T> }

export class ApiResourceRepository implements ResourceRepository {
  async list(resource: string) { return apiClient.get<ResourceList>(`${apiEndpoints[resource as keyof typeof apiEndpoints] ?? `/${resource}`}`) }
  async create<T>(resource: string, payload: T) { return apiClient.post<T>(`${apiEndpoints[resource as keyof typeof apiEndpoints] ?? `/${resource}`}`, payload) }
}

export class MockResourceRepository implements ResourceRepository {
  async list(resource: string) { return mockGet<ResourceList>(`${apiEndpoints[resource as keyof typeof apiEndpoints] ?? `/${resource}`}`) }
  async create<T>(_resource: string, payload: T) { return mockMutation(payload) }
}

export const resourceRepository: ResourceRepository = apiConfig.mock ? new MockResourceRepository() : new ApiResourceRepository()
