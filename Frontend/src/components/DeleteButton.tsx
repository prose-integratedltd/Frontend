// src/components/common/DeleteButton.tsx
import { useState } from "react";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ActionModal } from "./ActionModal";

interface DeleteButtonProps {
  onDelete: () => Promise<unknown> | void;
  title?: string;
  description?: string;
  itemLabel?: string;
  disabled?: boolean;
  size?: "icon" | "sm" | "default";
  className?: string;
}

export function DeleteButton({
  onDelete,
  title = "Delete this item?",
  description,
  itemLabel = "this item",
  disabled,
  size = "icon",
  className,
}: DeleteButtonProps) {
  const [open, setOpen] = useState(false);

  const handleConfirm = async () => {
    await onDelete();
  };

  return (
    <>
      <Button
        type="button"
        size={size}
        variant="ghost"
        aria-label="Delete"
        disabled={disabled}
        className={className}
        onClick={() => setOpen(true)}
      >
        <Trash2 className="h-4 w-4 text-destructive" />
      </Button>

      <ActionModal
        open={open}
        onOpenChange={setOpen}
        title={title}
        description={
          description ??
          `Are you sure you want to delete ${itemLabel}? This can't be undone.`
        }
        actionText="Delete"
        variant="destructive"
        onConfirm={handleConfirm}
      />
    </>
  );
}
