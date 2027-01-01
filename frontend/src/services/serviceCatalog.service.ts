import apiClient from '@/services/apiClient';

export interface ServicePoint {
  id: string;
  parentId: string | null;
  name: string;
  description: string;
}

class ServiceCatalogService {
  async getServices(): Promise<ServicePoint[]> {
    const { data } = await apiClient.get<ServicePoint[]>('/services');
    return data;
  }
}

export default new ServiceCatalogService();
