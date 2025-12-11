'use client';

import Link from 'next/link';
import { format } from 'date-fns';
import { Calendar, Pencil } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { TaskStatusBadge } from './task-status-badge';
import { TaskPriorityIcon } from './task-priority-icon';
import { DeleteTaskDialog } from './delete-task-dialog';
import type { Task } from '@/types/task';

interface TaskItemProps {
  task: Task;
}

export function TaskItem({ task }: TaskItemProps) {
  // Mencegah error jika deadline null/undefined
  if (!task) return null;

  // Konversi deadline dari Firestore Timestamp ke Date object
  // (Menggunakan pengecekan aman)
  const deadlineDate = task.deadline && typeof task.deadline.toDate === 'function' 
    ? task.deadline.toDate() 
    : new Date(task.deadline || Date.now());

  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg font-semibold leading-none truncate">
            {task.taskName}
          </CardTitle>
          <TaskPriorityIcon priority={task.priority} />
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 pb-3 space-y-4">
        <div className="flex items-center justify-between">
          <TaskStatusBadge status={task.status} />
          
          <div className="flex items-center text-xs text-muted-foreground">
            <Calendar className="mr-1 h-3 w-3" />
            <span>{format(deadlineDate, 'MMM d, yyyy')}</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="pt-0 flex items-center justify-end gap-2">
        {/* Tombol Edit */}
        <Button variant="ghost" size="icon" asChild className="h-8 w-8">
          <Link href={`/tasks/${task.id}/edit`}>
            <Pencil className="h-4 w-4" />
            <span className="sr-only">Edit</span>
          </Link>
        </Button>

        {/* Tombol Delete */}
        <DeleteTaskDialog task={task} />
      </CardFooter>
    </Card>
  );
}