# **App Name**: TaskWise

## Core Features:

- Google Login: Allow users to log in using their Google account via Firebase Authentication.
- Task Creation: Enable users to add new tasks with a name, deadline, status, and priority, and save these tasks to Firestore.
- Task Listing: Display all tasks belonging to the logged-in user, fetched from Firestore, on the dashboard.
- Task Update: Allow users to update the deadline, status, and priority of existing tasks, persisting changes to Firestore.
- Task Deletion: Enable users to delete tasks, removing them from Firestore.
- User-Specific Data Filtering: Filter tasks based on the logged-in user's ID to ensure each user only sees their own tasks.
- AI-Powered Smart Deadlines: Suggest deadlines based on task name and historical data. The LLM will use reasoning as a tool to propose smart deadlines and improve planning and productivity.

## Style Guidelines:

- Primary color: Calm blue (#64B5F6) to evoke a sense of focus and productivity.
- Background color: Light grey (#F0F4F7) for a clean and distraction-free environment.
- Accent color: Soft green (#A5D6A7) to highlight important actions and deadlines.
- Body and headline font: 'PT Sans', a humanist sans-serif for a blend of modern clarity and subtle warmth, ensuring readability and a pleasant user experience.
- Use minimalist icons to represent task status and priority.
- Clean and intuitive layout with clear visual hierarchy for easy navigation and task management.
- Subtle transitions and animations to provide visual feedback and enhance user engagement.