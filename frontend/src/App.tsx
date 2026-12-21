import { BrowserRouter, Routes, Route, Link, Navigate } from "react-router-dom";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { getTasks, createTask, toggleTask, deleteTask } from "./api/tasksApi";
import type { TaskItem } from "./types/task";
import { useAuthStore } from "./store/useAuthStore";
import LoginPage from "./pages/LoginPage";
import TaskDetailPage from "./pages/TaskDetailPage";

const queryClient = new QueryClient();

const taskSchema = z.object({
  title: z.string().min(2, "Task must be at least 2 characters"),
});
type TaskFormValues = z.infer<typeof taskSchema>;

function Navbar() {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const logout = useAuthStore((s) => s.logout);
  const qc = useQueryClient();

  const handleLogout = () => {
    qc.clear(); // 🧹 Wipe cached tasks on logout!
    logout();
  };

  return (
    <nav className="bg-slate-900 text-white px-6 py-3 flex justify-between items-center">
      <Link to="/" className="font-bold text-lg">
        🚀 .NET + React Tracker
      </Link>
      {user && token && (
        <div className="flex items-center gap-4 text-sm">
          <span>👤 {user}</span>
          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 px-3 py-1 rounded-md cursor-pointer"
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
function TaskDashboard() {
  const qc = useQueryClient();

  const { data: tasks = [], isPending, error } = useQuery<TaskItem[]>({
    queryKey: ["tasks"],
    queryFn: getTasks,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
  });

  const addMutation = useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      reset();
    },
  });

  const toggleMutation = useMutation({
    mutationFn: toggleTask,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTask,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });

  return (
    <div className="flex items-center justify-center p-6 mt-6">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-lg p-6 border border-slate-200">
        <h1 className="text-2xl font-bold text-slate-800">My Tasks</h1>
        <p className="text-sm text-slate-500 mt-1">
          Saved in .NET SQLite ({tasks.length} tasks)
        </p>

        <form
          onSubmit={handleSubmit((data) => addMutation.mutate(data.title))}
          className="mt-5"
        >
          <div className="flex gap-2">
            <input
              {...register("title")}
              placeholder="Enter a new task..."
              className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={addMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg text-sm cursor-pointer disabled:opacity-50"
            >
              {addMutation.isPending ? "Adding..." : "Add"}
            </button>
          </div>
          {errors.title && (
            <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>
          )}
        </form>

        {isPending && <p className="text-slate-500 mt-4">⏳ Loading...</p>}
        {error && <p className="text-red-600 mt-4 text-sm">❌ {error.message}</p>}

        <ul className="mt-5 space-y-2">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="flex items-center justify-between bg-slate-50 px-3 py-2.5 rounded-lg border border-slate-200"
            >
              <button
                onClick={() => toggleMutation.mutate(task.id)}
                className="flex items-center gap-2 text-left cursor-pointer flex-1"
              >
                <span>{task.isDone ? "✅" : "⬜"}</span>
                <span
                  className={
                    task.isDone
                      ? "line-through text-slate-400 text-sm"
                      : "text-slate-700 text-sm font-medium"
                  }
                >
                  {task.title}
                </span>
              </button>

              <Link
                to={`/tasks/${task.id}`}
                className="text-blue-600 hover:underline text-xs font-semibold ml-2"
              >
                View
              </Link>

              <button
                onClick={() => deleteMutation.mutate(task.id)}
                className="text-red-500 hover:text-red-700 text-xs font-semibold ml-3 cursor-pointer"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function App() {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const isAuth = Boolean(user && token);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <div className="min-h-screen bg-slate-100">
          <Navbar />
          <Routes>
            <Route
              path="/login"
              element={isAuth ? <Navigate to="/" replace /> : <LoginPage />}
            />
            <Route
              path="/"
              element={isAuth ? <TaskDashboard /> : <Navigate to="/login" replace />}
            />
            <Route
              path="/tasks/:id"
              element={isAuth ? <TaskDetailPage /> : <Navigate to="/login" replace />}
            />
          </Routes>
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
export default App;