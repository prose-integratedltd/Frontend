import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DynamicForm } from "@/components/forms/DynamicForm";
import { rfqApi } from "@/modules/RFQs/api/rfqs.api";
import {
  createRFQFormConfig,
  transformRFQFormData,
} from "@/modules/RFQs/forms/rfqFormConfig";
import type { RFQ } from "@/modules/RFQs/types";

export default function RFQEditPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { rfqId } = useParams<{ rfqId: string }>();

  const {
    data: rfq,
    isLoading,
    isError,
    refetch,
  } = useQuery<RFQ>({
    queryKey: ["rfqs", rfqId],
    queryFn: () => rfqApi.get(rfqId!),
    enabled: Boolean(rfqId),
  });

  if (isLoading) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  if (isError || !rfq) {
    return (
      <div className="container mx-auto py-6 space-y-4">
        <p className="text-sm text-destructive">Unable to load this RFQ.</p>
        <Button variant="outline" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  const config = {
    ...createRFQFormConfig(),
    title: "Edit RFQ details",
    description: "Update the request, terms, and award status.",
    submitLabel: "Save changes",
    successMessage: "RFQ updated successfully.",
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2">
        <Button
          variant="ghost"
          className="w-fit px-0"
          onClick={() =>
            navigate(`/rfqs/${encodeURIComponent(rfq.rfq_id)}`)
          }
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to RFQ
        </Button>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Edit RFQ
        </h1>
      </div>

      <DynamicForm
        config={config}
        initialData={{ ...rfq }}
        submitEndpoint={`/rfqs/${encodeURIComponent(rfq.rfq_id)}/`}
        submitMethod="PATCH"
        transformData={transformRFQFormData}
        queryKey={["rfqs"]}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["rfqs-list"] });
          navigate(`/rfqs/${encodeURIComponent(rfq.rfq_id)}`);
        }}
      />
    </div>
  );
}
