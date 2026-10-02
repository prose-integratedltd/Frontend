import { useMemo } from "react";
import { ArrowLeft } from "lucide-react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type {
  ClientDetail,
  ClientSummaryMetrics,
} from "@/modules/Clients/types";
import { clientApi } from "../api";
import { invoiceApi } from "@/modules/Invoices/api";
import { jobApi } from "@/modules/Jobs/api";

export default function ClientDetailPage() {
  const navigate = useNavigate();
  const { clientId } = useParams<{ clientId: string }>();
  const isValidClientId = Boolean(clientId && /^\d+$/.test(clientId));

  const { data: client, isLoading: clientLoading } = useQuery<ClientDetail>({
    queryKey: ["clients", clientId],
    queryFn: () => clientApi.retrieve(clientId!),
    enabled: isValidClientId,
  });

  const { data: jobsData } = useQuery({
    queryKey: ["clients", clientId, "jobs"],
    queryFn: async () => {
      const response = await jobApi.list({
        client: Number(clientId),
        page_size: 100,
      });
      return response.results;
    },
    enabled: isValidClientId,
  });

  const { data: invoicesData } = useQuery({
    queryKey: ["clients", clientId, "invoices"],
    queryFn: async () => {
      const response = await invoiceApi.list({
        client: Number(clientId),
        page_size: 100,
      });
      return response.results;
    },
    enabled: isValidClientId,
  });

  const metrics = useMemo<ClientSummaryMetrics | null>(() => {
    if (!client || !jobsData || !invoicesData) return null;

    const totalJobs = jobsData.length;
    const revenue = invoicesData.reduce(
      (sum, invoice) => sum + Number(invoice.amount || 0),
      0,
    );
    const pendingInvoices = invoicesData.filter(
      (invoice) => invoice.status !== "paid" && invoice.status !== "cancelled",
    ).length;
    const pendingJobs = jobsData.filter(
      (job) => job.status !== "completed" && job.status !== "cancelled",
    ).length;
    const lastJobDate = jobsData.length
      ? jobsData.reduce(
          (latest, job) =>
            new Date(job.created_at) > new Date(latest.created_at)
              ? job
              : latest,
          jobsData[0],
        ).created_at
      : null;
    const overdueInvoices = invoicesData.filter(
      (invoice) =>
        invoice.status === "overdue" || invoice.status === "critical_overdue",
    ).length;

    return {
      totalJobs,
      revenue,
      pendingInvoices,
      pendingJobs,
      lastJobDate,
      overdueInvoices,
    };
  }, [client, jobsData, invoicesData]);

  if (!isValidClientId) {
    return <Navigate to="/clients" replace />;
  }

  if (clientLoading || !client) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2">
        <Button
          variant="ghost"
          className="w-fit px-0"
          onClick={() => navigate("/clients")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to clients
        </Button>

        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {client.client_name}
          </h1>
          <p className="text-sm text-muted-foreground">{client.client_email}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {metrics &&
          [
            { label: "Jobs", value: metrics.totalJobs },
            { label: "Revenue", value: `$${metrics.revenue.toFixed(2)}` },
            { label: "Pending invoices", value: metrics.pendingInvoices },
            { label: "Pending jobs", value: metrics.pendingJobs },
            {
              label: "Last job date",
              value: metrics.lastJobDate
                ? new Date(metrics.lastJobDate).toLocaleDateString()
                : "—",
            },
            { label: "Overdue invoices", value: metrics.overdueInvoices },
          ].map((item) => (
            <Card key={item.label}>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {item.label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold">{item.value}</p>
              </CardContent>
            </Card>
          ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Client details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Address</p>
            <p className="text-sm">{client.client_address || "—"}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Status</p>
            <p className="text-sm">
              {client.is_active ? "Active" : "Inactive"}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">VAT</p>
            <p className="text-sm">
              {client.requires_vat ? "Required" : "Not required"}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Created</p>
            <p className="text-sm">
              {new Date(client.created_at).toLocaleDateString()}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
