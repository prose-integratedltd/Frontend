import * as React from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Loader2, ArrowLeft, KeyRound, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requestPasswordReset } from "@/api";

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = React.useState(false);
  const [isSubmitted, setIsSubmitted] = React.useState(false);
  const [submittedEmail, setSubmittedEmail] = React.useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);
    const email = formData.get("email") as string;
    setSubmittedEmail(email);

    try {
      await requestPasswordReset(email);

      toast.success("Recovery email dispatched!", {
        description: `Check your inbox at ${email}`,
      });
      setIsSubmitted(true);
    } catch (error) {
      console.error(error);
      toast.error("Request failed", {
        description: "Could not process request. Please try again later.",
      });
    }
    {
      setIsLoading(false);
    }
  };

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

        {!isSubmitted ? (
          <>
            <div className="space-y-2">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <KeyRound className="h-5 w-5" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight">
                Forgot password?
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Enter your registered corporate email below and we'll transmit a
                secure recovery token link.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Corporate Email Address</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="name@company.com"
                  autoComplete="email"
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
                    Transmitting token...
                  </>
                ) : (
                  "Send recovery link"
                )}
              </Button>
            </form>
          </>
        ) : (
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <MailCheck className="h-5 w-5" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight">
                Check your email
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                We have transmitted a secure password reset credential
                documentation to{" "}
                <span className="font-semibold text-foreground">
                  {submittedEmail}
                </span>
                . The authentication authorization window remains valid for 15
                minutes.
              </p>
            </div>

            <div className="pt-2 border-t border-border">
              <p className="text-xs text-muted-foreground">
                Didn't receive the digital key? Check your spam folder or{" "}
                <button
                  type="button"
                  onClick={() => setIsSubmitted(false)}
                  className="text-primary hover:underline font-medium"
                >
                  click here to retry
                </button>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
