import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  Loader,
  AlertTriangle,
  ListTodo,
  ArrowRight,
  Plus,
} from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import StatCard from '../components/dashboard/StatCard';
import { DashboardCharts } from '../components/dashboard/DashboardCharts';
import { PageLoader } from '../components/common/Spinner';
import { StatusBadge, PriorityBadge } from '../components/common/Badge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import dashboardService from '../services/dashboardService';
import { getErrorMessage } from '../services/api';
import { formatDate, isOverdue } from '../utils/formatters';

const Dashboard = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      const res = await dashboardService.getStats();
      setStats(res.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const summary = stats?.summary || {};

  return (
    <AppLayout
      title="Dashboard"
      subtitle="Overview of your projects, tasks, and sprint velocity"
      action={
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors shadow-xs"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">New Project</span>
        </Link>
      }
    >
      {loading ? (
        <PageLoader label="Loading workspace analytics..." />
      ) : (
        <div className="space-y-6">
          {/* Welcome Banner */}
          <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 p-6 text-white shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold">
                  Welcome back, {user?.name?.split(' ')[0]}
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  You have{' '}
                  <span className="font-semibold text-white">
                    {summary.inProgressTasks || 0}
                  </span>{' '}
                  tasks in progress and{' '}
                  <span className="font-semibold text-white">
                    {summary.overdueTasks || 0}
                  </span>{' '}
                  overdue items needing attention.
                </p>
              </div>
              <div className="flex items-center gap-3 bg-white/10 backdrop-blur-xs rounded-xl px-4 py-3 border border-white/10">
                <div>
                  <p className="text-xs text-slate-300">Completion Rate</p>
                  <p className="text-2xl font-bold text-white">
                    {summary.completionPercentage || 0}%
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Summary Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <StatCard
              title="Total Projects"
              value={summary.totalProjects ?? 0}
              icon={FolderKanban}
              accent="indigo"
            />
            <StatCard
              title="Total Tasks"
              value={summary.totalTasks ?? 0}
              icon={ListTodo}
              accent="slate"
            />
            <StatCard
              title="Completed"
              value={summary.completedTasks ?? 0}
              subtitle={`${summary.completionPercentage ?? 0}% done`}
              icon={CheckCircle2}
              accent="emerald"
            />
            <StatCard
              title="In Progress"
              value={summary.inProgressTasks ?? 0}
              icon={Loader}
              accent="blue"
            />
            <StatCard
              title="Pending"
              value={summary.pendingTasks ?? 0}
              subtitle="To Do & Review"
              icon={Clock}
              accent="amber"
            />
            <StatCard
              title="Overdue"
              value={summary.overdueTasks ?? 0}
              icon={AlertTriangle}
              accent="rose"
            />
          </div>

          {/* Charts */}
          <DashboardCharts
            statusDistribution={stats?.statusDistribution}
            priorityDistribution={stats?.priorityDistribution}
          />

          {/* Recent Projects & Recent Tasks */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Projects */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Recent Projects
                  </h3>
                  <p className="text-xs text-slate-500">
                    Latest active initiatives and completion
                  </p>
                </div>
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                >
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {stats?.recentProjects?.length ? (
                <div className="space-y-3">
                  {stats.recentProjects.map((project) => (
                    <Link
                      key={project._id}
                      to={`/projects/${project._id}`}
                      className="block rounded-xl border border-slate-100 p-3.5 hover:border-indigo-200 hover:bg-slate-50/60 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-sm text-slate-900 truncate">
                          {project.name}
                        </span>
                        <StatusBadge status={project.status} />
                      </div>
                      <div className="mt-2.5 flex items-center gap-3">
                        <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-indigo-600"
                            style={{ width: `${project.progress ?? 0}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-slate-600 w-9 text-right">
                          {project.progress ?? 0}%
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-400 py-8 text-center">
                  No projects yet. Create your first project to get started.
                </p>
              )}
            </div>

            {/* Recent Tasks */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Recent Tasks
                  </h3>
                  <p className="text-xs text-slate-500">
                    Most recently created work items
                  </p>
                </div>
                <Link
                  to="/tasks"
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                >
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {stats?.recentTasks?.length ? (
                <div className="divide-y divide-slate-100">
                  {stats.recentTasks.map((task) => {
                    const overdue = isOverdue(task.dueDate, task.status);
                    return (
                      <div
                        key={task._id}
                        className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">
                            {task.title}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {task.project?.name || 'No project'} •{' '}
                            <span className={overdue ? 'text-rose-600 font-medium' : ''}>
                              Due {formatDate(task.dueDate)}
                            </span>
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <PriorityBadge priority={task.priority} />
                          <StatusBadge status={task.status} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-slate-400 py-8 text-center">
                  No tasks yet. Add tasks inside a project or from the Tasks page.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
};

export default Dashboard;
