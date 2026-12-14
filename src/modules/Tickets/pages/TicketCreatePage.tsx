import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { DynamicForm } from "@/components/forms/DynamicForm";
import { createTicketFormConfig } from "../forms/ticketFormConfig";

export default function TicketCreatePage() {
  const navigate = useNavigate();

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2">
        <Button variant="ghost" className="w-fit px-0" onClick={() => navigate("/tickets")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to tickets
        </Button>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Create ticket</h1>
      </div>

      <DynamicForm
        config={createTicketFormConfig()}
        submitEndpoint="/tickets/"
        submitMethod="POST"
        queryKey={["tickets-list"]}
        onSuccess={() => navigate("/tickets")}
      />
    </div>
  );
}
