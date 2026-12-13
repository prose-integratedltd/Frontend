import React, { memo } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface WidgetContainerProps {
  title: string;
  hasPermission: boolean;
  children: React.ReactNode;
}

export const WidgetContainer = memo(
  ({ title, hasPermission, children }: WidgetContainerProps) => {
    if (!hasPermission) {
      return null;
    }

    return (
      <Card className="flex h-full flex-col rounded-lg border-border bg-background shadow-none">
        <CardHeader className="border-b border-border/60 px-4 py-3">
          <CardTitle className="text-sm font-semibold text-foreground">
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="min-w-0 flex-1 p-4">{children}</CardContent>
      </Card>
    );
  },
);

WidgetContainer.displayName = "WidgetContainer";
