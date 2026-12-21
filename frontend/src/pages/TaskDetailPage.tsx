import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getTaskById } from "../api/tasksApi";
import type { TaskItem } from "../types/task";

export default function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { data: task, isPending, error } = useQuery<TaskItem>({
    queryKey: ["tasks", id],
    queryFn: () => getTaskById(id!),
    enabled: !!id,
  });

  if (isPending) return <p className="p-6 text-slate-500">⏳ Loading task...</p>;
  if (error || !task) return <p className="p-6 text-red-600">❌ Task not found.</p>;

  return (
    <div className="max-w-md mx-auto mt-10 bg-white p-6 rounded-2xl shadow-lg border border-slate-200">
      <Link to="/" className="text-sm text-blue-600 hover:underline">
        ⬅️ Back to Dashboard
      </Link>

      <h1 className="text-2xl font-bold text-slate-800 mt-4">{task.title}</h1>
      <p className="text-sm text-slate-500 mt-2">Task ID: #{task.id}</p>
      <p className="mt-3 text-sm font-medium">
        Status: {task.isDone ? "✅ Completed" : "⏳ In Progress"}
      </p>
    </div>
  );
}