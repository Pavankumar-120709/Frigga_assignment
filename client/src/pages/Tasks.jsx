import { useState, useEffect, useCallback } from 'react';
import { Plus, CheckSquare, Eye, Pencil, Trash2 } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import TaskFilters from '../components/tasks/TaskFilters';
import TaskModal from '../components/tasks/TaskModal';
import TaskDetailModal from '../components/tasks/TaskDetailModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import { PageLoader } from '../components/common/Spinner';
import { StatusBadge, PriorityBadge } from '../components/common/Badge';
import { useToast } from '../context/ToastContext';
import taskService from '../services/taskService';
import projectService from '../services/projectService';
import userService from '../services/userService';
import { getErrorMessage } from '../services/api';
import { formatDate, isOverdue } from '../utils/formatters';

const DEFAULT_FILTERS = {
  search: '',
  status: 'All',
  priority: 'All',
  project: 'All',
  sortBy: 'createdAt',
  order: 'desc',
};

const Tasks = () => {
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [viewingTask, setViewingTask] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchMeta = useCallback(async () => {
    try {
      const [projRes, usersRes] = await Promise.all([
        projectService.getAll({ limit: 100 }),
        userService.getUsers(),
      ]);
      setProjects(projRes.data.projects);
      setUsers(usersRes.data.users);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }, [toast]);

  const fetchTasks = useCallback(async () => {
    try {
      const res = await taskService.getAll({
        search: filters.search || undefined,
        status: filters.status !== 'All' ? filters.status : undefined,
        priority: filters.priority !== 'All' ? filters.priority : undefined,
        project: filters.project !== 'All' ? filters.project : undefined,
        sortBy: filters.sortBy,
        order: filters.order,
      });
      setTasks(res.data.tasks);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters, toast]);

  useEffect(() => {
    fetchMeta();
  }, [fetchMeta]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTasks();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchTasks]);

  const handleOpenCreate = () => {
    if (projects.length === 0) {
      toast.info('Please create a project first before adding tasks.');
      return;
    }
    setEditingTask(null);
    setModalOpen(true);
  };

  const handleSubmit = async (formData) => {
    setSaving(true);
    try {
      if (editingTask) {
        await taskService.update(editingTask._id, formData);
        toast.success('Task updated successfully');
      } else {
        await taskService.create(formData);
        toast.success('Task created successfully');
      }
      setModalOpen(false);
      fetchTasks();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await taskService.remove(deleteTarget._id);
      toast.success('Task deleted');
      setDeleteTarget(null);
      fetchTasks();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppLayout
      title="Tasks"
      subtitle="Search, filter, prioritize, and track all work items"
      action={
        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors shadow-xs"
        >
          <Plus className="h-4 w-4" />
          <span>New Task</span>
        </button>
      }
    >
      <div className="space-y-6">
        <TaskFilters
          filters={filters}
          onChange={setFilters}
          onClear={() => setFilters(DEFAULT_FILTERS)}
          projects={projects}
        />

        {loading ? (
          <PageLoader label="Loading tasks..." />
        ) : tasks.length === 0 ? (
          <EmptyState
            icon={CheckSquare}
            title="No tasks found"
            description="No tasks match your current filters, or you haven't created any tasks yet."
            action={
              projects.length > 0 && (
                <button
                  onClick={handleOpenCreate}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
                >
                  <Plus className="h-4 w-4" />
                  Create Task
                </button>
              )
            }
          />
        ) : (
          <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3.5">Task</th>
                    <th className="px-5 py-3.5">Project</th>
                    <th className="px-5 py-3.5">Priority</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Assignee</th>
                    <th className="px-5 py-3.5">Due Date</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {tasks.map((task) => {
                    const overdue = isOverdue(task.dueDate, task.status);
                    return (
                      <tr
                        key={task._id}
                        className="hover:bg-slate-50/70 transition-colors"
                      >
                        <td className="px-5 py-3.5">
                          <button
                            onClick={() => setViewingTask(task)}
                            className="font-medium text-slate-900 hover:text-indigo-600 text-left line-clamp-1"
                          >
                            {task.title}
                          </button>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          {task.project?.name || '—'}
                        </td>
                        <td className="px-5 py-3.5">
                          <PriorityBadge priority={task.priority} />
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusBadge status={task.status} />
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          {task.assignedTo?.name || 'Unassigned'}
                        </td>
                        <td
                          className={`px-5 py-3.5 whitespace-nowrap ${
                            overdue
                              ? 'text-rose-600 font-medium'
                              : 'text-slate-600'
                          }`}
                        >
                          {formatDate(task.dueDate)}
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => setViewingTask(task)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                              title="View details"
                              aria-label={`View ${task.title}`}
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => {
                                setEditingTask(task);
                                setModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                              title="Edit task"
                              aria-label={`Edit ${task.title}`}
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => setDeleteTarget(task)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                              title="Delete task"
                              aria-label={`Delete ${task.title}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        task={editingTask}
        projects={projects}
        users={users}
        loading={saving}
      />

      <TaskDetailModal
        task={viewingTask}
        isOpen={Boolean(viewingTask)}
        onClose={() => setViewingTask(null)}
        onEdit={(task) => {
          setEditingTask(task);
          setModalOpen(true);
        }}
        onDelete={(task) => setDeleteTarget(task)}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Task"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        loading={deleting}
      />
    </AppLayout>
  );
};

export default Tasks;
