"use client";

import { Button } from "@/shared/components";

interface QuickAction {
  label: string;
  action: () => void;
}

interface QuickActionsProps {
  actions: QuickAction[];
  disabled?: boolean;
}

export function QuickActions({ actions, disabled }: QuickActionsProps) {
  return (
    <div className="flex gap-2 flex-wrap">
      {actions.map((action) => (
        <Button
          key={action.label}
          variant="outline"
          size="sm"
          onClick={action.action}
          disabled={disabled}
          className="text-xs"
        >
          {action.label}
        </Button>
      ))}
    </div>
  );
}

