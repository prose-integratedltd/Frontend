import { useCallback, useMemo } from "react";
import { ArrowLeft } from "lucide-react";
import { useBlocker, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDirtyRegistry } from "@/hooks/dirty-registry";
import type { Asset } from "../types";
import { DynamicForm } from "@/components/forms/DynamicForm";
import { editAssetFormConfig } from "../forms/assets.config";
import { AssetsAPI } from "../api";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";

export default function AssetDetailPage() {
  const navigate = useNavigate();
  const { assetId } = useParams<{ assetId: string }>();
  const { isAnyDirty, setTabDirty } = useDirtyRegistry();

  const { data: asset, isLoading } = useQuery<Asset>({
    queryKey: ["assets", assetId],
    queryFn: () => AssetsAPI.getAsset(assetId!),
    enabled: Boolean(assetId),
  });

  const handleDirtyChange = useCallback(
    (isAnyDirty: boolean) => {
      if (assetId) {
        setTabDirty(`asset-detail-${assetId}`, isAnyDirty);
      }
    },
    [setTabDirty, assetId],
  );
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isAnyDirty && currentLocation.pathname !== nextLocation.pathname,
  );

  const initialData = useMemo(() => {
    if (!asset) return {};
    return {
      asset_id: asset.asset_id ?? "",
      name: asset.name ?? "",
      category: asset.category ?? "",
      asset_type: asset.asset_type ?? "OFFICE_ITEM",
      purchase_date: asset.purchase_date ?? "",
      purchase_cost: asset.purchase_cost ? Number(asset.purchase_cost) : "",
      supplier: asset.supplier ?? "",
      warranty_expiry: asset.warranty_expiry ?? "",
      status: asset.status ?? "AVAILABLE",
      condition: asset.condition ?? "GOOD",
      description: asset.description ?? "",
      notes: asset.notes ?? "",
    };
  }, [asset]);

  if (isLoading || !asset) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Button
            variant="ghost"
            className="w-fit px-0"
            onClick={() => navigate("/assets")}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to assets
          </Button>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {asset.name}{" "}
            <span className="text-muted-foreground">({asset.asset_id})</span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Asset detail & inline edit view.
          </p>
        </div>
      </div>

      <Permission permission={PERMISSIONS.ASSETS_EDIT}>
        <DynamicForm
          config={editAssetFormConfig()}
          initialData={initialData}
          submitEndpoint={`/assets/${assetId}/`}
          submitMethod="PATCH"
          queryKey={["assets", assetId ?? ""]}
          submitLabel="Save changes"
          hideSubmitWhenClean={true}
          onDirtyChange={handleDirtyChange}
          onSuccess={() => {
            if (assetId) setTabDirty(`asset-detail-${assetId}`, false);
          }}
        />
      </Permission>

      <AlertDialog open={blocker.state === "blocked"}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>You have unsaved changes</AlertDialogTitle>
            <AlertDialogDescription>
              Save or discard before leaving this page.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => blocker.state === "blocked" && blocker.reset()}
            >
              Stay on page
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                blocker.state === "blocked" && blocker.proceed();

                if (assetId) {
                  setTabDirty(`asset-detail-${assetId}`, false);
                }
              }}
            >
              Discard & leave
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
