'use client'

import Link from 'next/link';
import { doc, getDoc, Timestamp } from 'firebase/firestore';
import { notFound, useRouter } from 'next/navigation';
import { ChevronLeft, AlertTriangle } from 'lucide-react';
import { useUser, useFirestore } from '@/firebase';
import type { Task } from '@/types/task';
import { Button } from '@/components/ui/button';
import { TaskForm } from '@/components/tasks/task-form';
import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

type TaskWithDate = Omit<Task, 'deadline'> & { deadline: Date };

export default function EditTaskPage({ params }: { params: { id: string } }) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const [task, setTask] = useState<TaskWithDate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isUserLoading || !firestore) return;
    if (!user) {
      router.push('/login');
      return;
    }

    const fetchTask = async () => {
      setLoading(true);
      try {
        const taskDocRef = doc(firestore, 'users', user.uid, 'tasks', params.id);
        const taskDoc = await getDoc(taskDocRef);

        if (!taskDoc.exists()) {
          notFound();
          return;
        }
        
        const taskData = { id: taskDoc.id, ...taskDoc.data() } as Task;
        
        // Convert Firestore Timestamp to JS Date object
        const deadlineDate = (taskData.deadline as unknown as Timestamp).toDate();

        setTask({
          ...taskData,
          deadline: deadlineDate,
        });
      } catch (e) {
        console.error(e);
        setError("Failed to load task.");
      } finally {
        setLoading(false);
      }
    };
    
    fetchTask();

  }, [user, isUserLoading, params.id, router, firestore]);

  if (loading || isUserLoading) {
     return (
       <div className="container py-8">
        <div className="flex items-center mb-8">
          <Skeleton className="h-10 w-10 mr-4" />
          <div className='space-y-2'>
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-72" />
          </div>
        </div>
         <div className="max-w-3xl mx-auto space-y-6">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <div className="grid grid-cols-2 gap-6">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
         </div>
       </div>
     );
  }

  if (error) {
    return (
       <div className="container py-8 text-center">
        <AlertTriangle className="mx-auto h-12 w-12 text-destructive" />
        <h3 className="mt-4 text-lg font-semibold text-destructive">Error</h3>
        <p>{error}</p>
      </div>
    )
  }

  if (!task) {
    // This can happen briefly before notFound() redirects
    return null;
  }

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
      <TaskForm task={task} />
    </div>
  );
}
