import { apiClient } from "@/services/api";

export type GoWebStatusResponse = {
  connected: boolean;
  validKey: boolean;
  message: string;
  countryCount: number;
  languageCount: number;
  surveyCount: number;
  baseUrl: string;
  payloadId: string;
  hasKeyConfigured: boolean;
};

export type GoWebRemoteSurvey = {
  surveyID: string;
  surveyIDNum: number;
  surveyName: string;
  parentID?: string;
  clientID?: string;
  surveyCPI: string | number;
  cpiNum: number;
  surveyTargetCount: string | number;
  targetCountNum: number;
  LOI: string | number;
  loiNum: number;
  IR: string | number;
  irNum: number;
  countrieISOcode: string;
  languageCode?: string;
  languageCountryCode?: string;
  projectSupportedDevice?: string;
  studyType?: string;
  projectBrief?: string;
  remoteStatusCode?: string;
  remoteStatusLabel?: string;
  liveRemainingQuota?: number;
  quotaCount?: number;
  isImported: boolean;
  localSurveyId?: string;
  localStatus?: string;
  localRemainingQuota?: number;
  localExternalSurveyUrl?: string;
};

export type GoWebNormalizedQualification = {
  questionKey: string;
  questionTitle: string;
  type: "range" | "options";
  options: string[];
  ranges?: Array<{ min: string | number; max: string | number }>;
};

export type GoWebNormalizedQuotaGroup = {
  quotaId: string;
  label: string;
  remainingQuota: number;
  conditions: Array<{
    questionKey: string;
    answerKey?: string;
    text: string;
  }>;
};

export type GoWebSurveyFullDetails = {
  survey: GoWebRemoteSurvey;
  qualifications: GoWebNormalizedQualification[];
  quotas: GoWebNormalizedQuotaGroup[];
  registeredEntryUrl?: string | null;
};

export type GoWebRegisterResponse = {
  surveyID: string | number;
  surveyStatus?: string;
  SurveyEntryUrl: string;
  surveyTargetCount?: string | number;
  surveyCPI?: string | number;
  callbackLinks: {
    SuccessLink: string;
    disQualifiedLink: string;
    TermLink: string;
    OverQuotaLink: string;
  };
};

export type GoWebReconcileResponse = {
  TotalRecords: number;
  PONumber?: string;
  records: Array<{
    surveyID: number | string;
    pid: string;
    cpc: string | number;
    isRejected: number;
  }>;
};

export const goWebSurveysApi = {
  async getStatus(): Promise<GoWebStatusResponse> {
    const res = await apiClient.get<{ data: GoWebStatusResponse }>("/gowebsurveys/status");
    return res.data.data;
  },

  async updateCredentials(payload: {
    apiKey: string;
    payloadId: string;
    baseUrl?: string;
  }): Promise<GoWebStatusResponse> {
    const res = await apiClient.post<{ data: GoWebStatusResponse }>(
      "/gowebsurveys/credentials",
      payload
    );
    return res.data.data;
  },

  async getRemoteSurveys(): Promise<{
    surveys: GoWebRemoteSurvey[];
    countries: Array<{ code: string; name: string }>;
    requiresValidKey?: boolean;
  }> {
    const res = await apiClient.get<{
      data: {
        surveys: GoWebRemoteSurvey[];
        countries: Array<{ code: string; name: string }>;
        requiresValidKey?: boolean;
      };
    }>("/gowebsurveys/surveys", { timeout: 60_000 });
    return res.data.data;
  },

  async getSurveyDetails(surveyId: string | number): Promise<GoWebSurveyFullDetails> {
    const res = await apiClient.get<{ data: GoWebSurveyFullDetails }>(
      `/gowebsurveys/surveys/${surveyId}`
    );
    return res.data.data;
  },

  async syncQuotaStatus(surveyId: string | number): Promise<{
    quotas: GoWebNormalizedQuotaGroup[];
    updated: boolean;
  }> {
    const res = await apiClient.get<{
      data: { quotas: GoWebNormalizedQuotaGroup[]; updated: boolean };
    }>(`/gowebsurveys/surveys/${surveyId}/quotas`);
    return res.data.data;
  },

  async registerEntryLink(
    surveyId: string | number,
    options?: { callbackOrigin?: string; useStaticLink?: 0 | 1 }
  ): Promise<GoWebRegisterResponse> {
    const res = await apiClient.post<{ data: GoWebRegisterResponse }>(
      `/gowebsurveys/surveys/${surveyId}/register`,
      options ?? {}
    );
    return res.data.data;
  },

  async getReconcileList(surveyId: string | number): Promise<GoWebReconcileResponse> {
    const res = await apiClient.get<{ data: GoWebReconcileResponse }>(
      `/gowebsurveys/surveys/${surveyId}/reconcile`
    );
    return res.data.data;
  },

  async importSurvey(
    surveyId: string | number,
    options?: {
      autoActivate?: boolean;
      defaultStatus?: string;
      surveyAudience?: string;
      callbackOrigin?: string;
    }
  ): Promise<{ survey: unknown; isNew: boolean; entryUrl: string }> {
    const res = await apiClient.post<{
      data: { survey: unknown; isNew: boolean; entryUrl: string };
    }>(`/gowebsurveys/surveys/${surveyId}/import`, {
      surveyAudience: "internal",
      ...options,
    });
    return res.data.data;
  },

  async importSelected(
    surveyIds: Array<string | number>,
    options?: {
      autoActivate?: boolean;
      syncQualifications?: boolean;
      defaultStatus?: string;
      surveyAudience?: string;
      callbackOrigin?: string;
      onProgress?: (progress: {
        processed: number;
        total: number;
        created: number;
        updated: number;
        failed: number;
        importedIds: string[];
      }) => void;
    }
  ): Promise<{
    totalRemote: number;
    created: number;
    updated: number;
    failed: number;
    errors: string[];
    importedIds: string[];
    importedSurveyIds: Record<string, string>;
  }> {
    const CHUNK_SIZE = 6;
    const CONCURRENCY = 2;
    const chunks: Array<Array<string | number>> = [];
    for (let i = 0; i < surveyIds.length; i += CHUNK_SIZE) {
      chunks.push(surveyIds.slice(i, i + CHUNK_SIZE));
    }

    const { onProgress, ...payloadOptions } = options ?? {};
    let totalRemote = 0;
    let created = 0;
    let updated = 0;
    let failed = 0;
    let processed = 0;
    const errors: string[] = [];
    const importedIds: string[] = [];
    const importedSurveyIds: Record<string, string> = {};

    let cursor = 0;
    const workers = Array.from(
      { length: Math.min(CONCURRENCY, Math.max(1, chunks.length)) },
      async () => {
        while (cursor < chunks.length) {
          const chunk = chunks[cursor++];
          const res = await apiClient.post<{
            data: {
              totalRemote: number;
              created: number;
              updated: number;
              failed: number;
              errors: string[];
              importedSurveyIds?: Record<string, string>;
            };
          }>(
            "/gowebsurveys/import-selected",
            {
              surveyIds: chunk,
              surveyAudience: "internal",
              syncQualifications: true,
              ...payloadOptions,
            },
            { timeout: 120_000 }
          );
          const d = res.data.data;
          totalRemote += d?.totalRemote ?? 0;
          created += d?.created ?? 0;
          updated += d?.updated ?? 0;
          failed += d?.failed ?? 0;
          processed += chunk.length;
          if (d?.errors?.length) {
            errors.push(...d.errors);
          }
          if (d?.importedSurveyIds) {
            Object.assign(importedSurveyIds, d.importedSurveyIds);
          }
          const errorIdSet = new Set(
            (d?.errors ?? []).map((msg) => {
              const m = msg.match(/Survey\s+([^\s:]+)/i);
              return m ? m[1] : "";
            })
          );
          for (const id of chunk) {
            const idStr = String(id);
            if (!errorIdSet.has(idStr)) {
              importedIds.push(idStr);
            }
          }
          onProgress?.({
            processed: Math.min(processed, surveyIds.length),
            total: surveyIds.length,
            created,
            updated,
            failed,
            importedIds: [...importedIds],
          });
        }
      }
    );

    await Promise.all(workers);

    return { totalRemote, created, updated, failed, errors, importedIds, importedSurveyIds };
  },

  async removeImportedSurvey(
    surveyId: string | number
  ): Promise<{ removed: boolean; deletedAllocations: number }> {
    const res = await apiClient.delete<{
      data: { removed: boolean; deletedAllocations: number };
    }>(`/gowebsurveys/surveys/${surveyId}/import`);
    return res.data.data;
  },

  async syncActiveStatuses(): Promise<{
    checkedActiveCount: number;
    remoteActiveCount: number;
    pausedCount: number;
    completedCount: number;
    allocationsUpdated: number;
    skipped: boolean;
    error?: string;
  }> {
    const res = await apiClient.post<{
      data: {
        checkedActiveCount: number;
        remoteActiveCount: number;
        pausedCount: number;
        completedCount: number;
        allocationsUpdated: number;
        skipped: boolean;
        error?: string;
      };
    }>("/gowebsurveys/sync-status");
    return res.data.data;
  },
};
