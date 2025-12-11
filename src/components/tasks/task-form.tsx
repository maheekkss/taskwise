'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { CalendarIcon, Lightbulb, Loader2 } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { useUser, useFirestore } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { addTask, updateTask } from '@/lib/actions';
import { suggestDeadline } from '@/ai/flows/ai-suggest-deadline';
import { useState, useTransition, useEffect } from 'react';
import type { Task } from '@/types/task';
import { collection, getDocs, query, where, limit, orderBy, Timestamp } from 'firebase/firestore';

// The form schema now expects a JS Date object for the deadline
const formSchema = z.object({
  taskName: z.string().min(2, { message: 'Task name must be at least 2 characters.' }).max(100),
  deadline: z.date({ required_error: 'A deadline is required.' }),
  status: z.enum(['todo', 'in-progress', 'done']),
  priority: z.enum(['low', 'medium', 'high']),
});

type FormValues = z.infer<typeof formSchema>;

// The component prop still accepts a Task with a Timestamp
interface TaskFormProps {
  task?: Omit<Task, 'deadline'> & { deadline: Timestamp };
}

export function TaskForm({ task }: TaskFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();
  const [isPending, startTransition] = useTransition();
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiReasoning, setAiReasoning] = useState('');

  // 1. Initialize form with stable default values
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      taskName: '',
      deadline: new Date(),
      status: 'todo',
      priority: 'medium',
    },
  });
  
  // 2. Use useEffect to reset the form when the task prop changes (for editing)
  useEffect(() => {
    if (task) {
      form.reset({
        taskName: task.taskName,
        // Ensure the timestamp is converted to a Date for the form
        deadline: task.deadline.toDate(),
        status: task.status,
        priority: task.priority,
      });
    }
  }, [task, form]);


  const onSubmit = (values: FormValues) => {
    if (!user) {
      toast({ variant: 'destructive', title: 'Authentication Error', description: 'You must be logged in.' });
      return;
    }

    startTransition(async () => {
      const data = { ...values, userId: user.uid };
      const result = task ? await updateTask(firestore, task.id, data) : await addTask(firestore, data);

      if (result?.error) {
        toast({ variant: 'destructive', title: 'Error', description: result.error });
      } else {
        toast({
          title: `Task ${task ? 'Updated' : 'Created'}`,
          description: `Your task has been successfully ${task ? 'updated' : 'created'}.`,
        });
        router.push('/');
        router.refresh();
      }
    });
  };

  const handleAiSuggestDeadline = async () => {
    if (!user || !firestore) return;
    const taskName = form.getValues('taskName');
    if (!taskName) {
      form.setError('taskName', { message: 'Please enter a task name first.' });
      return;
    }
    
    setIsAiLoading(true);
    setAiReasoning('');

    try {
      const q = query(
        collection(firestore, 'users', user.uid, 'tasks'),
        where('status', '==', 'done'),
        orderBy('deadline', 'desc'),
        limit(5)
      );
      const querySnapshot = await getDocs(q);
      const historicalTasks = querySnapshot.docs.map(doc => {
        const data = doc.data();
        const deadline = data.deadline as Timestamp;
        const dateStr = format(deadline.toDate(), 'yyyy-MM-dd');
        return `${data.taskName}: ${dateStr}`;
      });
      const historicalData = historicalTasks.join('\n') || 'No historical data available.';

      const result = await suggestDeadline({ taskName, historicalData });
      
      if (result.suggestedDeadline) {
        const suggestedDate = parseISO(result.suggestedDeadline);
        form.setValue('deadline', suggestedDate, { shouldValidate: true });
        setAiReasoning(result.reasoning);
        toast({
          title: "AI Suggestion Applied",
          description: "A new deadline has been set based on AI analysis.",
        })
      }
    } catch (error) {
      console.error("AI suggestion failed:", error);
      toast({
        variant: 'destructive',
        title: 'AI Suggestion Failed',
        description: 'Could not get a suggestion at this time.',
      });
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle>{task ? 'Edit Task' : 'Create Task'}</CardTitle>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="taskName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Task Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Finalize project report" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="deadline"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Deadline</FormLabel>
                  <div className="flex items-center gap-2">
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              'w-full pl-3 text-left font-normal',
                              !field.value && 'text-muted-foreground'
                            )}
                          >
                            {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date < new Date(new Date().setHours(0,0,0,0))}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <Button type="button" variant="outline" onClick={handleAiSuggestDeadline} disabled={isAiLoading || !firestore}>
                      {isAiLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Lightbulb className="h-4 w-4 text-yellow-400" />
                      )}
                      <span className="sr-only">Suggest Deadline</span>
                    </Button>
                  </div>
                  {aiReasoning && (
                    <FormDescription className="mt-2 text-primary p-2 bg-primary/10 rounded-md">
                      <span className='font-bold'>AI Reasoning:</span> {aiReasoning}
                    </FormDescription>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="todo">To Do</SelectItem>
                        <SelectItem value="in-progress">In Progress</SelectItem>
                        <SelectItem value="done">Done</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Priority</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a priority" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isPending} className="ml-auto">
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                task ? 'Save Changes' : 'Create Task'
              )}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
