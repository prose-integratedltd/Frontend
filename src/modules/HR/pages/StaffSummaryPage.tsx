import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Cake, CalendarDays, RefreshCw, Users, UserCheck, BriefcaseBusiness } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { hrApi } from "../api";
import type { StaffSummary } from "../types";

export default function StaffSummaryPage() {
  const navigate = useNavigate();
  const { data, isFetching, isError, refetch } = useQuery<StaffSummary, Error>({
    queryKey: ["staff-summary"],
    queryFn: hrApi.staffSummary,
  });
  const cards = [
    { label: "Total staff", value: data?.total_staff ?? 0, icon: Users },
    { label: "Active staff", value: data?.active_staff ?? 0, icon: UserCheck },
    { label: "Pending leave", value: data?.pending_leave ?? 0, icon: CalendarDays },
    { label: "On leave today", value: data?.on_leave ?? 0, icon: BriefcaseBusiness },
    { label: "Upcoming birthdays", value: data?.upcoming_birthdays.length ?? 0, icon: Cake },
  ];
  return (
    <main className="container mx-auto space-y-6 py-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Staff Summary</h1>
          <p className="mt-1 text-sm text-muted-foreground">Staff overview, department distribution, and upcoming birthdays.</p>
        </div>
        <Button variant="outline" onClick={() => void refetch()} disabled={isFetching}>
          <RefreshCw className={`mr-2 size-4 ${isFetching ? "animate-spin" : ""}`} /> Refresh
        </Button>
      </header>
      {isError ? (
        <div role="alert" className="rounded-lg border border-destructive/40 p-5 text-sm text-destructive">
          Staff summary could not be loaded. <Button variant="link" onClick={() => void refetch()}>Try again</Button>
        </div>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {cards.map(({ label, value, icon: Icon }) => (
              <Card key={label}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
                  <Icon className="size-4 text-muted-foreground" />
                </CardHeader>
                <CardContent className="text-3xl font-semibold">{value.toLocaleString()}</CardContent>
              </Card>
            ))}
          </section>
          <section className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
            <Card>
              <CardHeader><CardTitle>Staff by department</CardTitle></CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data?.department_breakdown ?? []} margin={{ left: 0, right: 12 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="department" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#2563eb" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Upcoming birthdays</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {data?.upcoming_birthdays.length ? data.upcoming_birthdays.map((birthday) => (
                  <button key={birthday.id} type="button" onClick={() => navigate(`/staff/${birthday.id}/performance`)} className="flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left hover:bg-muted/50">
                    <span><span className="block font-medium">{birthday.employee_name}</span><span className="text-sm text-muted-foreground">{birthday.department || "No department"}</span></span>
                    <span className="text-right text-sm text-muted-foreground">{birthday.days_until === 0 ? "Today" : `In ${birthday.days_until} days`}<br />{new Date(`${birthday.next_birthday}T00:00:00`).toLocaleDateString()}</span>
                  </button>
                )) : <p className="text-sm text-muted-foreground">No birthdays in the next 30 days.</p>}
              </CardContent>
            </Card>
          </section>
        </>
      )}
    </main>
  );
}
