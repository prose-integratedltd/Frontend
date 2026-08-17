import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { resetPassword, validateResetToken } from "@/api";

export default function ResetPasswordPage() {
  const navigate = useNavigate();

  const { uid, token } = useParams();
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);

  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    if (password !== confirmPassword) {
      toast.error("Validation Error", {
        description: "The passwords entered do not match each other.",
      });
      setIsLoading(false);
      return;
    }

    try {
      await resetPassword(uid!, token!, password, confirmPassword);

      toast.success("Password updated!", {
        description: "Your secure login credentials have been reconfigured.",
      });

      navigate("/login");
    } catch (error: any) {
      const data = error.response?.data;

      if (data?.new_password) {
        toast.error(data.new_password.join("\n"));
        setIsLoading(false);

        return;
      }

      toast.error(data?.detail ?? "Password reset failed.");
    }
  };

  useEffect(() => {
    const validate = async () => {
      if (!uid || !token) {
        setTokenValid(false);
        return;
      }

      try {
        const { data } = await validateResetToken(uid, token);
        setTokenValid(data.valid);
      } catch {
        setTokenValid(false);
      }
    };
    validate();
  }, [uid, token]);

  useEffect(() => {
    if (!tokenValid) return;

    const interval = setInterval(async () => {
      try {
        const { data } = await validateResetToken(uid!, token!);

        if (!data.valid) {
          setTokenValid(false);

          toast.error("Your reset session has expired.");
        }
      } catch {}
    }, 60000);

    return () => clearInterval(interval);
  }, [tokenValid]);

  if (tokenValid === null) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="animate-spin h-8 w-8" />
      </div>
    );
  }

  if (!tokenValid) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="max-w-md text-center">
          <h2 className="text-2xl font-bold">Reset link expired</h2>

          <p className="mt-3 text-muted-foreground">
            This password reset link has expired or has already been used.
          </p>

          <Button className="mt-6" onClick={() => navigate("/forgot-password")}>
            Request another reset link
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-center px-6 py-12 sm:px-16 lg:px-20 xl:px-24 bg-background">
      <div className="mx-auto w-full max-w-sm space-y-8">
        <div className="flex items-center">
          <Link
            to="/login"
            className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to login
          </Link>
        </div>
        <div className="space-y-2">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">
            Create new password
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Please configure a strong password architecture to regain server
            dashboard access privileges.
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
