import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TaskForm } from '@/components/tasks/task-form';

export default function NewTaskPage() {
  return (
    <div className="container py-8">
       <div className="flex items-center mb-8">
        <Button variant="outline" size="icon" asChild className="mr-4">
          <Link href="/">
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-headline font-bold tracking-tight">Create a New Task</h1>
          <p className="text-muted-foreground">Fill out the details below to add a new task to your list.</p>
        </div>
      </div>
      <TaskForm />
    </div>
  );
}
