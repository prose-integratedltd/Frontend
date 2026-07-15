import { useState } from "react";
import { MapPin, Paperclip, MessageSquare, ShieldCheck, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import type { FullJobDetail } from "../types";

interface TabsProps {
  job: FullJobDetail;
  onAddNote: (content: string) => Promise<void>;
}

export function JobDetailTabs({ job, onAddNote }: TabsProps) {
  const [noteText, setNoteText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmitNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setSubmitting(true);
    try {
      await onAddNote(noteText);
      setNoteText("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Tabs defaultValue="manifest" className="w-full">
      <TabsList className="grid w-full grid-cols-4 max-w-xl">
        <TabsTrigger value="manifest">Manifest ({job.items.length})</TabsTrigger>
        <TabsTrigger value="routing">Waypoints ({job.delivery_locations.length})</TabsTrigger>
        <TabsTrigger value="paperwork">Files ({job.documents.length})</TabsTrigger>
        <TabsTrigger value="logs">Memos ({job.notes.length})</TabsTrigger>
      </TabsList>

      {/* MANIFEST */}
      <TabsContent value="manifest" className="pt-4">
        <Card>
          <CardHeader><CardTitle className="text-sm font-semibold">Tracked Cargo Manifest</CardTitle></CardHeader>
          <CardContent>
            {job.items.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No inventory cargo units mapped.</p>
            ) : (
              <div className="border rounded-md overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-muted/50 text-xs uppercase text-muted-foreground border-b">
                    <tr>
                      <th className="p-3">Item</th>
                      <th className="p-3">SKU</th>
                      <th className="p-3 text-right">Qty</th>
                      <th className="p-3 text-right">Metrics</th>
                    </tr>
                  </thead>
                    <tbody className="divide-y">
                      {job.items.map((item) => (
                        <tr key={item.id} className="hover:bg-muted/30">
                          <td className="p-3 font-medium">{item.name}</td>
                          <td className="p-3 font-mono text-xs text-muted-foreground">{item.sku || "—"}</td>
                          <td className="p-3 text-right">{item.quantity} <span className="text-muted-foreground text-xs">{item.unit_of_measure}</span></td>
                          <td className="p-3 text-right text-xs text-muted-foreground">{item.weight || "—"} | {item.volume || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* ROUTING */}
      <TabsContent value="routing" className="pt-4">
        <Card>
          <CardHeader><CardTitle className="text-sm font-semibold">Dispatch Route Configuration</CardTitle></CardHeader>
          <CardContent>
            {job.delivery_locations.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No route coordinates established.</p>
            ) : (
              <div className="relative border-l border-muted pl-6 ml-3 space-y-6 py-2">
                {job.delivery_locations
                  .sort((a, b) => a.sequence_order - b.sequence_order)
                  .map((loc) => (
                    <div key={loc.id} className="relative">
                      <span className="absolute -left-9 top-0.5 bg-background border flex items-center justify-center rounded-full h-6 w-6 text-xs font-bold text-muted-foreground">
                        {loc.sequence_order}
                      </span>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-sm">{loc.address_line_1}</h4>
                          <Badge variant="outline" className="text-[10px] uppercase tracking-wider px-1.5 py-0">
                            {loc.location_type}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">{loc.city}, {loc.state_province ? `${loc.state_province}, ` : ""}{loc.country}</p>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* PAPERS/FILES */}
      <TabsContent value="paperwork" className="pt-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold">Secured Documentation</CardTitle>
            <Button size="sm" variant="outline" className="h-8"><Plus className="h-3.5 w-3.5 mr-1" /> Add File</Button>
          </CardHeader>
          <CardContent className="grid gap-2">
            {job.documents.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No data uploads attached.</p>
            ) : (
              job.documents.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/40 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/5 p-2 rounded text-primary"><Paperclip className="h-4 w-4" /></div>
                    <div>
                      <h5 className="text-sm font-medium">{doc.title}</h5>
                      <p className="text-xs text-muted-foreground">{doc.document_type} • {doc.uploaded_by_username}</p>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground font-mono">{(doc.file_size / 1024).toFixed(1)} KB</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* MEMOS LOG */}
      <TabsContent value="logs" className="pt-4">
        <Card>
          <CardHeader><CardTitle className="text-sm font-semibold">Internal Audit Memos</CardTitle></CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleSubmitNote} className="space-y-2">
              <textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Commit system alert note down the execution thread..."
                className="w-full text-sm border rounded-lg p-3 bg-background focus:outline-none focus:ring-1 focus:ring-ring min-h-[80px]"
              />
              <div className="flex justify-end">
                <Button type="submit" size="sm" className="h-8" disabled={!noteText.trim() || submitting}>
                  <MessageSquare className="h-3.5 w-3.5 mr-1.5" /> Commit Note
                </Button>
              </div>
            </form>

            <Separator />
            <div className="space-y-4">
              {job.notes.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No logged records tracking.</p>
              ) : (
                job.notes.map((note) => (
                  <div key={note.id} className="p-3 border rounded-lg bg-muted/20 space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground flex items-center gap-1">
                        <ShieldCheck className="h-3.5 w-3.5 text-muted-foreground" /> {note.author_username}
                      </span>
                      <span>{new Date(note.created_at).toLocaleString()}</span>
                    </div>
                    <p className="text-sm text-foreground/90 whitespace-pre-wrap">{note.content}</p>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}