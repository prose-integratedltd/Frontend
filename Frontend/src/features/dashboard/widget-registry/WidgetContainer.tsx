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
      <Card className="rounded-lg border-border/80 bg-background shadow-sm flex flex-coloverflow-hidden">
        <CardHeader className="p-2.5 px-3.5 border-border/60 flex flex-row items-center justify-between">
          <CardTitle className="text-xs font-bold tracking-tight text-foreground/90 uppercase">
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-2 flex-1 overflow-auto ">
          {children}
        </CardContent>
      </Card>
    );
  },
);

WidgetContainer.displayName = "WidgetContainer";
