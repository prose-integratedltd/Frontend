import * as React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = React.useState(false);
  
  // Extracting token from the URL context parameter if available
  const token = searchParams.get("token") || "";

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    // Front-end mismatch shield validation
    if (password !== confirmPassword) {
      toast.error("Validation Error", {
        description: "The passwords entered do not match each other.",
      });
      setIsLoading(false);
      return;
    }

    try {
      // Simulate patch request to authentication engine endpoint passing password and token
      await new Promise((resolve) => setTimeout(resolve, 2000));

      toast.success("Password updated!", {
        description: "Your secure login credentials have been reconfigured.",
      });

      // Reroute back to login context point
      navigate("/login");
    } catch (error) {
      console.error(error);
      toast.error("Reset Failed", {
        description: "The processing validation token expired or was corrupt.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col justify-center px-6 py-12 sm:px-16 lg:px-20 xl:px-24 bg-background">
      <div className="mx-auto w-full max-w-sm space-y-8">
        <div className="space-y-2">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Create new password</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Please configure a strong password architecture to regain server dashboard access privileges.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Hidden token field for seamless payload extraction */}
          <input type="hidden" name="token" value={token} />

          <div className="space-y-2">
            <Label htmlFor="password">New Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              disabled={isLoading}
              minLength={8}
              className="w-full bg-background border-input focus-visible:ring-ring"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm New Password</Label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              disabled={isLoading}
              className="w-full bg-background border-input focus-visible:ring-ring"
            />
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full font-medium"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Resetting credentials...
              </>
            ) : (
              "Update Password"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}