'use server';

import { revalidatePath } from 'next/cache';
import { collection, addDoc, updateDoc, deleteDoc, doc, Timestamp, serverTimestamp } from 'firebase/firestore';
import { z } from 'zod';
import { db } from '@/lib/firebase';
import type { TaskPriority, TaskStatus } from '@/types/task';

const taskSchema = z.object({
  taskName: z.string().min(1, 'Task name is required.'),
  deadline: z.date({ coerce: true }),
  status: z.enum(['todo', 'in-progress', 'done']),
  priority: z.enum(['low', 'medium', 'high']),
  userId: z.string(),
});

export async function addTask(formData: {
  taskName: string;
  deadline: Date;
  status: TaskStatus;
  priority: TaskPriority;
  userId: string;
}) {
  const validatedFields = taskSchema.safeParse(formData);

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }
  
  try {
    const { taskName, deadline, status, priority, userId } = validatedFields.data;
    await addDoc(collection(db, 'tasks'), {
      taskName,
      deadline: Timestamp.fromDate(deadline),
      status,
      priority,
      userId,
      createdAt: serverTimestamp(),
    });
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    return { error: 'Failed to create task.' };
  }
}

export async function updateTask(id: string, formData: {
  taskName: string;
  deadline: Date;
  status: TaskStatus;
  priority: TaskPriority;
  userId: string;
}) {
  const validatedFields = taskSchema.safeParse(formData);

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const { taskName, deadline, status, priority } = validatedFields.data;
    const taskRef = doc(db, 'tasks', id);
    await updateDoc(taskRef, {
      taskName,
      deadline: Timestamp.fromDate(deadline),
      status,
      priority,
    });
    revalidatePath('/');
    revalidatePath(`/tasks/${id}/edit`);
    return { success: true };
  } catch (error) {
    return { error: 'Failed to update task.' };
  }
}

export async function deleteTask(id: string) {
  try {
    await deleteDoc(doc(db, 'tasks', id));
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    return { error: 'Failed to delete task.' };
  }
}
