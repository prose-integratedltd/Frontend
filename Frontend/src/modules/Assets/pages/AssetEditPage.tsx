import { useCallback } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { API } from "@/api";
import { useDirtyRegistry } from "@/hooks/dirty-registry";
import { DynamicForm } from "@/components/forms/DynamicForm";
import { editAssetFormConfig } from "../forms/assets.config";

export default function AssetEditPage() {
  const navigate = useNavigate();
  const { assetId } = useParams<{ assetId: string }>();
  const { setTabDirty } = useDirtyRegistry();

  const { data: asset, isLoading } = useQuery({
    queryKey: ["assets", assetId],
    queryFn: async () => {
      const { data } = await API.get(`/assets/${assetId}/`);
      return data;
    },
    enabled: Boolean(assetId),
  });

  const handleDirtyChange = useCallback(
    (isDirty: boolean) => {
      setTabDirty(`asset-edit-${assetId}`, isDirty);
    },
    [setTabDirty, assetId],
  );

  const handleBack = () => {
    if (
      window.confirm(
        "You have unsaved changes. Are you sure you want to leave?",
      )
    ) {
      setTabDirty(`asset-edit-${assetId}`, false);
      navigate(`/assets/${assetId}`);
    }
  };

  if (isLoading || !asset) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  const initialData = {
    name: asset.name || asset.asset_name || "",
    serial_number: asset.serial_number || "",
    location: asset.location || "",
    status: asset.status || "active",
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2">
        <Button variant="ghost" className="w-fit px-0" onClick={handleBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to asset
        </Button>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Edit asset
        </h1>
      </div>

      <DynamicForm
        config={editAssetFormConfig()}
        initialData={initialData}
        submitEndpoint={`/assets/${assetId}/`}
        submitMethod="PATCH"
        queryKey={["assets", assetId ?? ""]}
        submitLabel="Save changes"
        onDirtyChange={handleDirtyChange}
        onSuccess={() => {
          setTabDirty(`asset-edit-${assetId}`, false);
          navigate(`/assets/${assetId}`);
        }}
      />
    </div>
  );
}
