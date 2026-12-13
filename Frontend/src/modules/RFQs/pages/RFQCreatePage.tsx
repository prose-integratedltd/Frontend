import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DynamicForm } from "@/components/forms/DynamicForm";
import {
  createRFQFormConfig,
  transformRFQFormData,
} from "@/modules/RFQs/forms/rfqFormConfig";
import { useDirtyRegistry } from "@/hooks/dirty-registry";

export default function RFQCreatePage() {
  const navigate = useNavigate();
  const { setTabDirty } = useDirtyRegistry();

  const handleBack = () => {
    navigate("/rfqs");
  };

  const handleDirtyChange = useCallback(
    (isDirty: boolean) => {
      setTabDirty("rfq-create", isDirty);
    },
    [setTabDirty],
  );

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2">
        <Button variant="ghost" className="w-fit px-0" onClick={handleBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to RFQs
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Create RFQ</h1>
          <p className="text-sm text-muted-foreground">Capture a new request for quotation using a reusable form.</p>
        </div>
      </div>

      <DynamicForm
        config={createRFQFormConfig()}
        submitEndpoint="/rfqs/"
        submitMethod="POST"
        transformData={transformRFQFormData}
        queryKey="rfqs-list"
        onDirtyChange={handleDirtyChange}
        onSuccess={() => {
          setTabDirty("rfq-create", false);
          navigate("/rfqs");
        }}
      />
    </div>
  );
}
