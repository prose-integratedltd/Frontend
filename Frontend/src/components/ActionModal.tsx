"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ActionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  actionText?: string;
  cancelText?: string;
  variant?: "default" | "destructive";
  /**
   * The async operation to perform.
   * Resolving true or void closes the modal. Returning false keeps it open.
   * Throwing an error keeps it open.
   */
  onConfirm: () => Promise<boolean | void> | void;
  children?: React.ReactNode;
}

export function ActionModal({
  open,
  onOpenChange,
  title,
  description,
  actionText = "Confirm",
  cancelText = "Cancel",
  variant = "default",
  onConfirm,
  children,
}: ActionModalProps) {
  const [isLoading, setIsLoading] = React.useState(false);

  const handleConfirm = async () => {
    setIsLoading(true);
    try {
      const shouldClose = await onConfirm();
      // If the action explicitly returns false, don't close.
      // Otherwise, assume success means close.
      if (shouldClose !== false) {
        onOpenChange(false);
      }
    } catch (error) {
      // Keep modal open on exception so user can read error toasts or inline warnings
      console.error("Action failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenChange = (nextOpen: boolean) => {
    // Crucial: completely prevent closing via clicking outside or Esc key while loading
    if (isLoading) return;
    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {/* 
        onPointerDownOutside and onEscapeKeyDown prevent accidental dismissals 
        during background execution 
      */}
      <DialogContent
        onPointerDownOutside={(e) => isLoading && e.preventDefault()}
        onEscapeKeyDown={(e) => isLoading && e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>

        {children && <div className="py-4">{children}</div>}

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            type="button"
            variant="ghost"
            disabled={isLoading}
            onClick={() => onOpenChange(false)}
          >
            {cancelText}
          </Button>
          <Button
            type="button"
            variant={variant}
            disabled={isLoading}
            onClick={handleConfirm}
            className="min-w-24"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing
              </>
            ) : (
              actionText
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
