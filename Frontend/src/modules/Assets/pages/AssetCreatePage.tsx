import { useCallback } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { useDirtyRegistry } from "@/hooks/dirty-registry";
import { DynamicForm } from "@/components/forms/DynamicForm";
import { createAssetFormConfig } from "../forms/assets.config";

export default function AssetCreatePage() {
  const navigate = useNavigate();
  const { setTabDirty } = useDirtyRegistry();

  const handleDirtyChange = useCallback(
    (isDirty: boolean) => {
      setTabDirty("asset-create", isDirty);
    },
    [setTabDirty],
  );

  const handleBack = () => {
    navigate("/assets");
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2">
        <Button variant="ghost" className="w-fit px-0" onClick={handleBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to assets
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Create asset
          </h1>
          <p className="text-sm text-muted-foreground">
            Capture essential info, purchase cost, and initial status.
          </p>
        </div>
      </div>

      <DynamicForm
        config={createAssetFormConfig()}
        submitEndpoint="/assets/"
        submitMethod="POST"
        queryKey="assets-list"
        onDirtyChange={handleDirtyChange}
        onSuccess={() => {
          setTabDirty("asset-create", false);
          navigate("/assets");
        }}
      />
    </div>
  );
}
