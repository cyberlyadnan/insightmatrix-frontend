import { apiClient } from "@/services/api";
import type {
  PanelQuotaGroupStatus,
  PanelSurveyAudience,
  PanelSurveyDeviceType,
  PanelSurveyGenderTarget,
  PanelSurveyStatus,
} from "@/constants/panel-survey";
import type { PanelRoutingEventType } from "@/constants/panel-survey-routing";

export type PanelSurveyProviderSummary = {
  id: string;
  companyName: string;
  companyCode: string;
};

export type PanelSurveyQuotaGroup = {
  id: string;
  groupName: string;
  groupDescription: string;
  totalQuota: number;
  remainingQuota: number;
  status: PanelQuotaGroupStatus;
};

export type PanelSurvey = {
  id: string;
  surveyName: string;
  publicSurveyName?: string;
  surveyCode: string;
  externalSurveyId: string;
  providerId: string;
  provider: PanelSurveyProviderSummary | null;
  surveyStatus: PanelSurveyStatus;
  surveyAudience?: PanelSurveyAudience;
  externalSurveyUrl: string;
  supplierProjectPid: string;
  trackingParameterName: string;
  participantQueryParam: string;
  targetCountries: string[];
  targetGender: PanelSurveyGenderTarget;
  targetAgeMin: number | null;
  targetAgeMax: number | null;
  targetProfessions: string[];
  targetIndustries: string[];
  targetCompanySizes: string[];
  targetDevices: PanelSurveyDeviceType[];
  targetLanguages: string[];
  incidenceRate: number | null;
  estimatedLOI: number | null;
  payoutToUser: number | null;
  revenuePerComplete: number | null;
  /** Supplier fee (money) for B2B invoicing — not member points. */
  companyBillingAmount: number;
  companyBillingTaxPercent: number;
  totalQuota: number;
  remainingQuota: number;
  /** Present on list responses — count of vendor allocations for this survey. */
  vendorCount?: number;
  /** Present on list responses — sum of allocation completedCount. */
  liveCompletes?: number;
  dynamicQuotaGroups: PanelSurveyQuotaGroup[];
  surveyPriority: number;
  maxMemberAttempts: number;
  startDate: string | null;
  endDate: string | null;
  notes: string;
  panelShareLink: string;
  panelShareLinkExample: string;
  createdAt: string | null;
  updatedAt: string | null;
};

export type PanelSurveyPublic = {
  id: string;
  surveyName: string;
  publicSurveyName?: string;
  incidenceRate: number | null;
  estimatedLOI: number | null;
  payoutToUser: number | null;
  targetCountries: string[];
  surveyStatus: PanelSurveyStatus;
  externalSurveyUrl: string;
  trackingParameterName: string;
  participantQueryParam: string;
  providerName: string | null;
  providerCode: string | null;
};

export type PanelSurveyAnalyticsQuotaRow = {
  groupId: string;
  groupName: string;
  totalQuota: number;
  remainingQuota: number;
  filledSlots: number;
  completes: number;
  terminates: number;
  screenouts: number;
  otherRoutingEvents: number;
};

export type PanelSurveyAnalytics = {
  surveyId: string;
  surveyCode: string;
  surveyName: string;
  summary: {
    completes: number;
    terminates: number;
    screenouts: number;
    quotaFull: number;
    qualityReject: number;
    duplicate: number;
    surveyLevelOther: number;
    totalEvents: number;
    lastEventAt: string | null;
  };
  quotaGroups: PanelSurveyAnalyticsQuotaRow[];
  recentEvents: Array<{
    eventType: PanelRoutingEventType;
    quotaGroupName: string;
    supplierParticipantRef: string;
    createdAt: string | null;
  }>;
};

export type PanelSurveyPayload = {
  surveyName: string;
  publicSurveyName?: string;
  surveyCode: string;
  externalSurveyId?: string;
  providerId: string;
  surveyStatus?: PanelSurveyStatus;
  surveyAudience?: PanelSurveyAudience;
  externalSurveyUrl: string;
  supplierProjectPid?: string;
  trackingParameterName?: string;
  participantQueryParam?: string;
  targetCountries?: string[];
  targetGender?: PanelSurveyGenderTarget;
  targetAgeMin?: number | null;
  targetAgeMax?: number | null;
  targetProfessions?: string[];
  targetIndustries?: string[];
  targetCompanySizes?: string[];
  targetDevices?: PanelSurveyDeviceType[];
  targetLanguages?: string[];
  incidenceRate?: number | null;
  estimatedLOI?: number | null;
  payoutToUser?: number | null;
  revenuePerComplete?: number | null;
  companyBillingAmount?: number;
  companyBillingTaxPercent?: number;
  totalQuota?: number;
  remainingQuota?: number;
  dynamicQuotaGroups?: Array<{
    groupName: string;
    groupDescription?: string;
    totalQuota: number;
    remainingQuota: number;
    status?: PanelQuotaGroupStatus;
  }>;
  surveyPriority?: number;
  maxMemberAttempts?: number;
  startDate?: string | null;
  endDate?: string | null;
  notes?: string;
};

type ApiEnvelope<T> = {
  success: boolean;
  message?: string;
  data: T;
  meta?: { page: number; pageSize: number; total: number; totalPages: number };
};

export type PanelSurveySeedResult = {
  inserted: number;
  updated: number;
  skipped: number;
  definitions: number;
  warnings: string[];
};

export async function seedDemoPanelSurveys(): Promise<PanelSurveySeedResult> {
  const { data } = await apiClient.post<ApiEnvelope<PanelSurveySeedResult>>("/panel-surveys/seed");
  return data.data;
}

export async function listPanelSurveys(
  params?: {
    page?: number;
    pageSize?: number;
    search?: string;
    providerId?: string;
    source?: "all" | "sherpa" | "goweb" | "other";
    country?: string;
    surveyStatus?: PanelSurveyStatus | "";
    surveyAudience?: PanelSurveyAudience | "";
    summary?: boolean;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
  },
  signal?: AbortSignal
) {
  const { data } = await apiClient.get<ApiEnvelope<PanelSurvey[]>>("/panel-surveys", {
    signal,
    params: {
      ...params,
      surveyStatus: params?.surveyStatus === "" ? undefined : params?.surveyStatus,
      surveyAudience: params?.surveyAudience === "" ? undefined : params?.surveyAudience,
      providerId: params?.providerId || undefined,
      source: params?.source && params.source !== "all" ? params.source : undefined,
    },
  });
  return {
    items: data.data,
    meta: data.meta ?? {
      page: 1,
      pageSize: 20,
      total: data.data?.length ?? 0,
      totalPages: 1,
    },
  };
}

/** Loads every page of panel surveys in parallel so callers never hit a 1000-row cap. */
export async function listAllPanelSurveys(
  params?: Omit<Parameters<typeof listPanelSurveys>[0], "page" | "pageSize">
) {
  const { fetchAllPages } = await import("@/lib/fetch-all-pages");
  return fetchAllPages(
    (page, pageSize) => listPanelSurveys({ summary: true, ...params, page, pageSize }),
    2000
  );
}

export async function getPanelSurveyAnalytics(id: string): Promise<PanelSurveyAnalytics> {
  const { data } = await apiClient.get<ApiEnvelope<PanelSurveyAnalytics>>(
    `/panel-surveys/${id}/analytics`
  );
  return data.data;
}

export async function getPanelSurvey(id: string): Promise<PanelSurvey> {
  const { data } = await apiClient.get<ApiEnvelope<PanelSurvey>>(`/panel-surveys/${id}`);
  return data.data;
}

export async function getPublicPanelSurvey(id: string): Promise<PanelSurveyPublic> {
  const { data } = await apiClient.get<ApiEnvelope<PanelSurveyPublic>>(
    `/panel-surveys/public/${id}`
  );
  return data.data;
}

export async function createPanelSurvey(payload: PanelSurveyPayload): Promise<PanelSurvey> {
  const { data } = await apiClient.post<ApiEnvelope<PanelSurvey>>("/panel-surveys", payload);
  return data.data;
}

export async function updatePanelSurvey(
  id: string,
  payload: Partial<PanelSurveyPayload>
): Promise<PanelSurvey> {
  const { data } = await apiClient.patch<ApiEnvelope<PanelSurvey>>(`/panel-surveys/${id}`, payload);
  return data.data;
}

export async function patchPanelSurveyStatus(
  id: string,
  surveyStatus: PanelSurveyStatus
): Promise<PanelSurvey> {
  const { data } = await apiClient.patch<ApiEnvelope<PanelSurvey>>(`/panel-surveys/${id}/status`, {
    surveyStatus,
  });
  return data.data;
}

export type ProviderSyncStatusSummary = {
  lastRunAt: string;
  trigger: "scheduler" | "manual" | "catalog";
  goweb: {
    checkedActiveCount: number;
    remoteActiveCount: number;
    pausedCount: number;
    completedCount: number;
    allocationsUpdated: number;
    skipped: boolean;
    error?: string;
  };
  surveysherpa: {
    checkedActiveCount: number;
    remoteActiveCount: number;
    pausedCount: number;
    completedCount: number;
    allocationsUpdated: number;
    skipped: boolean;
    error?: string;
  };
};

export async function syncProviderStatuses(): Promise<ProviderSyncStatusSummary> {
  const { data } = await apiClient.post<ApiEnvelope<ProviderSyncStatusSummary>>(
    "/panel-surveys/sync-status"
  );
  return data.data;
}

export async function deletePanelSurvey(id: string): Promise<void> {
  await apiClient.delete(`/panel-surveys/${id}`);
}

export async function batchDeletePanelSurveys(
  ids: string[]
): Promise<{ deleted: number; deletedAllocations: number }> {
  const { data } = await apiClient.post<
    ApiEnvelope<{ deleted: number; deletedAllocations: number }>
  >("/panel-surveys/batch-delete", { ids }, { timeout: 60_000 });
  return data.data;
}
