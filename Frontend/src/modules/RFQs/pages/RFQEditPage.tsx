import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { API } from "@/api";
import type { RFQ } from "@/modules/RFQs/types";

export default function RFQEditPage() {
  const navigate = useNavigate();
  const { rfqId } = useParams<{ rfqId: string }>();
  const [form, setForm] = useState({ priority: "medium", status: "draft" });

  const { data: rfq, isLoading } = useQuery<RFQ>({
    queryKey: ["rfqs", rfqId],
    queryFn: async () => {
      const { data } = await API.get<RFQ>(`/rfqs/${rfqId}/`);
      return data;
    },
    enabled: Boolean(rfqId),
  });

  useEffect(() => {
    if (rfq) {
      setForm({
        priority: rfq.priority || "medium",
        status: rfq.status || "draft",
      });
    }
  }, [rfq]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await API.patch(`/rfqs/${rfqId}/`, {
      priority: form.priority,
      status: form.status,
    });
    navigate(`/rfqs/${rfqId}`);
  };

  if (isLoading || !rfq) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2">
        <Button variant="ghost" className="w-fit px-0" onClick={() => navigate(`/rfqs/${rfqId}`)}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to RFQ
        </Button>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Edit RFQ</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>RFQ details</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-sm font-medium">Client name</label>
              <input
                className="w-full rounded-md border border-input bg-background px-3 py-2"
                value={form.client_name}
                onChange={(event) => setForm({ ...form, client_name: event.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Priority</label>
              <select
                className="w-full rounded-md border border-input bg-background px-3 py-2"
                value={form.priority}
                onChange={(event) => setForm({ ...form, priority: event.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <select
                className="w-full rounded-md border border-input bg-background px-3 py-2"
                value={form.status}
                onChange={(event) => setForm({ ...form, status: event.target.value })}
              >
                <option value="draft">Draft</option>
                <option value="submitted">Submitted</option>
              </select>
            </div>
            <Button type="submit">Save changes</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
