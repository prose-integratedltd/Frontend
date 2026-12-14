
import { useState } from "react";
import type { FormEvent } from "react";
import { toast } from "sonner";
import { Loader2, ShieldCheck, Eye, EyeOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { changePassword } from "@/api";

interface ChangePasswordModalProps {
  onPasswordChanged: () => Promise<void>;
}

export default function ChangePasswordModal({
  onPasswordChanged,
}: ChangePasswordModalProps) {
  const [isLoading, setIsLoading] = useState(false);

  const [showPasswords, setShowPasswords] = useState({
    oldPassword: false,
    password: false,
    confirmPassword: false,
  });

  const togglePassword = (
    field: keyof typeof showPasswords,
  ) => {
    setShowPasswords((previous) => ({
      ...previous,
      [field]: !previous[field],
    }));
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const oldPassword = formData.get("oldPassword") as string;
    const password = formData.get("password") as string;
    const confirmPassword = formData.get(
      "confirmPassword",
    ) as string;

    if (password !== confirmPassword) {
      toast.error("Validation Error", {
        description: "The passwords entered do not match.",
      });
      return;
    }

    setIsLoading(true);

    try {
      await changePassword(
        oldPassword,
        password,
        confirmPassword,
      );

      await onPasswordChanged();

      toast.success("Password updated!", {
        description: "Your password has been changed successfully.",
      });
    } catch (error: unknown) {
      const err = error as {
        response?: {
          data?: {
            detail?: string;
            new_password?: string[];
            old_password?: string[];
          };
        };
      };

      const data = err.response?.data;

      if (data?.new_password?.length) {
        toast.error(data.new_password.join("\n"));
      } else if (data?.old_password?.length) {
        toast.error(data.old_password.join("\n"));
      } else {
        toast.error(
          data?.detail ?? "Password update failed.",
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const passwordFields = [
    {
      id: "oldPassword",
      label: "Current password",
      autoComplete: "current-password",
      visible: showPasswords.oldPassword,
      toggle: () => togglePassword("oldPassword"),
    },
    {
      id: "password",
      label: "New password",
      autoComplete: "new-password",
      visible: showPasswords.password,
      toggle: () => togglePassword("password"),
    },
    {
      id: "confirmPassword",
      label: "Confirm new password",
      autoComplete: "new-password",
      visible: showPasswords.confirmPassword,
      toggle: () => togglePassword("confirmPassword"),
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="change-password-title"
        className="my-auto w-full max-w-md rounded-xl border bg-background p-6 shadow-2xl sm:p-8"
      >
        <div className="space-y-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ShieldCheck className="h-6 w-6" />
          </div>

          <div className="space-y-2">
            <h2
              id="change-password-title"
              className="text-2xl font-bold tracking-tight"
            >
              Change your password
            </h2>

            <p className="text-sm leading-relaxed text-muted-foreground text-align-center">
              You must update your password before continuing
              to ProseOne.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {passwordFields.map((field) => (
              <div key={field.id} className="space-y-2">
                <Label htmlFor={field.id}>{field.label}</Label>

                <div className="relative">
                  <Input
                    id={field.id}
                    name={field.id}
                    type={field.visible ? "text" : "password"}
                    autoComplete={field.autoComplete}
                    required
                    minLength={8}
                    disabled={isLoading}
                    className="pr-10"
                  />

                  <button
                    type="button"
                    onClick={field.toggle}
                    disabled={isLoading}
                    aria-label={
                      field.visible
                        ? `Hide ${field.label.toLowerCase()}`
                        : `Show ${field.label.toLowerCase()}`
                    }
                    aria-pressed={field.visible}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-r-md"
                  >
                    {field.visible ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            ))}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating password...
                </>
              ) : (
                "Update password"
              )}
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}
