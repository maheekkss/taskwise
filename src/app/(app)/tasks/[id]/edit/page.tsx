import Link from 'next/link';
import { doc, getDoc } from 'firebase/firestore';
import { notFound } from 'next/navigation';
import { ChevronLeft, AlertTriangle } from 'lucide-react';
import { db } from '@/lib/firebase';
import type { Task } from '@/types/task';
import { Button } from '@/components/ui/button';
import { TaskForm } from '@/components/tasks/task-form';

async function getTask(id: string): Promise<Task | null> {
  const taskDoc = await getDoc(doc(db, 'tasks', id));
  if (!taskDoc.exists()) {
    return null;
  }
  return { id: taskDoc.id, ...taskDoc.data() } as Task;
}

export default async function EditTaskPage({ params }: { params: { id: string } }) {
  const task = await getTask(params.id);

  if (!task) {
    notFound();
  }
  
  // Convert Firestore Timestamp to JS Date for the form
  const taskWithDate = {
    ...task,
    deadline: task.deadline.toDate(),
  };

  return (
    <div className="container py-8">
       <div className="flex items-center mb-8">
        <Button variant="outline" size="icon" asChild className="mr-4">
          <Link href="/">
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-headline font-bold tracking-tight">Edit Task</h1>
          <p className="text-muted-foreground">Update the details of your task.</p>
        </div>
      </div>
      <TaskForm task={taskWithDate} />
    </div>
  );
}
