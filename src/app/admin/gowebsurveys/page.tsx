"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coins,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileCheck2,
  Filter,
  Globe,
  Key,
  Layers,
  Link2,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { adminFilterSelectClass } from "@/components/crm/admin-table";
import { PageHeader } from "@/components/crm/page-help";
import { CustomDropdown } from "@/components/ui/custom-dropdown";
import { formatCountryName } from "@/constants/country-iso-codes";
import {
  goWebSurveysApi,
  type GoWebReconcileResponse,
  type GoWebRegisterResponse,
  type GoWebRemoteSurvey,
  type GoWebSurveyFullDetails,
} from "@/services/gowebsurveys/gowebsurveys-api";
import { downloadCsv } from "@/utils/download-csv";

function formatCpi(val: unknown): string {
  const num = Number(val);
  return Number.isFinite(num) ? num.toFixed(2) : "0.00";
}

function getErrorMessage(err: unknown, fallback: string): string {
  const ax = err as { response?: { data?: { message?: string } }; message?: string };
  return ax?.response?.data?.message || ax?.message || fallback;
}

const STAT_TONES = {
  emerald: {
    cardBg: "bg-gradient-to-br from-emerald-50/90 via-teal-50/40 to-white",
    cardBorder:
      "border-emerald-200/80 hover:border-emerald-400 hover:shadow-xl hover:shadow-emerald-500/10",
    iconBox:
      "bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-500/30",
    labelColor: "text-emerald-900/80",
    valueColor: "text-emerald-700",
    hintBadge: "text-emerald-700 bg-emerald-100/80 border border-emerald-200/70",
  },
  blue: {
    cardBg: "bg-gradient-to-br from-blue-50/90 via-indigo-50/40 to-white",
    cardBorder: "border-blue-200/80 hover:border-blue-400 hover:shadow-xl hover:shadow-blue-500/10",
    iconBox:
      "bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/30",
    labelColor: "text-blue-900/80",
    valueColor: "text-blue-700",
    hintBadge: "text-blue-700 bg-blue-100/80 border border-blue-200/70",
  },
  amber: {
    cardBg: "bg-gradient-to-br from-amber-50/90 via-orange-50/40 to-white",
    cardBorder:
      "border-amber-200/80 hover:border-amber-400 hover:shadow-xl hover:shadow-amber-500/10",
    iconBox:
      "bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md shadow-amber-500/30",
    labelColor: "text-amber-900/80",
    valueColor: "text-amber-700",
    hintBadge: "text-amber-700 bg-amber-100/80 border border-amber-200/70",
  },
  violet: {
    cardBg: "bg-gradient-to-br from-purple-50/90 via-violet-50/40 to-white",
    cardBorder:
      "border-purple-200/80 hover:border-purple-400 hover:shadow-xl hover:shadow-purple-500/10",
    iconBox:
      "bg-gradient-to-br from-purple-600 to-violet-600 text-white shadow-md shadow-purple-500/30",
    labelColor: "text-purple-900/80",
    valueColor: "text-purple-700",
    hintBadge: "text-purple-700 bg-purple-100/80 border border-purple-200/70",
  },
};

type ModalTab = "qualifications" | "quotas" | "entry" | "reconcile";

export default function GoWebSurveysAdminPage() {
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCountry, setSelectedCountry] = useState<string>("all");
  const [importFilter, setImportFilter] = useState<"all" | "imported" | "not_imported">("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [selectedSurveyIds, setSelectedSurveyIds] = useState<string[]>([]);
  const [showConfig, setShowConfig] = useState(false);
  const [showSecretKey, setShowSecretKey] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [payloadIdInput, setPayloadIdInput] = useState("2045");
  const [baseUrlInput, setBaseUrlInput] = useState("https://api.gowebsurveys.com");

  const [selectedDetails, setSelectedDetails] = useState<GoWebSurveyFullDetails | null>(null);
  const [importProgress, setImportProgress] = useState<{
    processed: number;
    total: number;
    created: number;
    updated: number;
    failed: number;
  } | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [modalTab, setModalTab] = useState<ModalTab>("qualifications");
  const [registeredInfo, setRegisteredInfo] = useState<GoWebRegisterResponse | null>(null);
  const [reconcileInfo, setReconcileInfo] = useState<GoWebReconcileResponse | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const callbackOrigin =
    typeof window !== "undefined" ? window.location.origin : "https://insightmatrix.online";

  const {
    data: statusData,
    isLoading: isStatusLoading,
    refetch: refetchStatus,
  } = useQuery({
    queryKey: ["gowebsurveys", "status"],
    queryFn: () => goWebSurveysApi.getStatus(),
    staleTime: 60_000,
    retry: 1,
  });

  useEffect(() => {
    if (!showConfig && statusData) {
      if (statusData.payloadId) setPayloadIdInput(String(statusData.payloadId));
      if (statusData.baseUrl) setBaseUrlInput(statusData.baseUrl);
    }
  }, [statusData, showConfig]);

  const {
    data: remoteData,
    isLoading: isSurveysLoading,
    isError: isSurveysError,
    error: surveysError,
    refetch: refetchSurveys,
  } = useQuery({
    queryKey: ["gowebsurveys", "surveys"],
    queryFn: () => goWebSurveysApi.getRemoteSurveys(),
    staleTime: 30_000,
    retry: 1,
  });

  const credentialsMutation = useMutation({
    mutationFn: (payload: { apiKey: string; payloadId: string; baseUrl: string }) =>
      goWebSurveysApi.updateCredentials(payload),
    onSuccess: (res) => {
      if (res.validKey) {
        toast.success("GoWebSurveys credentials verified and connected!");
      } else {
        toast.warning(res.message || "Credentials saved, but live survey auth failed.");
      }
      queryClient.invalidateQueries({ queryKey: ["gowebsurveys"] });
      setShowConfig(false);
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to update credentials"));
    },
  });

  const importMutation = useMutation({
    mutationFn: (surveyId: string | number) =>
      goWebSurveysApi.importSurvey(surveyId, {
        autoActivate: true,
        surveyAudience: "internal",
        callbackOrigin,
      }),
    onSuccess: (res, surveyId) => {
      toast.success("GoWebSurveys study imported & entry link registered in PanelSurveys!");
      const idStr = String(surveyId);
      const savedSurvey = (res.survey ?? {}) as {
        id?: string;
        _id?: string;
        surveyStatus?: string;
        remainingQuota?: number;
      };
      const localId = String(savedSurvey.id ?? savedSurvey._id ?? "");
      queryClient.setQueryData<{
        surveys: GoWebRemoteSurvey[];
        countries: Array<{ code: string; name: string }>;
        requiresValidKey?: boolean;
      }>(["gowebsurveys", "surveys"], (prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          surveys: prev.surveys.map((s) =>
            String(s.surveyID) === idStr
              ? {
                  ...s,
                  isImported: true,
                  localSurveyId: localId || s.localSurveyId,
                  localStatus: savedSurvey.surveyStatus ?? "active",
                  localRemainingQuota:
                    savedSurvey.remainingQuota ?? s.liveRemainingQuota ?? s.localRemainingQuota,
                  localExternalSurveyUrl: res.entryUrl || s.localExternalSurveyUrl,
                }
              : s
          ),
        };
      });
      setSelectedSurveyIds((prev) => prev.filter((id) => id !== idStr));
      queryClient.invalidateQueries({ queryKey: ["panel-surveys"], refetchType: "active" });
      queryClient.invalidateQueries({ queryKey: ["vendor-allocations"], refetchType: "active" });
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to import survey"));
    },
  });

  const importSelectedMutation = useMutation({
    mutationFn: (surveyIds: string[]) => {
      setImportProgress({
        processed: 0,
        total: surveyIds.length,
        created: 0,
        updated: 0,
        failed: 0,
      });
      return goWebSurveysApi.importSelected(surveyIds, {
        autoActivate: true,
        syncQualifications: true,
        surveyAudience: "internal",
        callbackOrigin,
        onProgress: (p) => {
          setImportProgress({
            processed: p.processed,
            total: p.total,
            created: p.created,
            updated: p.updated,
            failed: p.failed,
          });
        },
      });
    },
    onSuccess: (res) => {
      setImportProgress(null);
      toast.success(
        `Imported selected: ${res.created} created, ${res.updated} updated${
          res.failed ? `, ${res.failed} failed` : ""
        }.`
      );
      const importedSet = new Set(res.importedIds ?? []);
      if (importedSet.size > 0) {
        queryClient.setQueryData<{
          surveys: GoWebRemoteSurvey[];
          countries: Array<{ code: string; name: string }>;
          requiresValidKey?: boolean;
        }>(["gowebsurveys", "surveys"], (prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            surveys: prev.surveys.map((s) =>
              importedSet.has(String(s.surveyID))
                ? {
                    ...s,
                    isImported: true,
                    localSurveyId: res.importedSurveyIds?.[String(s.surveyID)] || s.localSurveyId,
                    localStatus: s.localStatus ?? "active",
                  }
                : s
            ),
          };
        });
      }
      setSelectedSurveyIds([]);
      queryClient.invalidateQueries({ queryKey: ["panel-surveys"], refetchType: "active" });
      queryClient.invalidateQueries({ queryKey: ["vendor-allocations"], refetchType: "active" });
    },
    onError: (err: unknown) => {
      setImportProgress(null);
      toast.error(getErrorMessage(err, "Failed to import selected surveys"));
    },
  });

  const removeMutation = useMutation({
    mutationFn: (surveyId: string | number) => goWebSurveysApi.removeImportedSurvey(surveyId),
    onSuccess: (res, surveyId) => {
      if (res.removed) {
        toast.success(`Removed GoWebSurveys #${surveyId} from platform catalog.`);
      } else {
        toast.info(`Survey #${surveyId} was already removed.`);
      }
      const idStr = String(surveyId);
      queryClient.setQueryData<{
        surveys: GoWebRemoteSurvey[];
        countries: Array<{ code: string; name: string }>;
        requiresValidKey?: boolean;
      }>(["gowebsurveys", "surveys"], (prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          surveys: prev.surveys.map((s) =>
            String(s.surveyID) === idStr
              ? {
                  ...s,
                  isImported: false,
                  localSurveyId: undefined,
                  localStatus: undefined,
                }
              : s
          ),
        };
      });
      queryClient.invalidateQueries({ queryKey: ["panel-surveys"], refetchType: "active" });
      queryClient.invalidateQueries({ queryKey: ["vendor-allocations"], refetchType: "active" });
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to remove imported survey"));
    },
  });

  const quotaMutation = useMutation({
    mutationFn: (surveyId: string | number) => goWebSurveysApi.syncQuotaStatus(surveyId),
    onSuccess: (res) => {
      const totalRem = res.quotas.reduce((acc, q) => acc + q.remainingQuota, 0);
      toast.success(
        `Live quota fetched: ${res.quotas.length} cell(s), ${totalRem} remaining${
          res.updated ? " (synced to catalog)" : ""
        }`
      );
      queryClient.invalidateQueries({ queryKey: ["gowebsurveys"] });
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to fetch live quota"));
    },
  });

  const registerLinkMutation = useMutation({
    mutationFn: (surveyId: string | number) =>
      goWebSurveysApi.registerEntryLink(surveyId, { callbackOrigin, useStaticLink: 0 }),
    onSuccess: (res) => {
      setRegisteredInfo(res);
      toast.success("Entry link & callbacks registered on GoWebSurveys!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to register entry link"));
    },
  });

  const reconcileMutation = useMutation({
    mutationFn: (surveyId: string | number) => goWebSurveysApi.getReconcileList(surveyId),
    onSuccess: (res) => {
      setReconcileInfo(res);
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to load reconciled IDs"));
    },
  });

  const syncStatusMutation = useMutation({
    mutationFn: () => goWebSurveysApi.syncActiveStatuses(),
    onSuccess: (res) => {
      if (res.error) {
        toast.warning(`GoWeb status check skipped: ${res.error}`);
      } else {
        const deactivated = res.pausedCount + res.completedCount;
        toast.success(
          `Checked ${res.checkedActiveCount} active GoWeb survey(s); marked ${deactivated} inactive.`
        );
      }
      queryClient.invalidateQueries({ queryKey: ["gowebsurveys"] });
      queryClient.invalidateQueries({ queryKey: ["panel-surveys"], refetchType: "active" });
      queryClient.invalidateQueries({ queryKey: ["vendor-allocations"], refetchType: "active" });
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to sync active GoWeb statuses"));
    },
  });

  const handleOpenDetailsModal = async (
    survey: GoWebRemoteSurvey,
    initialTab: ModalTab = "qualifications"
  ) => {
    setIsLoadingDetails(true);
    setModalTab(initialTab);
    setRegisteredInfo(null);
    setReconcileInfo(null);
    setSelectedDetails({
      survey,
      qualifications: [],
      quotas: [],
      registeredEntryUrl: survey.localExternalSurveyUrl || null,
    });
    try {
      const full = await goWebSurveysApi.getSurveyDetails(survey.surveyID);
      setSelectedDetails(full);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, "Could not fetch full survey specifications"));
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const handleSaveCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKeyInput.trim() || !payloadIdInput.trim()) {
      toast.error("Both API Key and Payload ID are required");
      return;
    }
    credentialsMutation.mutate({
      apiKey: apiKeyInput.trim(),
      payloadId: payloadIdInput.trim(),
      baseUrl: baseUrlInput.trim(),
    });
  };

  const copyEntryUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(true);
      toast.success("Entry URL copied");
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      toast.error("Could not copy URL");
    }
  };

  const filteredSurveys = useMemo(() => {
    if (!remoteData?.surveys || !Array.isArray(remoteData.surveys)) return [];
    const term = searchTerm.toLowerCase().trim();
    return remoteData.surveys.filter((s) => {
      const matchesSearch =
        !term ||
        s.surveyName.toLowerCase().includes(term) ||
        String(s.surveyID).toLowerCase().includes(term) ||
        String(s.projectBrief ?? "")
          .toLowerCase()
          .includes(term) ||
        String(s.countrieISOcode ?? "")
          .toLowerCase()
          .includes(term) ||
        formatCountryName(s.countrieISOcode || "")
          .toLowerCase()
          .includes(term);

      const matchesCountry =
        selectedCountry === "all" ||
        String(s.countrieISOcode ?? "").toUpperCase() === selectedCountry;

      const matchesImport =
        importFilter === "all" ||
        (importFilter === "imported" && Boolean(s.isImported)) ||
        (importFilter === "not_imported" && !s.isImported);

      return matchesSearch && matchesCountry && matchesImport;
    });
  }, [remoteData?.surveys, searchTerm, selectedCountry, importFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCountry, importFilter, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredSurveys.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedSurveys = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredSurveys.slice(start, start + pageSize);
  }, [filteredSurveys, safePage, pageSize]);

  const unimportedPageIds = useMemo(
    () => paginatedSurveys.filter((s) => !s.isImported).map((s) => String(s.surveyID)),
    [paginatedSurveys]
  );

  const unimportedFilteredIds = useMemo(
    () => filteredSurveys.filter((s) => !s.isImported).map((s) => String(s.surveyID)),
    [filteredSurveys]
  );

  const selectedSurveyIdSet = useMemo(() => new Set(selectedSurveyIds), [selectedSurveyIds]);
  const allUnimportedOnPageSelected =
    unimportedPageIds.length > 0 && unimportedPageIds.every((id) => selectedSurveyIdSet.has(id));
  const allUnimportedFilteredSelected =
    unimportedFilteredIds.length > 0 &&
    unimportedFilteredIds.every((id) => selectedSurveyIdSet.has(id));

  const toggleSelectSurvey = (surveyId: string) => {
    setSelectedSurveyIds((prev) =>
      prev.includes(surveyId) ? prev.filter((id) => id !== surveyId) : [...prev, surveyId]
    );
  };

  const toggleSelectPage = () => {
    if (allUnimportedOnPageSelected) {
      const pageSet = new Set(unimportedPageIds);
      setSelectedSurveyIds((prev) => prev.filter((id) => !pageSet.has(id)));
    } else {
      setSelectedSurveyIds((prev) => Array.from(new Set([...prev, ...unimportedPageIds])));
    }
  };

  const toggleSelectAllFiltered = () => {
    if (allUnimportedFilteredSelected) {
      const filteredSet = new Set(unimportedFilteredIds);
      setSelectedSurveyIds((prev) => prev.filter((id) => !filteredSet.has(id)));
    } else {
      setSelectedSurveyIds((prev) => Array.from(new Set([...prev, ...unimportedFilteredIds])));
    }
  };

  const totalRemote = remoteData?.surveys?.length || 0;
  const totalImported = remoteData?.surveys?.filter((s) => Boolean(s.isImported)).length || 0;
  const avgCpi =
    totalRemote > 0
      ? (
          remoteData!.surveys.reduce((acc, curr) => acc + (Number(curr.cpiNum) || 0), 0) /
          totalRemote
        ).toFixed(2)
      : "0.00";
  const avgLoi =
    totalRemote > 0
      ? Math.round(
          remoteData!.surveys.reduce((acc, curr) => acc + (Number(curr.loiNum) || 0), 0) /
            totalRemote
        )
      : 0;

  const handleExportCsv = () => {
    if (!filteredSurveys.length) return;
    downloadCsv(
      `gowebsurveys-catalog-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        "Survey ID",
        "Name",
        "Country",
        "Language",
        "Study Type",
        "CPI (USD)",
        "LOI (Min)",
        "IR (%)",
        "Target Quota",
        "Live Remaining",
        "Remote Status",
        "Imported",
      ],
      filteredSurveys.map((s) => [
        s.surveyID,
        s.surveyName,
        `${formatCountryName(s.countrieISOcode)} (${s.countrieISOcode})`,
        s.languageCountryCode || s.languageCode || "",
        s.studyType || "",
        formatCpi(s.cpiNum),
        s.loiNum,
        s.irNum,
        s.targetCountNum,
        s.liveRemainingQuota ?? s.targetCountNum,
        s.remoteStatusLabel || "Running",
        s.isImported ? "Yes" : "No",
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <PageHeader
        title="GoWebSurveys Integration"
        description="Automated GoWebSurveys Supply API v2 exchange: ingest surveys, register dynamic callbacks, inspect qualifications & monitor live quota cells."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowConfig(!showConfig)}
              className="inline-flex h-10 px-4 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-700 hover:bg-gray-50 hover:border-gray-300 shadow-sm items-center gap-2 transition-all"
            >
              <Key className="w-3.5 h-3.5 text-blue-600" />
              <span>{showConfig ? "Hide Config" : "API Credentials"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                refetchStatus();
                refetchSurveys();
              }}
              disabled={isSurveysLoading}
              className="inline-flex h-10 px-4 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-700 hover:bg-gray-50 hover:border-gray-300 shadow-sm items-center gap-2 transition-all disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-blue-600 ${isSurveysLoading ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={() => syncStatusMutation.mutate()}
              disabled={syncStatusMutation.isPending || isSurveysLoading}
              className="inline-flex h-10 px-4 rounded-xl border border-indigo-200 bg-indigo-50/70 text-xs font-bold text-indigo-700 hover:bg-indigo-100 shadow-sm items-center gap-2 transition-all disabled:opacity-50"
              title="Verify locally active GoWebSurveys studies and deactivate closed/inactive ones"
            >
              <Activity
                className={`w-3.5 h-3.5 text-indigo-600 ${syncStatusMutation.isPending ? "animate-pulse" : ""}`}
              />
              <span>{syncStatusMutation.isPending ? "Checking..." : "Sync Active Status"}</span>
            </button>

            {selectedSurveyIds.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedSurveyIds([])}
                className="inline-flex h-10 px-3 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-600 hover:bg-gray-50 shadow-sm items-center transition-all"
              >
                Clear ({selectedSurveyIds.length})
              </button>
            )}

            <button
              type="button"
              onClick={() => importSelectedMutation.mutate(selectedSurveyIds)}
              disabled={selectedSurveyIds.length === 0 || importSelectedMutation.isPending}
              className="inline-flex h-10 px-5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-xs font-black text-white hover:from-blue-700 hover:to-indigo-700 shadow-md shadow-blue-500/20 items-center gap-2 transition-all disabled:opacity-50"
              title="Select surveys using checkboxes below to manually import them"
            >
              {importSelectedMutation.isPending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>
                {importSelectedMutation.isPending && importProgress
                  ? `Importing ${importProgress.processed} / ${importProgress.total}…`
                  : selectedSurveyIds.length > 0
                    ? `Import Selected (${selectedSurveyIds.length})`
                    : "Select Surveys to Import"}
              </span>
            </button>
          </div>
        }
      />

      {/* 2. Slide-Down API Credentials Configuration Box */}
      {showConfig && (
        <div className="rounded-[2rem] border border-blue-100 bg-gradient-to-br from-blue-50/60 via-white to-white p-5 md:p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm shadow-blue-600/30">
                <Key className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-black text-gray-900">
                  GoWebSurveys Supply API v2 Credentials
                </h3>
                <p className="text-xs text-gray-500">
                  Authenticate requests with `Authorization` header and supplier `payload` ID.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setBaseUrlInput("https://staging.gowebsurveys.com")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                  baseUrlInput.includes("staging")
                    ? "bg-amber-50 text-amber-800 border-amber-300"
                    : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                }`}
              >
                Staging
              </button>
              <button
                type="button"
                onClick={() => setBaseUrlInput("https://api.gowebsurveys.com")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                  baseUrlInput.includes("api.gowebsurveys.com")
                    ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                    : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                }`}
              >
                Production
              </button>
            </div>
          </div>

          <form
            onSubmit={handleSaveCredentials}
            className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2"
          >
            <div className="md:col-span-5 space-y-1">
              <label className="text-[10px] font-extrabold uppercase tracking-wider text-gray-500">
                API Key (`Authorization`)
              </label>
              <div className="relative">
                <input
                  type={showSecretKey ? "text" : "password"}
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  placeholder="Enter GoWebSurveys API Key"
                  className="w-full h-10 pl-3 pr-10 rounded-xl border border-gray-200 bg-white text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowSecretKey(!showSecretKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showSecretKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="md:col-span-2 space-y-1">
              <label className="text-[10px] font-extrabold uppercase tracking-wider text-gray-500">
                Payload ID
              </label>
              <input
                type="text"
                value={payloadIdInput}
                onChange={(e) => setPayloadIdInput(e.target.value)}
                placeholder="2045"
                className="w-full h-10 px-3 rounded-xl border border-gray-200 bg-white text-xs font-mono font-bold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-sm"
              />
            </div>

            <div className="md:col-span-3 space-y-1">
              <label className="text-[10px] font-extrabold uppercase tracking-wider text-gray-500">
                API Base URL
              </label>
              <input
                type="text"
                value={baseUrlInput}
                onChange={(e) => setBaseUrlInput(e.target.value)}
                placeholder="https://api.gowebsurveys.com"
                className="w-full h-10 px-3 rounded-xl border border-gray-200 bg-white text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-sm"
              />
            </div>

            <div className="md:col-span-2 flex items-end">
              <button
                type="submit"
                disabled={credentialsMutation.isPending}
                className="w-full h-10 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold shadow-sm transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-1.5"
              >
                {credentialsMutation.isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                <span>Verify & Save</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3. Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Connection Status Card */}
        <div
          className={`group relative overflow-hidden rounded-[2rem] border ${
            statusData?.validKey ? STAT_TONES.emerald.cardBorder : STAT_TONES.amber.cardBorder
          } ${
            statusData?.validKey ? STAT_TONES.emerald.cardBg : STAT_TONES.amber.cardBg
          } p-5 shadow-xs transition-all duration-300`}
        >
          <div className="flex items-start justify-between gap-3">
            <span
              className={`text-[11px] font-extrabold uppercase tracking-wider ${
                statusData?.validKey ? STAT_TONES.emerald.labelColor : STAT_TONES.amber.labelColor
              }`}
            >
              Exchange Link
            </span>
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                statusData?.validKey ? STAT_TONES.emerald.iconBox : STAT_TONES.amber.iconBox
              }`}
            >
              <Globe className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span
              className={`text-2xl font-black tracking-tight ${
                statusData?.validKey ? STAT_TONES.emerald.valueColor : STAT_TONES.amber.valueColor
              }`}
            >
              {isStatusLoading
                ? "Connecting…"
                : statusData?.validKey
                  ? "Authorized"
                  : statusData?.connected
                    ? "Key Needed"
                    : "Offline"}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span
              className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                statusData?.validKey ? STAT_TONES.emerald.hintBadge : STAT_TONES.amber.hintBadge
              }`}
            >
              Payload #{statusData?.payloadId || "2045"} · {statusData?.countryCount || 0} Markets
            </span>
            <span className="font-mono text-[10px] text-gray-500 truncate max-w-[110px]">
              {statusData?.baseUrl?.includes("staging") ? "Staging" : "Production"}
            </span>
          </div>
        </div>

        {/* Available Remote */}
        <div
          className={`group relative overflow-hidden rounded-[2rem] border ${STAT_TONES.blue.cardBorder} ${STAT_TONES.blue.cardBg} p-5 shadow-xs transition-all duration-300`}
        >
          <div className="flex items-start justify-between gap-3">
            <span
              className={`text-[11px] font-extrabold uppercase tracking-wider ${STAT_TONES.blue.labelColor}`}
            >
              Available Remote
            </span>
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${STAT_TONES.blue.iconBox}`}
            >
              <Layers className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className={`text-3xl font-black tracking-tight ${STAT_TONES.blue.valueColor}`}>
              {totalRemote}
            </span>
            <span className="text-xs font-semibold text-gray-400">studies</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span
              className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${STAT_TONES.blue.hintBadge}`}
            >
              Live on GoWeb
            </span>
            <span className="text-gray-500 font-medium text-[11px]">Supply API v2</span>
          </div>
        </div>

        {/* Imported into IMX */}
        <div
          className={`group relative overflow-hidden rounded-[2rem] border ${STAT_TONES.emerald.cardBorder} ${STAT_TONES.emerald.cardBg} p-5 shadow-xs transition-all duration-300`}
        >
          <div className="flex items-start justify-between gap-3">
            <span
              className={`text-[11px] font-extrabold uppercase tracking-wider ${STAT_TONES.emerald.labelColor}`}
            >
              Imported into IMX
            </span>
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${STAT_TONES.emerald.iconBox}`}
            >
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className={`text-3xl font-black tracking-tight ${STAT_TONES.emerald.valueColor}`}>
              {totalImported}
            </span>
            <span className="text-xs font-semibold text-gray-400">synced</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span
              className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${STAT_TONES.emerald.hintBadge}`}
            >
              {totalRemote > 0
                ? `${Math.round((totalImported / totalRemote) * 100)}% Coverage`
                : "Ready"}
            </span>
            <span className="text-gray-500 font-medium text-[11px]">In Panel Survey</span>
          </div>
        </div>

        {/* Economics */}
        <div
          className={`group relative overflow-hidden rounded-[2rem] border ${STAT_TONES.violet.cardBorder} ${STAT_TONES.violet.cardBg} p-5 shadow-xs transition-all duration-300`}
        >
          <div className="flex items-start justify-between gap-3">
            <span
              className={`text-[11px] font-extrabold uppercase tracking-wider ${STAT_TONES.violet.labelColor}`}
            >
              Economics (CPI / LOI)
            </span>
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${STAT_TONES.violet.iconBox}`}
            >
              <Coins className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className={`text-3xl font-black tracking-tight ${STAT_TONES.violet.valueColor}`}>
              ${avgCpi}
            </span>
            <span className="text-xs font-semibold text-gray-400">/ {avgLoi} min</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span
              className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${STAT_TONES.violet.hintBadge}`}
            >
              Avg Return
            </span>
            <span className="text-gray-500 font-medium text-[11px]">per complete</span>
          </div>
        </div>
      </div>

      {/* 4. Main White Card Container */}
      <div className="rounded-[2rem] border border-gray-100 bg-white p-5 md:p-6 shadow-sm">
        {importProgress && (
          <div className="mb-4 rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-blue-900 inline-flex items-center gap-2">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
                Importing selected GoWebSurveys ({importProgress.processed} / {importProgress.total}
                )
              </span>
              <span className="font-mono font-semibold text-blue-700">
                {importProgress.created} created · {importProgress.updated} updated
                {importProgress.failed > 0 ? ` · ${importProgress.failed} failed` : ""}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-blue-100 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-300"
                style={{
                  width: `${
                    importProgress.total > 0
                      ? Math.min(
                          100,
                          Math.round((importProgress.processed / importProgress.total) * 100)
                        )
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>
        )}
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by survey ID, brief, country…"
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-gray-200 bg-white text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 shadow-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 max-w-full">
            <span className="hidden md:inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mr-1 shrink-0">
              <Filter className="h-3 w-3" />
              Filters
            </span>

            {/* Country Dropdown */}
            <CustomDropdown
              value={selectedCountry}
              onValueChange={setSelectedCountry}
              leftIcon={<Globe className="h-3.5 w-3.5 text-blue-600" />}
              className={adminFilterSelectClass}
            >
              <option value="all">All Countries</option>
              {remoteData?.countries?.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name} ({c.code})
                </option>
              ))}
            </CustomDropdown>

            {/* Import Status Dropdown */}
            <CustomDropdown
              value={importFilter}
              onValueChange={(val) => setImportFilter(val as "all" | "imported" | "not_imported")}
              searchable={false}
              className={adminFilterSelectClass}
            >
              <option value="all">All Statuses</option>
              <option value="imported">Imported in IMX</option>
              <option value="not_imported">Not In Catalog</option>
            </CustomDropdown>

            <button
              type="button"
              disabled={unimportedFilteredIds.length === 0}
              onClick={toggleSelectAllFiltered}
              className={`h-10 px-3.5 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-50 transition-colors shadow-sm ${
                allUnimportedFilteredSelected
                  ? "border-blue-300 bg-blue-50 text-blue-700 hover:bg-blue-100"
                  : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
              }`}
              title="Select all unimported surveys matching current filters"
            >
              <Check className="h-3.5 w-3.5 text-blue-600" />
              <span>
                {allUnimportedFilteredSelected
                  ? `Deselect All (${unimportedFilteredIds.length})`
                  : `Select All (${unimportedFilteredIds.length})`}
              </span>
            </button>

            <button
              type="button"
              disabled={filteredSurveys.length === 0}
              onClick={handleExportCsv}
              className="h-10 px-3.5 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-700 hover:bg-gray-50 inline-flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-50 transition-colors shadow-sm"
              title="Export filtered surveys to CSV"
            >
              <Download className="h-3.5 w-3.5 text-slate-500" />
              <span>Export</span>
            </button>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto custom-scrollbar rounded-xl border border-slate-200/90 bg-white shadow-sm">
          <table className="w-full min-w-[960px] text-left text-xs text-slate-800">
            <thead className="bg-[#091428] text-white">
              <tr className="text-[10px] font-extrabold uppercase tracking-wider text-slate-100">
                <th className="py-2.5 px-3 w-10 text-center">
                  <input
                    type="checkbox"
                    aria-label="Select all unimported surveys on this page"
                    checked={allUnimportedOnPageSelected}
                    disabled={unimportedPageIds.length === 0}
                    onChange={toggleSelectPage}
                    className="h-3.5 w-3.5 rounded border-slate-500 accent-blue-500 cursor-pointer disabled:opacity-40"
                  />
                </th>
                <th className="py-2.5 px-3">Survey ID</th>
                <th className="py-2.5 px-3">Campaign / Brief</th>
                <th className="py-2.5 px-3">Country & Lang</th>
                <th className="py-2.5 px-3">Study</th>
                <th className="py-2.5 px-3">CPI (USD)</th>
                <th className="py-2.5 px-3">LOI / IR</th>
                <th className="py-2.5 px-3">Live Quota</th>
                <th className="py-2.5 px-3">Catalog Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {isSurveysLoading ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-gray-500">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-blue-600 mb-2" />
                    <p className="text-sm font-bold text-gray-800">
                      Connecting to GoWebSurveys exchange…
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Retrieving active inventory and live quota cells
                    </p>
                  </td>
                </tr>
              ) : isSurveysError ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-gray-500">
                    <div className="max-w-md mx-auto space-y-2.5 p-4 bg-rose-50/70 rounded-2xl border border-rose-200/80">
                      <p className="text-sm font-bold text-rose-900">
                        Failed to reach GoWebSurveys inventory
                      </p>
                      <p className="text-xs text-rose-700">
                        {getErrorMessage(
                          surveysError,
                          "Unable to fetch surveys from GoWebSurveys API."
                        )}
                      </p>
                      <button
                        type="button"
                        onClick={() => refetchSurveys()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Retry</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ) : filteredSurveys.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-gray-500">
                    {remoteData?.requiresValidKey ? (
                      <div className="max-w-md mx-auto space-y-3 p-4 bg-amber-50/60 rounded-2xl border border-amber-200/70">
                        <Key className="mx-auto h-8 w-8 text-amber-500" />
                        <p className="text-sm font-bold text-amber-900">
                          Valid GoWebSurveys Credentials Required
                        </p>
                        <p className="text-xs text-amber-700">
                          Click &quot;API Credentials&quot; above to enter your API key and Payload
                          ID.
                        </p>
                      </div>
                    ) : totalRemote === 0 ? (
                      <div className="py-6 max-w-md mx-auto">
                        <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500 mb-2" />
                        <p className="text-sm font-bold text-gray-800">
                          Connected — 0 Active Surveys Available
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          GoWebSurveys exchange (
                          {statusData?.baseUrl || "https://api.gowebsurveys.com"}) is authorized for
                          Payload #{statusData?.payloadId || "2045"}, and currently has no live
                          survey allocations ready to ingest.
                        </p>
                      </div>
                    ) : (
                      <div className="py-6">
                        <Layers className="mx-auto h-8 w-8 text-gray-300 mb-2" />
                        <p className="text-sm font-bold text-gray-700">No matching surveys found</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          Try adjusting your search or country filter.
                        </p>
                      </div>
                    )}
                  </td>
                </tr>
              ) : (
                paginatedSurveys.map((survey) => (
                  <tr key={survey.surveyID} className="hover:bg-slate-50/80 transition-colors">
                    {/* Manual Selection Checkbox */}
                    <td className="py-2.5 px-3 text-center align-middle">
                      <input
                        type="checkbox"
                        aria-label={`Select GoWebSurveys #${survey.surveyID}`}
                        disabled={Boolean(survey.isImported)}
                        checked={selectedSurveyIdSet.has(String(survey.surveyID))}
                        onChange={() => toggleSelectSurvey(String(survey.surveyID))}
                        className="h-3.5 w-3.5 rounded border-slate-300 accent-blue-600 cursor-pointer disabled:opacity-30"
                      />
                    </td>
                    {/* Survey ID */}
                    <td className="py-2.5 px-3 font-mono text-xs font-bold text-slate-800 whitespace-nowrap align-middle">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 border border-slate-200">
                        #{survey.surveyID}
                      </span>
                    </td>

                    {/* Campaign & Brief */}
                    <td className="py-2.5 px-3 max-w-xs align-middle">
                      <div className="font-bold text-gray-900 line-clamp-1">
                        {survey.surveyName}
                      </div>
                      {survey.projectBrief && (
                        <div className="text-[11px] text-gray-500 line-clamp-1 mt-0.5">
                          {survey.projectBrief}
                        </div>
                      )}
                    </td>

                    {/* Country & Lang */}
                    <td className="py-2.5 px-3 whitespace-nowrap align-middle">
                      <div className="inline-flex items-center gap-1 rounded-lg bg-blue-50 border border-blue-200 px-2 py-0.5 text-[11px] font-bold text-blue-900">
                        <Globe className="w-3 h-3 text-blue-600" />
                        <span>{formatCountryName(survey.countrieISOcode)}</span>
                        <span className="font-mono text-[10px] text-blue-600">
                          ({survey.countrieISOcode})
                        </span>
                      </div>
                      {survey.languageCountryCode && (
                        <div className="text-[10px] text-gray-400 font-mono mt-0.5">
                          {survey.languageCountryCode}
                        </div>
                      )}
                    </td>

                    {/* Study Type */}
                    <td className="py-2.5 px-3 whitespace-nowrap align-middle">
                      <span className="inline-flex rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                        {survey.studyType || "General"}
                      </span>
                    </td>

                    {/* CPI */}
                    <td className="py-2.5 px-3 whitespace-nowrap align-middle">
                      <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        ${formatCpi(survey.cpiNum)}
                      </span>
                    </td>

                    {/* LOI / IR */}
                    <td className="py-2.5 px-3 text-xs text-gray-600 whitespace-nowrap align-middle">
                      <div className="inline-flex items-center gap-1 font-semibold">
                        <Clock className="w-3 h-3 text-gray-400" />
                        <span>{survey.loiNum}m</span>
                      </div>
                      <div className="text-[10px] text-indigo-600 font-bold">
                        IR: {survey.irNum}%
                      </div>
                    </td>

                    {/* Live Quota */}
                    <td className="py-2.5 px-3 whitespace-nowrap align-middle">
                      <div className="text-xs font-extrabold text-gray-900 tabular-nums">
                        {survey.liveRemainingQuota ?? survey.targetCountNum}{" "}
                        <span className="text-[10px] font-normal text-gray-400">
                          / {survey.targetCountNum}
                        </span>
                      </div>
                      {(survey.quotaCount ?? 0) > 0 && (
                        <div className="text-[10px] text-indigo-600 font-semibold">
                          {survey.quotaCount} quota cell{survey.quotaCount === 1 ? "" : "s"}
                        </div>
                      )}
                    </td>

                    {/* Catalog Status */}
                    <td className="py-2.5 px-3 whitespace-nowrap align-middle">
                      {survey.isImported ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" />
                          Imported
                        </span>
                      ) : (
                        <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-600 border border-gray-200">
                          Not In Catalog
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-2.5 px-3 text-right align-middle whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenDetailsModal(survey, "qualifications")}
                          className="h-7 w-7 inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 hover:text-gray-900 hover:bg-gray-50 shadow-xs transition-colors"
                          title="Inspect Qualifications, Quotas & Entry Link"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => quotaMutation.mutate(survey.surveyID)}
                          disabled={quotaMutation.isPending}
                          className="h-7 w-7 inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white text-blue-600 hover:text-blue-700 hover:bg-blue-50 shadow-xs transition-colors"
                          title="Poll Live Quota & Status"
                        >
                          <Activity className="w-3.5 h-3.5" />
                        </button>

                        {survey.isImported ? (
                          <>
                            <button
                              type="button"
                              onClick={() => removeMutation.mutate(survey.surveyID)}
                              disabled={removeMutation.isPending}
                              className="h-7 w-7 inline-flex items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 shadow-xs transition-colors disabled:opacity-50"
                              title="Remove from IMX Platform Catalog"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            <Link
                              href={`/admin/surveys/${survey.localSurveyId}`}
                              className="h-7 px-2.5 inline-flex items-center gap-1 rounded-lg bg-blue-600 text-white font-bold text-[11px] hover:bg-blue-700 shadow-xs transition-colors"
                            >
                              <span>Manage</span>
                              <ArrowUpRight className="w-3 h-3" />
                            </Link>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => importMutation.mutate(survey.surveyID)}
                            disabled={importMutation.isPending}
                            className="h-7 px-2.5 inline-flex items-center gap-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px] hover:bg-emerald-700 shadow-xs transition-colors disabled:opacity-50"
                          >
                            <span>Import</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {!isSurveysLoading && !isSurveysError && filteredSurveys.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs text-slate-600">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-slate-700">
                Showing {(safePage - 1) * pageSize + 1}–
                {Math.min(safePage * pageSize, filteredSurveys.length)} of{" "}
                {filteredSurveys.length.toLocaleString()} surveys
              </span>
              <span className="text-slate-300">·</span>
              <div className="w-36">
                <CustomDropdown
                  value={String(pageSize)}
                  onValueChange={(v) => setPageSize(Number(v) || 50)}
                  searchable={false}
                  className={adminFilterSelectClass}
                >
                  <option value="25">25 / page</option>
                  <option value="50">50 / page</option>
                  <option value="100">100 / page</option>
                  <option value="250">250 / page</option>
                  <option value="500">500 / page</option>
                  <option value="1000">1000 / page</option>
                  <option value="1500">1500 / page</option>
                  <option value="2000">2000 / page</option>
                </CustomDropdown>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="h-9 px-3 rounded-xl border border-gray-200 bg-white font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-40 inline-flex items-center gap-1 transition-colors shadow-xs"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
              <span className="px-2.5 font-mono text-[11px] font-bold text-slate-700">
                Page {safePage} of {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="h-9 px-3 rounded-xl border border-gray-200 bg-white font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-40 inline-flex items-center gap-1 transition-colors shadow-xs"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 5. Inspection Modal: Qualifications, Quotas, Entry Link & Reconcile */}
      {selectedDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-3xl rounded-[2rem] border border-gray-100 bg-white p-6 shadow-2xl space-y-4 max-h-[88vh] flex flex-col">
            <div className="flex items-start justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="font-mono text-[11px] font-bold text-blue-600 uppercase">
                  GoWebSurveys #{selectedDetails.survey.surveyID} ·{" "}
                  {formatCountryName(selectedDetails.survey.countrieISOcode)} (
                  {selectedDetails.survey.countrieISOcode})
                </span>
                <h3 className="text-lg font-black text-gray-900 mt-0.5">
                  {selectedDetails.survey.surveyName}
                </h3>
                <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mt-1 font-semibold">
                  <span className="text-emerald-700 font-extrabold">
                    CPI: ${formatCpi(selectedDetails.survey.cpiNum)}
                  </span>
                  <span>•</span>
                  <span>LOI: {selectedDetails.survey.loiNum} mins</span>
                  <span>•</span>
                  <span>IR: {selectedDetails.survey.irNum}%</span>
                  <span>•</span>
                  <span>
                    Target: {selectedDetails.survey.targetCountNum} completes (Live:{" "}
                    {selectedDetails.survey.liveRemainingQuota ??
                      selectedDetails.survey.targetCountNum}
                    )
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDetails(null)}
                className="h-8 w-8 rounded-full border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-500 hover:text-gray-900 inline-flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 border-b border-gray-100 pb-2">
              <button
                type="button"
                onClick={() => setModalTab("qualifications")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  modalTab === "qualifications"
                    ? "bg-gray-900 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Qualifications ({selectedDetails.qualifications.length})
              </button>
              <button
                type="button"
                onClick={() => setModalTab("quotas")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  modalTab === "quotas"
                    ? "bg-gray-900 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Live Quotas ({selectedDetails.quotas.length})
              </button>
              <button
                type="button"
                onClick={() => setModalTab("entry")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  modalTab === "entry"
                    ? "bg-gray-900 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Entry Link & Callbacks
              </button>
              <button
                type="button"
                onClick={() => {
                  setModalTab("reconcile");
                  if (!reconcileInfo) {
                    reconcileMutation.mutate(selectedDetails.survey.surveyID);
                  }
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  modalTab === "reconcile"
                    ? "bg-gray-900 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Reconcile IDs
              </button>
            </div>

            <div className="overflow-y-auto space-y-3 flex-1 pr-1 custom-scrollbar">
              {isLoadingDetails ? (
                <div className="py-12 text-center text-gray-500">
                  <Loader2 className="mx-auto h-6 w-6 animate-spin text-blue-600 mb-2" />
                  <p className="text-xs font-bold">Fetching survey qualifications & quotas…</p>
                </div>
              ) : modalTab === "qualifications" ? (
                selectedDetails.qualifications.length > 0 ? (
                  selectedDetails.qualifications.map((q) => (
                    <div
                      key={q.questionKey}
                      className="rounded-2xl border border-gray-100 bg-gray-50/70 p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black text-gray-900 capitalize">
                          {q.questionKey.replace(/_/g, " ")}
                        </span>
                        <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-extrabold uppercase text-blue-800">
                          {q.type === "range" ? "Age / Range" : "Single / Multi"}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-gray-700">{q.questionTitle}</p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {q.options.map((opt, idx) => (
                          <span
                            key={idx}
                            className="rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-gray-700 shadow-xs"
                          >
                            {opt}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-gray-200 p-8 text-center text-gray-500 space-y-1">
                    <Sparkles className="mx-auto h-6 w-6 text-gray-400 mb-1" />
                    <p className="text-sm font-bold text-gray-900">General Population Study</p>
                    <p className="text-xs text-gray-500 max-w-sm mx-auto">
                      No additional qualification targeting was returned for this survey.
                    </p>
                  </div>
                )
              ) : modalTab === "quotas" ? (
                selectedDetails.quotas.length > 0 ? (
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs text-slate-800">
                      <thead className="bg-[#091428] text-white">
                        <tr className="text-[10px] font-extrabold uppercase tracking-wider">
                          <th className="px-3 py-2">Quota ID</th>
                          <th className="px-3 py-2">Conditions</th>
                          <th className="px-3 py-2 text-right">Remaining</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedDetails.quotas.map((q) => (
                          <tr key={q.quotaId} className="hover:bg-blue-50/40">
                            <td className="px-3 py-2.5 font-mono font-bold text-indigo-700">
                              #{q.quotaId}
                            </td>
                            <td className="px-3 py-2.5">
                              <div className="flex flex-wrap gap-1.5">
                                {q.conditions.map((c, idx) => (
                                  <span
                                    key={idx}
                                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700"
                                  >
                                    <span className="text-slate-400">{c.questionKey}:</span>
                                    <span>{c.text}</span>
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="px-3 py-2.5 text-right font-black text-emerald-700 tabular-nums">
                              {q.remainingQuota}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-gray-200 p-8 text-center text-gray-500 text-xs">
                    No sub-quota cells returned for this survey.
                  </div>
                )
              ) : modalTab === "entry" ? (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-black text-gray-900 flex items-center gap-1.5">
                          <Link2 className="h-4 w-4 text-blue-600" />
                          Register Survey Entry Link & InsightMatrix Callbacks
                        </p>
                        <p className="text-[11px] text-gray-600 mt-0.5">
                          Registers Success, Disqualified, Terminate, and OverQuota redirects for{" "}
                          <code className="font-mono font-bold">{callbackOrigin}</code>.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={registerLinkMutation.isPending}
                        onClick={() => registerLinkMutation.mutate(selectedDetails.survey.surveyID)}
                        className="h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                      >
                        {registerLinkMutation.isPending ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Link2 className="h-3.5 w-3.5" />
                        )}
                        <span>Register Entry Link</span>
                      </button>
                    </div>

                    {(registeredInfo?.SurveyEntryUrl || selectedDetails.registeredEntryUrl) && (
                      <div className="rounded-xl border border-slate-200 bg-slate-900 p-3.5 text-slate-100 font-mono text-xs space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                            SurveyEntryUrl
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                copyEntryUrl(
                                  registeredInfo?.SurveyEntryUrl ||
                                    selectedDetails.registeredEntryUrl ||
                                    ""
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1 text-[11px] font-sans font-bold text-white"
                            >
                              {copiedUrl ? (
                                <Check className="h-3 w-3 text-emerald-400" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                              <span>{copiedUrl ? "Copied" : "Copy"}</span>
                            </button>
                            <a
                              href={(
                                registeredInfo?.SurveyEntryUrl ||
                                selectedDetails.registeredEntryUrl ||
                                ""
                              ).replace("pid=xxxx", `pid=IMXTEST${Date.now()}`)}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-2.5 py-1 text-[11px] font-sans font-bold text-white"
                            >
                              <span>Test Entry</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        </div>
                        <p className="break-all text-slate-200">
                          {registeredInfo?.SurveyEntryUrl || selectedDetails.registeredEntryUrl}
                        </p>
                      </div>
                    )}

                    {registeredInfo?.callbackLinks && (
                      <div className="grid gap-2 text-[11px]">
                        {Object.entries(registeredInfo.callbackLinks).map(([k, v]) => (
                          <div
                            key={k}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2"
                          >
                            <span className="font-bold text-slate-700">{k}: </span>
                            <span className="font-mono text-slate-500 break-all">{v}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : reconcileMutation.isPending ? (
                <div className="py-12 text-center text-gray-500">
                  <Loader2 className="mx-auto h-6 w-6 animate-spin text-blue-600 mb-2" />
                  <p className="text-xs font-bold">Fetching reconciliation records…</p>
                </div>
              ) : reconcileInfo && reconcileInfo.records.length > 0 ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-600 px-1">
                    <span>
                      Total Records: <strong>{reconcileInfo.TotalRecords}</strong>
                    </span>
                    {reconcileInfo.PONumber && (
                      <span className="font-mono font-bold text-indigo-700">
                        PO: {reconcileInfo.PONumber}
                      </span>
                    )}
                  </div>
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs text-slate-800">
                      <thead className="bg-[#091428] text-white">
                        <tr className="text-[10px] font-extrabold uppercase tracking-wider">
                          <th className="px-3 py-2">PID</th>
                          <th className="px-3 py-2">CPC ($)</th>
                          <th className="px-3 py-2 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {reconcileInfo.records.map((rec, idx) => (
                          <tr key={`${rec.pid}-${idx}`} className="hover:bg-slate-50">
                            <td className="px-3 py-2 font-mono font-bold">{rec.pid}</td>
                            <td className="px-3 py-2 font-bold text-emerald-700">
                              ${formatCpi(rec.cpc)}
                            </td>
                            <td className="px-3 py-2 text-right">
                              {rec.isRejected ? (
                                <span className="inline-flex rounded-full bg-rose-50 border border-rose-200 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                                  Rejected
                                </span>
                              ) : (
                                <span className="inline-flex rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                  Approved
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-gray-200 p-8 text-center text-gray-500 space-y-1">
                  <FileCheck2 className="mx-auto h-6 w-6 text-gray-400 mb-1" />
                  <p className="text-sm font-bold text-gray-900">No reconciled records</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setSelectedDetails(null)}
                className="h-10 px-4 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-700 hover:bg-gray-50"
              >
                Close
              </button>
              {!selectedDetails.survey.isImported && (
                <button
                  type="button"
                  onClick={() => {
                    importMutation.mutate(selectedDetails.survey.surveyID);
                    setSelectedDetails(null);
                  }}
                  className="h-10 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-500/20 inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Import Survey</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
