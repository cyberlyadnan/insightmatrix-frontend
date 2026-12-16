import { apiClient } from "@/services/api";
import type {
  VendorAllocationAnalytics,
  VendorAllocationListMeta,
  VendorSurveyAllocation,
} from "@/types/vendor-allocation";

type ApiEnvelope<T> = {
  success: boolean;
  message?: string;
  data: T;
  meta?: VendorAllocationListMeta;
};

export type CreateVendorAllocationPayload = {
  panelSurveyId: string;
  vendorId: string;
  allocatedQuota: number;
  vendorCpi?: number;
  clientCpi?: number;
  startDate?: string | null;
  endDate?: string | null;
  notes?: string;
};

export async function getVendorAllocation(id: string) {
  const { data } = await apiClient.get<ApiEnvelope<VendorSurveyAllocation>>(
    `/vendor-allocations/${id}`
  );
  return data.data;
}

export async function listVendorAllocations(params?: {
  page?: number;
  pageSize?: number;
  panelSurveyId?: string;
  vendorId?: string;
  status?: string;
  vendorResponseStatus?: string;
  search?: string;
}) {
  const { data } = await apiClient.get<ApiEnvelope<VendorSurveyAllocation[]>>(
    "/vendor-allocations",
    {
      params,
    }
  );
  return { items: data.data, meta: data.meta };
}

export async function listPanelSurveyVendorAllocations(
  surveyId: string,
  params?: { page?: number; pageSize?: number }
) {
  const { data } = await apiClient.get<ApiEnvelope<VendorSurveyAllocation[]>>(
    `/panel-surveys/${surveyId}/vendor-allocations`,
    { params }
  );
  return { items: data.data, meta: data.meta };
}

export async function createVendorAllocation(payload: CreateVendorAllocationPayload) {
  const { data } = await apiClient.post<ApiEnvelope<VendorSurveyAllocation>>(
    "/vendor-allocations",
    payload
  );
  return data.data;
}

export async function createVendorAllocationsBatch(
  allocations: CreateVendorAllocationPayload[]
): Promise<{
  created: VendorSurveyAllocation[];
  skipped: number;
  failed: number;
  errors: string[];
}> {
  const BATCH_CHUNK_SIZE = 500;
  const created: VendorSurveyAllocation[] = [];
  let skipped = 0;
  let failed = 0;
  const errors: string[] = [];

  for (let i = 0; i < allocations.length; i += BATCH_CHUNK_SIZE) {
    const chunk = allocations.slice(i, i + BATCH_CHUNK_SIZE);
    const { data } = await apiClient.post<
      ApiEnvelope<{
        created: VendorSurveyAllocation[];
        skipped: number;
        failed: number;
        errors: string[];
      }>
    >("/vendor-allocations/batch", { allocations: chunk }, { timeout: 180_000 });

    if (data.data?.created?.length) created.push(...data.data.created);
    skipped += data.data?.skipped ?? 0;
    failed += data.data?.failed ?? 0;
    if (data.data?.errors?.length) errors.push(...data.data.errors);
  }

  return { created, skipped, failed, errors };
}

export async function batchDeleteVendorAllocations(
  ids: string[],
  force = true
): Promise<{ deleted: number; failed: number; errors: string[] }> {
  const { data } = await apiClient.post<
    ApiEnvelope<{ deleted: number; failed: number; errors: string[] }>
  >("/vendor-allocations/batch-delete", { ids, force }, { timeout: 60_000 });
  return data.data;
}

export async function updateVendorAllocation(
  id: string,
  payload: Partial<CreateVendorAllocationPayload>
) {
  const { data } = await apiClient.patch<ApiEnvelope<VendorSurveyAllocation>>(
    `/vendor-allocations/${id}`,
    payload
  );
  return data.data;
}

export async function pauseVendorAllocation(id: string) {
  const { data } = await apiClient.post<ApiEnvelope<VendorSurveyAllocation>>(
    `/vendor-allocations/${id}/pause`
  );
  return data.data;
}

export async function resumeVendorAllocation(id: string) {
  const { data } = await apiClient.post<ApiEnvelope<VendorSurveyAllocation>>(
    `/vendor-allocations/${id}/resume`
  );
  return data.data;
}

export async function closeVendorAllocation(id: string) {
  const { data } = await apiClient.post<ApiEnvelope<VendorSurveyAllocation>>(
    `/vendor-allocations/${id}/close`
  );
  return data.data;
}

export async function deleteVendorAllocation(id: string, force = false) {
  await apiClient.delete(`/vendor-allocations/${id}`, {
    params: force ? { force: "true" } : undefined,
  });
}

export async function getVendorAllocationAnalytics(id: string) {
  const { data } = await apiClient.get<ApiEnvelope<VendorAllocationAnalytics>>(
    `/vendor-allocations/${id}/analytics`
  );
  return data.data;
}
