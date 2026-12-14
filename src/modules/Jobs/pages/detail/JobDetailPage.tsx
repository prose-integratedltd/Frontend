// src/features/jobs/detail/JobDetailPage.tsx
import { useState } from "react";
import { useParams } from "react-router-dom";
import { useBlocker } from "react-router-dom";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

import { DirtyProvider, useDirtyRegistry } from "../../../../hooks/dirty-registry";
import { LocationsTab } from "./tabs/LocationsTab";
import { ItemsTab } from "./tabs/ItemsTab";
import { OverviewTab } from "./tabs/OverviewTab";
import { TimeTab } from "./tabs/TimeTab";
import { NotesTab } from "./tabs/NotesTab";
import { DocumentsTab } from "./tabs/DocumentsTab";
import { MediaTab } from "./tabs/MediaTab";
import { InvoiceTab } from "./tabs/InvoiceTab";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { jobApi } from "../../api";

const TAB_LABELS: Record<string, string> = {
  overview: "Overview",
  items: "Items",
  timeline: "Timeline",
  notes: "Notes",
  documents: "Documents",
  media: "Media",
  locations: "Locations",
  invoice: "Invoice",
};

function JobDetailPageInner({ jobId }: { jobId: string }) {
  const { isAnyDirty, dirtyTabs } = useDirtyRegistry();
  const [activeTab, setActiveTab] = useState("overview");
  const { data: job, isLoading } = useQuery({
    queryKey: ["jobs", jobId],
    queryFn: () => jobApi.getByJobId(jobId),
  });
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isAnyDirty && currentLocation.pathname !== nextLocation.pathname,
  );
  const dirtyTabNames = Object.entries(dirtyTabs)
    .filter(([, dirty]) => dirty)
    .map(([key]) => TAB_LABELS[key] ?? key);
  const tabEntries = Object.entries(TAB_LABELS).filter(
    ([key]) => key !== "invoice" || job?.status === "completed",
  );

  if (isLoading || !job) {
    return (
      <div className="container mx-auto max-w-6xl py-6 space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const internalJobId = String(job.id);
  const visibleActiveTab = tabEntries.some(([key]) => key === activeTab)
    ? activeTab
    : (tabEntries[0]?.[0] ?? "overview");

  return (
    <div className="container mx-auto py-6">
      <Tabs value={visibleActiveTab} onValueChange={setActiveTab}>
        <TabsList className="mx-auto flex w-fit">
          {tabEntries.map(([key, label]) => (
            <TabsTrigger key={key} value={key}>
              {label}
              {dirtyTabs[key] && (
                <span className="ml-1.5 h-1.5 w-1.5 rounded-full bg-primary" />
              )}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="overview">
          <OverviewTab jobId={internalJobId} job={job} />
        </TabsContent>
        <TabsContent value="items">
          <ItemsTab jobId={internalJobId} />
        </TabsContent>
        <TabsContent value="timeline">
          <TimeTab jobId={internalJobId} />
        </TabsContent>
        <TabsContent value="notes">
          <NotesTab jobId={internalJobId} />
        </TabsContent>
        <TabsContent value="documents">
          <DocumentsTab jobId={internalJobId} />
        </TabsContent>
        <TabsContent value="media">
          <MediaTab jobId={internalJobId} />
        </TabsContent>
        <TabsContent value="locations">
          <LocationsTab jobId={internalJobId} />
        </TabsContent>
        {job.status === "completed" && (
          <TabsContent value="invoice">
            <InvoiceTab job={job} />
          </TabsContent>
        )}
      </Tabs>

      <AlertDialog open={blocker.state === "blocked"}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>You have unsaved changes</AlertDialogTitle>
            <AlertDialogDescription>
              Unsaved changes in: {dirtyTabNames.join(", ")}. Save or discard
              before leaving this page.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => blocker.state === "blocked" && blocker.reset()}
            >
              Stay on page
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => blocker.state === "blocked" && blocker.proceed()}
            >
              Discard & leave
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function JobDetailPage() {
  const { jobId } = useParams<{ jobId: string }>();
  if (!jobId) return null;

  return (
    <DirtyProvider>
      <JobDetailPageInner jobId={jobId} />
    </DirtyProvider>
  );
}
