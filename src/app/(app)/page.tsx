import Link from 'next/link';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TaskList } from '@/components/tasks/task-list';

export default function DashboardPage() {
  return (
    <div className="container py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-headline font-bold tracking-tight">My Tasks</h1>
          <p className="text-muted-foreground">Here's what you need to work on.</p>
        </div>
        <Button asChild>
          <Link href="/tasks/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add New Task
          </Link>
        </Button>
      </div>
      
      {/* Sekarang TaskList sudah aman dipanggil */}
      <TaskList />
    </div>
  );
}