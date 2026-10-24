import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table/DataTable";
import { useServerTable } from "@/hooks/useServerTable";
import { createStaffColumns } from "../features/staff.columns";
import { hrApi } from "../api";
import type { StaffMember } from "../types";

const departments = [
  ["ADM", "Administration"],
  ["TRN", "Transport"],
  ["HR", "Human Resources"],
  ["IT", "Information Technology"],
  ["FIN", "Finance"],
  ["MKT", "Marketing"],
  ["WRH", "Warehouse"],
  ["MDL", "Medical Logistics"],
  ["CC", "Customer Care"],
];

export default function StaffListPage() {
  const navigate = useNavigate();
  const table = useServerTable<StaffMember>({
    queryKey: ["staff-list"],
    fetchFn: hrApi.listStaff,
    initialSorting: [{ id: "first_name", desc: false }],
    initialFilters: { search: "", department: "", is_active: "" },
  });
  const columns = useMemo(
    () => createStaffColumns((staff) => navigate(`/staff/${staff.id}/performance`)),
    [navigate],
  );
  const { data, isLoading, isFetching, error, refetch, pagination, sorting,
    filters, totalCount, pageCount, setPagination, setSorting, setFilters,
    clearFilters } = table;

  return (
    <main className="container mx-auto space-y-6 py-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Staff</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Search and review staff records. Select a staff member to open their performance dashboard.
        </p>
      </header>
      <DataTable
        manual
        data={data}
        columns={columns}
        loading={isLoading || isFetching}
        error={error}
        pageCount={pageCount}
        totalCount={totalCount}
        pagination={pagination}
        sorting={sorting}
        onPaginationChange={setPagination}
        onSortingChange={setSorting}
        onRetry={refetch}
        emptyTitle="No staff found"
        emptyDescription="Try adjusting your search or filters."
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <input
              aria-label="Search staff"
              placeholder="Search name, email, or role"
              value={String(filters.search ?? "")}
              onChange={(event) => setFilters({ search: event.target.value })}
              className="h-9 w-full min-w-[220px] rounded-lg border border-input bg-background px-3 text-sm sm:w-auto"
            />
            <select
              aria-label="Filter by department"
              value={String(filters.department ?? "")}
              onChange={(event) => setFilters({ department: event.target.value })}
              className="h-9 rounded-lg border border-input bg-background px-3 text-sm"
            >
              <option value="">All departments</option>
              {departments.map(([code, label]) => (
                <option key={code} value={code}>{label}</option>
              ))}
            </select>
            <select
              aria-label="Filter by staff status"
              value={String(filters.is_active ?? "")}
              onChange={(event) => setFilters({ is_active: event.target.value })}
              className="h-9 rounded-lg border border-input bg-background px-3 text-sm"
            >
              <option value="">All statuses</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
            {(filters.search || filters.department || filters.is_active) && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <X className="mr-1 size-4" /> Clear filters
              </Button>
            )}
          </div>
        }
        actions={
          <Button variant="outline" size="sm" onClick={() => void refetch()} disabled={isFetching}>
            <RefreshCw className={`mr-2 size-4 ${isFetching ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        }
      />
    </main>
  );
}
