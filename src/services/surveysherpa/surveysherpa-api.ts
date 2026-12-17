import { apiClient } from "@/services/api";

export type SurveySherpaLanguage = {
  id: number;
  country_name?: string;
  country_code?: string;
  language_name?: string;
  language_code?: string;
  language?: string;
  name?: string;
};

export type SurveySherpaSurveyQualification = {
  questionKey: string;
  questionText: string;
  questionType: string;
  options: string[];
};

export type SurveySherpaRemoteSurvey = {
  survey_id: number;
  survey_name: string;
  description?: string;
  lang_id: number;
  complete_required: number;
  loi: number;
  ir: number;
  cpi: number;
  url: string;
  created_at?: string;
  modifiedDate?: string;
  isImported?: boolean;
  localSurveyId?: string;
  localStatus?: string;
  localRemainingQuota?: number;
};

export type SurveySherpaStatusResponse = {
  connected: boolean;
  validKey: boolean;
  message: string;
  languageCount: number;
  languages: SurveySherpaLanguage[];
  baseUrl: string;
  hasKeyConfigured: boolean;
};

export type SurveySherpaSurveyDetails = SurveySherpaRemoteSurvey & {
  qualifications: SurveySherpaSurveyQualification[];
};

export type SurveySherpaStats = {
  survey_id: number;
  total_entrance: number;
  total_completes: number;
};

export const surveySherpaApi = {
  /**
   * Check connection status and test API key
   */
  async getStatus(): Promise<SurveySherpaStatusResponse> {
    const res = await apiClient.get<{ data: SurveySherpaStatusResponse }>("/surveysherpa/status");
    return res.data.data;
  },

  /**
   * Update runtime credentials
   */
  async updateCredentials(
    accessKey: string,
    baseUrl?: string
  ): Promise<SurveySherpaStatusResponse> {
    const res = await apiClient.post<{ data: SurveySherpaStatusResponse }>(
      "/surveysherpa/credentials",
      {
        accessKey,
        baseUrl,
      }
    );
    return res.data.data;
  },

  /**
   * Get supported languages
   */
  async getDefinitions(): Promise<SurveySherpaLanguage[]> {
    const res = await apiClient.get<{ data: SurveySherpaLanguage[] }>("/surveysherpa/definitions");
    return res.data.data;
  },

  /**
   * Get remote surveys with local import status
   */
  async getRemoteSurveys(): Promise<{
    surveys: SurveySherpaRemoteSurvey[];
    languages: { id: number; name: string }[];
    requiresValidKey?: boolean;
  }> {
    const res = await apiClient.get<{
      data: {
        surveys: SurveySherpaRemoteSurvey[];
        languages: { id: number; name: string }[];
        requiresValidKey?: boolean;
      };
    }>("/surveysherpa/surveys");
    return res.data.data;
  },

  /**
   * Get specific survey details + screener qualifications
   */
  async getSurveyDetails(surveyId: number): Promise<SurveySherpaSurveyDetails> {
    const res = await apiClient.get<{ data: SurveySherpaSurveyDetails }>(
      `/surveysherpa/surveys/${surveyId}`
    );
    return res.data.data;
  },

  /**
   * Get live stats
   */
  async getSurveyStats(
    surveyId: number
  ): Promise<{ stats: SurveySherpaStats | null; updated: boolean }> {
    const res = await apiClient.get<{
      data: { stats: SurveySherpaStats | null; updated: boolean };
    }>(`/surveysherpa/surveys/${surveyId}/stats`);
    return res.data.data;
  },

  /**
   * Import single survey into InsightMatrix PanelSurvey
   */
  async importSurvey(
    surveyId: number,
    options?: { autoActivate?: boolean; defaultStatus?: string; surveyAudience?: string }
  ): Promise<{ survey: unknown; isNew: boolean }> {
    const res = await apiClient.post<{ data: { survey: unknown; isNew: boolean } }>(
      `/surveysherpa/surveys/${surveyId}/import`,
      { surveyAudience: "internal", ...options }
    );
    return res.data.data;
  },

  /**
   * Remove an imported SurveySherpa survey from InsightMatrix PanelSurvey
   */
  async removeImportedSurvey(
    surveyId: number
  ): Promise<{ removed: boolean; deletedAllocations: number }> {
    const res = await apiClient.delete<{
      data: { removed: boolean; deletedAllocations: number };
    }>(`/surveysherpa/surveys/${surveyId}/import`);
    return res.data.data;
  },

  /**
   * Import selected surveys into InsightMatrix PanelSurvey in batches
   */
  async importSelected(
    surveyIds: Array<number | string>,
    options?: {
      autoActivate?: boolean;
      syncQualifications?: boolean;
      defaultStatus?: string;
      surveyAudience?: string;
      onProgress?: (progress: {
        processed: number;
        total: number;
        created: number;
        updated: number;
        failed: number;
        importedIds: number[];
      }) => void;
    }
  ): Promise<{
    totalRemote: number;
    created: number;
    updated: number;
    failed: number;
    errors: string[];
    importedIds: number[];
    importedSurveyIds: Record<string, string>;
  }> {
    const CHUNK_SIZE = 6;
    const CONCURRENCY = 2;
    const cleanIds = Array.from(
      new Set(surveyIds.map((id) => Number(id)).filter((id) => Number.isFinite(id) && id > 0))
    );
    const chunks: number[][] = [];
    for (let i = 0; i < cleanIds.length; i += CHUNK_SIZE) {
      chunks.push(cleanIds.slice(i, i + CHUNK_SIZE));
    }

    const { onProgress, ...payloadOptions } = options ?? {};
    let totalRemote = 0;
    let created = 0;
    let updated = 0;
    let failed = 0;
    let processed = 0;
    const errors: string[] = [];
    const importedIds: number[] = [];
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
            "/surveysherpa/import-selected",
            {
              surveyIds: chunk,
              autoActivate: true,
              syncQualifications: true,
              surveyAudience: "internal",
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
              const m = msg.match(/Survey\s+(\d+)/i);
              return m ? Number(m[1]) : 0;
            })
          );
          for (const id of chunk) {
            if (!errorIdSet.has(id)) {
              importedIds.push(id);
            }
          }
          onProgress?.({
            processed: Math.min(processed, cleanIds.length),
            total: cleanIds.length,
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

  /**
   * Trigger full sync of all surveys
   */
  async syncAll(options?: {
    autoActivate?: boolean;
    syncQualifications?: boolean;
    defaultStatus?: string;
    surveyAudience?: string;
  }): Promise<{
    totalRemote: number;
    created: number;
    updated: number;
    failed: number;
    errors: string[];
  }> {
    const res = await apiClient.post<{
      data: {
        totalRemote: number;
        created: number;
        updated: number;
        failed: number;
        errors: string[];
      };
    }>("/surveysherpa/sync", { surveyAudience: "internal", ...options });
    return res.data.data;
  },

  /**
   * Check locally active SurveySherpa studies and mark inactive remote ones inactive locally
   */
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
    }>("/surveysherpa/sync-status");
    return res.data.data;
  },
};
