
import Link from 'next/link';
import { format } from 'date-fns';
import { Edit, Trash2, Calendar } from 'lucide-react';
import type { Task } from '@/types/task';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TaskStatusBadge } from './task-status-badge';
import { TaskPriorityIcon } from './task-priority-icon';
import { DeleteTaskDialog } from './delete-task-dialog';

interface TaskItemProps {
  task: Task;
}

export function TaskItem({ task }: TaskItemProps) {
  // Convert Firestore Timestamp to JavaScript Date object
  const deadlineDate = task.deadline.toDate();

  return (
    <Card className="flex flex-col transition-shadow duration-300 hover:shadow-lg">
      <CardHeader>
        <div className="flex justify-between items-start gap-2">
            <CardTitle className="text-lg font-semibold font-headline">{task.taskName}</CardTitle>
            <TaskPriorityIcon priority={task.priority} />
        </div>
        <CardDescription className="flex items-center gap-2 text-sm text-muted-foreground pt-1">
          <Calendar className="h-4 w-4" />
          <span>Due by {format(deadlineDate, 'MMMM d, yyyy')}</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <TaskStatusBadge status={task.status} />
      </CardContent>
      <CardFooter className="flex justify-end gap-2">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/tasks/${task.id}/edit`}>
            <Edit className="h-4 w-4" />
            <span className="sr-only">Edit Task</span>
          </Link>
        </Button>
        <DeleteTaskDialog taskId={task.id}>
            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                <Trash2 className="h-4 w-4" />
                <span className="sr-only">Delete Task</span>
            </Button>
        </DeleteTaskDialog>
      </CardFooter>
    </Card>
  );
}
