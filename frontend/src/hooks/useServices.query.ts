import { useQuery } from '@tanstack/react-query';
import serviceCatalogService from '@/services/serviceCatalog.service';

export function useServicesQuery() {
  return useQuery({
    queryKey: ['services'],
    queryFn: () => serviceCatalogService.getServices(),
    staleTime: Infinity,
    networkMode: 'always',
    retry: false,
  });
}
