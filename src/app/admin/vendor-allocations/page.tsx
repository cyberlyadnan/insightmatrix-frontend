"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Copy, Eye, Link2, Plus, Share2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/crm/confirm-dialog";
import {
  AdminPagination,
  AdminTableSkeleton,
  AdminTableToolbar,
  adminFilterSelectClass,
  adminTableWrapClass,
} from "@/components/crm/admin-table";
import { PageHelp } from "@/components/crm/page-help";
import { ADMIN_PAGE_HELP } from "@/constants/admin-page-help";
import { AllocationQuotaBar } from "@/components/admin/vendor-allocations/allocation-quota-bar";
import {
  AllocationStatusBadge,
  VendorResponseStatusBadge,
} from "@/components/admin/vendor-allocations/allocation-status-badge";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  VENDOR_ALLOCATION_RESPONSE_LABELS,
  VENDOR_ALLOCATION_RESPONSE_STATUSES,
  VENDOR_ALLOCATION_STATUSES,
  type VendorAllocationResponseStatus,
  type VendorAllocationStatus,
} from "@/constants/vendor-allocation";
import { ROUTES } from "@/constants/routes";
import { crmToast } from "@/lib/crm-toast";
import { parseApiError } from "@/services/api/errors";
import {
  batchDeleteVendorAllocations,
  deleteVendorAllocation,
  listVendorAllocations,
} from "@/services/vendor-allocation/vendor-allocation-api";
import type { VendorSurveyAllocation } from "@/types/vendor-allocation";
import { listVendors } from "@/services/vendor/vendor-api";
import { listPanelSurveys } from "@/services/panel-survey";
import { queryKeys } from "@/services/queries";
import { downloadCsv } from "@/utils/download-csv";
import { formatCurrency } from "@/utils/format";
import { CustomDropdown } from "@/components/ui/custom-dropdown";

const primaryBtn =
  "h-11 px-5 rounded-xl bg-gray-900 text-white inline-flex items-center justify-center gap-2 font-bold hover:bg-black shrink-0";

export default function AdminVendorAllocationsPage() {
  const qc = useQueryClient();
  const searchParams = useSearchParams();
  const surveyFromUrl = searchParams.get("survey") ?? "";

  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [status, setStatus] = useState<VendorAllocationStatus | "">("");
  const [vendorResponseStatus, setVendorResponseStatus] = useState<
    VendorAllocationResponseStatus | ""
  >("");
  const [surveyId, setSurveyId] = useState(() => surveyFromUrl);
  const [vendorId, setVendorId] = useState("");
  const [copiedAllocationId, setCopiedAllocationId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [deleteTarget, setDeleteTarget] = useState<VendorSurveyAllocation | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

  const copyRoutingLink = async (routingLink: string, allocationId: string) => {
    const link = `${routingLink}?toid=RESPONDENT_ID`;
    try {
      await navigator.clipboard.writeText(link);
      setCopiedAllocationId(allocationId);
      toast.success("Vendor routing link copied");
      setTimeout(() => setCopiedAllocationId(null), 2000);
    } catch {
      toast.error("Could not copy link");
    }
  };

  const filters = useMemo(
    () => ({
      search: deferredSearch,
      status: status || undefined,
      vendorResponseStatus: vendorResponseStatus || undefined,
      panelSurveyId: surveyId || undefined,
      vendorId: vendorId || undefined,
      page,
      pageSize,
    }),
    [deferredSearch, status, vendorResponseStatus, surveyId, vendorId, page, pageSize]
  );

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.vendorAllocations.list(filters),
    queryFn: () => listVendorAllocations(filters),
  });

  const { data: surveysData } = useQuery({
    queryKey: queryKeys.panelSurveys.list({ pageSize: 100, surveyStatus: "active" }),
    queryFn: () => listPanelSurveys({ pageSize: 100, surveyStatus: "active" }),
  });

  const { data: vendorsData } = useQuery({
    queryKey: queryKeys.vendors.list({ pageSize: 100 }),
    queryFn: () => listVendors({ pageSize: 100 }),
  });

  const items = data?.items ?? [];
  const meta = data?.meta;
  const totalPages = meta?.totalPages ?? 1;

  const pageIds = items.map((row) => row.id);
  const allOnPageSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectPage = () => {
    if (allOnPageSelected) {
      const pageSet = new Set(pageIds);
      setSelectedIds((prev) => prev.filter((id) => !pageSet.has(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteVendorAllocation(id, true),
    onSuccess: async () => {
      crmToast.deleted();
      setDeleteTarget(null);
      await qc.invalidateQueries({ queryKey: queryKeys.vendorAllocations.all });
      await qc.invalidateQueries({ queryKey: queryKeys.panelSurveys.all });
    },
    onError: (e) => toast.error(parseApiError(e, "Could not remove allocation")),
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      const res = await batchDeleteVendorAllocations(ids, true);
      return res.deleted;
    },
    onSuccess: async (count) => {
      toast.success(`Removed ${count} vendor allocation(s)`);
      setSelectedIds([]);
      setBulkDeleteOpen(false);
      await qc.invalidateQueries({ queryKey: queryKeys.vendorAllocations.all });
      await qc.invalidateQueries({ queryKey: queryKeys.panelSurveys.all });
    },
    onError: (e) => toast.error(parseApiError(e, "Failed to remove selected allocations")),
  });

  const handleExport = () => {
    downloadCsv(
      `vendor-allocations-${Date.now()}.csv`,
      [
        "Code",
        "Survey",
        "Vendor",
        "Status",
        "Completes",
        "Allocated",
        "Vendor CPI",
        "Client CPI",
        "Revenue",
        "Cost",
        "Conversion %",
      ],
      items.map((row) => {
        const revenue = (row.completedCount ?? 0) * (row.clientCpi ?? 0);
        const cost = (row.completedCount ?? 0) * (row.vendorCpi ?? 0);
        return [
          row.allocationCode,
          row.panelSurvey?.surveyName ?? "",
          row.vendor?.companyName ?? "",
          row.status,
          row.completedCount,
          row.allocatedQuota,
          row.vendorCpi ?? 0,
          row.clientCpi ?? 0,
          revenue,
          cost,
          row.conversionRate,
        ];
      })
    );
  };

  return (
    <div className="space-y-8 text-gray-900">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">
            Survey distribution
          </p>
          <h1 className="text-2xl font-black tracking-tight">Vendor Allocations</h1>
          <p className="text-sm text-gray-500 mt-1 max-w-xl">
            Assign panel surveys to vendor partners, distribute quota, and manage routing links.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setBulkDeleteOpen(true)}
              disabled={bulkDeleteMutation.isPending}
              className="h-11 px-4 rounded-xl bg-rose-600 text-white inline-flex items-center justify-center gap-2 font-bold hover:bg-rose-700 shrink-0 shadow-sm disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
              <span>Remove Selected ({selectedIds.length})</span>
            </button>
          )}
          <PageHelp content={ADMIN_PAGE_HELP.vendorAllocations} />
          <Link href={ROUTES.admin.vendorAllocationsCreate} className={primaryBtn}>
            <Plus className="h-4 w-4" />
            New allocation
          </Link>
        </div>
      </div>

      <div className={adminTableWrapClass}>
        <AdminTableToolbar
          search={search}
          onSearchChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          searchPlaceholder="Search by code or notes…"
          onExport={handleExport}
          exportDisabled={items.length === 0}
          filters={
            <>
              <CustomDropdown
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value as VendorAllocationStatus | "");
                  setPage(1);
                }}
                className={adminFilterSelectClass}
              >
                <option value="">All statuses</option>
                {VENDOR_ALLOCATION_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </CustomDropdown>
              <CustomDropdown
                value={vendorResponseStatus}
                onChange={(e) => {
                  setVendorResponseStatus(e.target.value as VendorAllocationResponseStatus | "");
                  setPage(1);
                }}
                className={adminFilterSelectClass}
              >
                <option value="">All vendor responses</option>
                {VENDOR_ALLOCATION_RESPONSE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {VENDOR_ALLOCATION_RESPONSE_LABELS[s]}
                  </option>
                ))}
              </CustomDropdown>
              <CustomDropdown
                value={surveyId}
                onChange={(e) => {
                  setSurveyId(e.target.value);
                  setPage(1);
                }}
                className={`${adminFilterSelectClass} max-w-[200px] truncate`}
              >
                <option value="">All surveys</option>
                {(surveysData?.items ?? []).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.surveyCode} — {s.surveyName}
                  </option>
                ))}
              </CustomDropdown>
              <CustomDropdown
                value={vendorId}
                onChange={(e) => {
                  setVendorId(e.target.value);
                  setPage(1);
                }}
                className={adminFilterSelectClass}
              >
                <option value="">All vendors</option>
                {(vendorsData?.items ?? []).map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.companyName || v.vendorCode}
                  </option>
                ))}
              </CustomDropdown>
            </>
          }
        />

        {isLoading ? (
          <AdminTableSkeleton rows={6} />
        ) : items.length === 0 ? (
          <EmptyState icon={Share2}>
            <Link href={ROUTES.admin.vendorAllocationsCreate} className={primaryBtn}>
              <Plus className="h-4 w-4" />
              Create New
            </Link>
          </EmptyState>
        ) : (
          <>
            <div className="overflow-x-auto custom-scrollbar rounded-xl border border-slate-200/90 bg-white shadow-sm">
              <table className="w-full min-w-[750px] text-xs text-slate-800">
                <thead className="bg-[#091428] text-white">
                  <tr className="text-left text-[10px] font-extrabold uppercase tracking-wider text-slate-100">
                    <th className="px-3 py-2 w-10 text-center">
                      <input
                        type="checkbox"
                        aria-label="Select all allocations on page"
                        checked={allOnPageSelected}
                        onChange={toggleSelectPage}
                        className="h-3.5 w-3.5 rounded border-slate-500 accent-blue-500 cursor-pointer"
                      />
                    </th>
                    <th className="px-3 py-2 whitespace-nowrap">Ref</th>
                    <th className="px-3 py-2 whitespace-nowrap">Survey</th>
                    <th className="px-3 py-2 whitespace-nowrap">Vendor</th>
                    <th className="px-3 py-2 whitespace-nowrap">Status</th>
                    <th className="px-3 py-2 whitespace-nowrap">Vendor Response</th>
                    <th className="px-3 py-2 whitespace-nowrap">Progress</th>
                    <th className="px-3 py-2 whitespace-nowrap">Revenue</th>
                    <th className="px-3 py-2 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((row) => {
                    const revenue = (row.completedCount ?? 0) * (row.clientCpi ?? 0);
                    return (
                      <tr key={row.id} className="hover:bg-blue-50/40 transition-colors">
                        <td className="px-3 py-1.5 text-center align-middle">
                          <input
                            type="checkbox"
                            aria-label={`Select allocation ${row.allocationCode}`}
                            checked={selectedIds.includes(row.id)}
                            onChange={() => toggleSelectRow(row.id)}
                            className="h-3.5 w-3.5 rounded border-slate-300 accent-blue-600 cursor-pointer"
                          />
                        </td>
                        <td
                          className="px-3 py-1.5 font-mono text-xs font-bold whitespace-nowrap align-middle"
                          title={row.routingSlug}
                        >
                          <Link
                            href={ROUTES.admin.vendorAllocation(row.id)}
                            className="text-blue-600 hover:text-blue-700 hover:underline"
                          >
                            {row.allocationCode}
                          </Link>
                        </td>
                        <td className="px-3 py-1.5 max-w-[200px] align-middle">
                          <p
                            className="font-bold text-slate-900 truncate text-xs"
                            title={row.panelSurvey?.surveyName}
                          >
                            {row.panelSurvey?.surveyName ?? "—"}
                          </p>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {row.panelSurvey?.surveyCode}
                          </span>
                        </td>
                        <td className="px-3 py-1.5 max-w-[160px] align-middle">
                          <p
                            className="font-bold text-slate-900 truncate text-xs"
                            title={row.vendor?.companyName}
                          >
                            {row.vendor?.companyName ?? "—"}
                          </p>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {row.vendor?.vendorCode}
                          </span>
                        </td>
                        <td className="px-3 py-1.5 whitespace-nowrap align-middle">
                          <AllocationStatusBadge status={row.status} />
                        </td>
                        <td className="px-3 py-1.5 whitespace-nowrap align-middle">
                          <VendorResponseStatusBadge status={row.vendorResponseStatus} />
                        </td>
                        <td className="px-3 py-1.5 whitespace-nowrap align-middle">
                          <AllocationQuotaBar
                            completed={row.completedCount}
                            allocated={row.allocatedQuota}
                          />
                        </td>
                        <td className="px-3 py-1.5 text-xs font-bold tabular-nums text-emerald-700 whitespace-nowrap align-middle">
                          {formatCurrency(revenue)}
                        </td>
                        <td className="px-3 py-1.5 text-right align-middle whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1 flex-nowrap whitespace-nowrap shrink-0">
                            <Link
                              href={ROUTES.admin.vendorAllocation(row.id)}
                              className="h-7 px-2 inline-flex items-center gap-1 rounded-md bg-blue-600 text-white font-bold text-[11px] hover:bg-blue-700 shadow-sm shrink-0 transition-colors"
                              title="Open Allocation"
                            >
                              <span>Open</span>
                              <Eye className="h-3 w-3" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => copyRoutingLink(row.routingLink, row.id)}
                              className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shrink-0 transition-colors"
                              title="Copy vendor routing link"
                              aria-label="Copy vendor routing link"
                            >
                              {copiedAllocationId === row.id ? (
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <a
                              href={row.routingLink}
                              target="_blank"
                              rel="noreferrer"
                              className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shrink-0 transition-colors"
                              title="Test routing link (needs toid)"
                            >
                              <Link2 className="h-3.5 w-3.5" />
                            </a>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(row)}
                              className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 shrink-0 transition-colors"
                              title="Remove allocation"
                              aria-label={`Remove allocation ${row.allocationCode}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <AdminPagination
              page={page}
              totalPages={totalPages}
              total={meta?.total}
              pageSize={pageSize}
              pageSizeOptions={[10, 20, 50, 100, 200, 500]}
              onPageChange={setPage}
              onPageSizeChange={(n) => {
                setPageSize(n);
                setPage(1);
              }}
            />
          </>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Remove Vendor Allocation?"
        confirmLabel="Remove Allocation"
        description={
          deleteTarget
            ? `Remove allocation ${deleteTarget.allocationCode} (${
                deleteTarget.panelSurvey?.surveyName ?? "Survey"
              } → ${deleteTarget.vendor?.companyName ?? "Vendor"}).`
            : "This action cannot be undone."
        }
        loading={deleteMutation.isPending}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      >
        <p className="text-sm text-gray-600">
          {deleteTarget && (deleteTarget.startedCount ?? 0) > 0
            ? `This allocation has ${deleteTarget.startedCount} recorded session(s). Removing it will permanently unassign this vendor routing link.`
            : "The vendor will immediately lose access to this routing link."}
        </p>
      </ConfirmDialog>

      <ConfirmDialog
        open={bulkDeleteOpen}
        onOpenChange={setBulkDeleteOpen}
        title={`Remove ${selectedIds.length} Vendor Allocation(s)?`}
        confirmLabel={`Remove ${selectedIds.length}`}
        description={`This will permanently remove ${selectedIds.length} selected vendor allocation(s) and unassign their routing links.`}
        loading={bulkDeleteMutation.isPending}
        onConfirm={() => bulkDeleteMutation.mutate(selectedIds)}
      />
    </div>
  );
}
