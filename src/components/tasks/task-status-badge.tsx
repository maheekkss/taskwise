import { Badge } from "@/components/ui/badge";
import type { TaskStatus } from "@/types/task";
import { Circle, CircleDot, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface TaskStatusBadgeProps {
  status: TaskStatus;
}

const statusConfig = {
  todo: {
    label: "To Do",
    icon: <Circle className="mr-1 h-3 w-3" />,
    className: "bg-gray-200 text-gray-800 hover:bg-gray-200/80 dark:bg-gray-700 dark:text-gray-200",
  },
  'in-progress': {
    label: "In Progress",
    icon: <CircleDot className="mr-1 h-3 w-3" />,
    className: "bg-blue-200 text-blue-800 hover:bg-blue-200/80 dark:bg-blue-800 dark:text-blue-100",
  },
  done: {
    label: "Done",
    icon: <CheckCircle className="mr-1 h-3 w-3" />,
    className: "bg-green-200 text-green-800 hover:bg-green-200/80 dark:bg-green-800 dark:text-green-100",
  },
};

export function TaskStatusBadge({ status }: TaskStatusBadgeProps) {
  const config = statusConfig[status];
  return (
    <Badge variant="secondary" className={cn("capitalize pointer-events-none", config.className)}>
      {config.icon}
      {config.label}
    </Badge>
  );
}
