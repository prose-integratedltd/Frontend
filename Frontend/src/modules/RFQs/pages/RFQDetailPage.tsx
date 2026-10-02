import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { API } from "@/api";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";

export default function RFQDetailPage() {
  const navigate = useNavigate();
  const { rfqId } = useParams<{ rfqId: string }>();

  const { data: rfq, isLoading } = useQuery({
    queryKey: ["rfqs", rfqId],
    queryFn: async () => {
      const { data } = await API.get(`/rfqs/${rfqId}/`);
      return data;
    },
    enabled: Boolean(rfqId),
  });

  if (isLoading || !rfq) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Button variant="ghost" className="w-fit px-0" onClick={() => navigate("/rfqs")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to RFQs
          </Button>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {rfq.client_name || rfq.rfq_id || "RFQ"}
          </h1>
          <p className="text-sm text-muted-foreground">RFQ detail view.</p>
        </div>
        <Permission permission={PERMISSIONS.RFQS_EDIT}>
          <Button variant="outline" onClick={() => navigate(`/rfqs/${rfqId}/edit`)}>
            Edit RFQ
          </Button>
        </Permission>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>RFQ details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Priority</p>
            <p className="text-sm">{rfq.priority || "—"}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Status</p>
            <p className="text-sm">{rfq.status || "—"}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
