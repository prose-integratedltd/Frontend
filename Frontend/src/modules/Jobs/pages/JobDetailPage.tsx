import { useState } from "react";
import { ActionModal } from "@/components/ActionModal";
import { Button } from "@/components/ui/button";
import { toast } from "sonner"; // Or whatever toast library you favor

export default function JobDetailPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleDeactivateAccount = async () => {
    // 1. Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // 2. Simulate random error/success conditions
    const shouldFail = Math.random() > 0.5;

    if (shouldFail) {
      toast.error("Database connection timeout. Try again.");
      throw new Error("Action failed"); // The modal stays open!
    }

    toast.success("Account deactivated successfully.");
    // Implicitly returns void/undefined -> The modal automatically closes.
  };

  return (
    <div className="p-8">
      <Button onClick={() => setIsModalOpen(true)} variant="destructive">
        Deactivate Account
      </Button>

      <ActionModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title="Are you absolutely sure?"
        description="This action cannot be undone. This will permanently deactivate your account and remove your data from our servers."
        actionText="Deactivate"
        variant="destructive"
        onConfirm={handleDeactivateAccount}
      />
    </div>
  );
}
