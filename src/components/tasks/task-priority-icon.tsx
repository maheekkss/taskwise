import type { TaskPriority } from '@/types/task';
import { ChevronUp, Equal, ChevronDown } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface TaskPriorityIconProps {
  priority: TaskPriority;
}

const priorityConfig = {
  high: {
    label: 'High Priority',
    icon: <ChevronUp className="h-5 w-5" />,
    className: 'text-red-500',
  },
  medium: {
    label: 'Medium Priority',
    icon: <Equal className="h-5 w-5" />,
    className: 'text-yellow-500',
  },
  low: {
    label: 'Low Priority',
    icon: <ChevronDown className="h-5 w-5" />,
    className: 'text-green-500',
  },
};

export function TaskPriorityIcon({ priority }: TaskPriorityIconProps) {
  const config = priorityConfig[priority];

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={cn('p-1 rounded-full', config.className)}>
            {config.icon}
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>{config.label}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
