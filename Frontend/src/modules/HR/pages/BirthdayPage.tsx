import { useQuery } from "@tanstack/react-query";
import { Cake, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { hrApi } from "../api";

export default function BirthdayPage() {
  const {
    data = [],
    isFetching,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["staff-birthdays"],
    queryFn: hrApi.birthdays,
  });
  return (
    <main className="container mx-auto space-y-6 py-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Birthdays</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Staff birthdays coming up in the next 90 days.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => void refetch()}
          disabled={isFetching}
        >
          <RefreshCw
            className={`mr-2 size-4 ${isFetching ? "animate-spin" : ""}`}
          />{" "}
          Refresh
        </Button>
      </header>
      {isError ? (
        <p role="alert" className="text-sm text-destructive">
          Birthday reminders could not be loaded.
        </p>
      ) : data.length ? (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((birthday) => (
            <Card key={`${birthday.id}-${birthday.next_birthday}`}>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">
                  {birthday.employee_name}
                </CardTitle>
                <Cake className="size-5 text-primary" />
              </CardHeader>
              <CardContent className="flex items-center justify-between text-sm text-muted-foreground">
                <span>
                  {birthday.department || "No department"}|
                  {birthday.job_title || ""}
                </span>

                <span className="text-right">
                  {new Date(
                    `${birthday.next_birthday}T00:00:00`,
                  ).toLocaleDateString()}
                  <br />
                  {birthday.days_until === 0
                    ? "Today"
                    : `In ${birthday.days_until} days`}
                </span>
              </CardContent>
            </Card>
          ))}
        </section>
      ) : (
        <p className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
          No upcoming birthdays found.
        </p>
      )}
    </main>
  );
}
