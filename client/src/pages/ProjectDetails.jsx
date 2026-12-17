import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Plus,
  Pencil,
  Trash2,
  CheckSquare,
} from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import ProjectModal from '../components/projects/ProjectModal';
import TaskModal from '../components/tasks/TaskModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import { PageLoader } from '../components/common/Spinner';
import { StatusBadge, PriorityBadge } from '../components/common/Badge';
import { useToast } from '../context/ToastContext';
import projectService from '../services/projectService';
import taskService from '../services/taskService';
import userService from '../services/userService';
import { getErrorMessage } from '../services/api';
import { formatDate, isOverdue } from '../utils/formatters';

const ProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deleteProjectOpen, setDeleteProjectOpen] = useState(false);
  const [deleteTaskTarget, setDeleteTaskTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchDetails = useCallback(async () => {
    try {
      const [projRes, usersRes] = await Promise.all([
        projectService.getById(id),
        userService.getUsers(),
      ]);
      setProject(projRes.data.project);
      setTasks(projRes.data.tasks);
      setUsers(usersRes.data.users);
    } catch (err) {
      toast.error(getErrorMessage(err));
      navigate('/projects');
    } finally {
      setLoading(false);
    }
  }, [id, navigate, toast]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const handleUpdateProject = async (formData) => {
    setSaving(true);
    try {
      await projectService.update(project._id, formData);
      toast.success('Project updated');
      setProjectModalOpen(false);
      fetchDetails();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async () => {
    setDeleting(true);
    try {
      await projectService.remove(project._id);
      toast.success('Project deleted');
      navigate('/projects');
    } catch (err) {
      toast.error(getErrorMessage(err));
      setDeleting(false);
    }
  };

  const handleSaveTask = async (formData) => {
    setSaving(true);
    try {
      if (editingTask) {
        await taskService.update(editingTask._id, formData);
        toast.success('Task updated');
      } else {
        await taskService.create(formData);
        toast.success('Task created');
      }
      setTaskModalOpen(false);
      fetchDetails();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTask = async () => {
    if (!deleteTaskTarget) return;
    setDeleting(true);
    try {
      await taskService.remove(deleteTaskTarget._id);
      toast.success('Task deleted');
      setDeleteTaskTarget(null);
      fetchDetails();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppLayout
      title={project?.name || 'Project Details'}
      subtitle="Project overview, milestones, and associated tasks"
      action={
        project && (
          <button
            onClick={() => {
              setEditingTask(null);
              setTaskModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Task</span>
          </button>
        )
      }
    >
      {loading ? (
        <PageLoader label="Loading project details..." />
      ) : (
        project && (
          <div className="space-y-6">
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Projects
            </Link>

            {/* Project Summary Card */}
            <div className="rounded-2xl bg-white border border-slate-200/90 p-6 shadow-xs">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex items-center gap-3">
                    <h2 className="text-xl font-bold text-slate-900">
                      {project.name}
                    </h2>
                    <StatusBadge status={project.status} />
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {project.description || 'No description provided.'}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setProjectModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50"
                  >
                    <Pencil className="h-4 w-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleteProjectOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-rose-600 bg-rose-50 rounded-xl hover:bg-rose-100"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="flex items-center gap-2.5 text-sm text-slate-600">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <div>
                    <span className="text-xs text-slate-400 block">
                      Start Date
                    </span>
                    <span className="font-medium text-slate-800">
                      {formatDate(project.startDate)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 text-sm text-slate-600">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <div>
                    <span className="text-xs text-slate-400 block">
                      Deadline
                    </span>
                    <span className="font-medium text-slate-800">
                      {formatDate(project.deadline)}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-500 font-medium">
                      Completion ({project.completedTasks}/{project.totalTasks}{' '}
                      tasks)
                    </span>
                    <span className="font-semibold text-slate-900">
                      {project.progress}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Associated Tasks */}
            <div>
              <h3 className="text-base font-semibold text-slate-900 mb-3">
                Project Tasks ({tasks.length})
              </h3>

              {tasks.length === 0 ? (
                <EmptyState
                  icon={CheckSquare}
                  title="No tasks in this project"
                  description="Add tasks to track work items and automatically calculate project progress."
                  action={
                    <button
                      onClick={() => {
                        setEditingTask(null);
                        setTaskModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
                    >
                      <Plus className="h-4 w-4" />
                      Add First Task
                    </button>
                  }
                />
              ) : (
                <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
                          <th className="px-5 py-3.5">Task</th>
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
                              <td className="px-5 py-3.5 font-medium text-slate-900">
                                {task.title}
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
                                className={`px-5 py-3.5 ${
                                  overdue
                                    ? 'text-rose-600 font-medium'
                                    : 'text-slate-600'
                                }`}
                              >
                                {formatDate(task.dueDate)}
                              </td>
                              <td className="px-5 py-3.5 text-right">
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    onClick={() => {
                                      setEditingTask(task);
                                      setTaskModalOpen(true);
                                    }}
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                                    title="Edit task"
                                  >
                                    <Pencil className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => setDeleteTaskTarget(task)}
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                                    title="Delete task"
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
          </div>
        )
      )}

      <ProjectModal
        isOpen={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        onSubmit={handleUpdateProject}
        project={project}
        loading={saving}
      />

      <TaskModal
        isOpen={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        onSubmit={handleSaveTask}
        task={editingTask}
        projects={project ? [project] : []}
        users={users}
        defaultProjectId={project?._id}
        loading={saving}
      />

      <ConfirmDialog
        isOpen={deleteProjectOpen}
        onClose={() => setDeleteProjectOpen(false)}
        onConfirm={handleDeleteProject}
        title="Delete Project"
        message={`Are you sure you want to delete "${project?.name}" and all its tasks?`}
        loading={deleting}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTaskTarget)}
        onClose={() => setDeleteTaskTarget(null)}
        onConfirm={handleDeleteTask}
        title="Delete Task"
        message={`Are you sure you want to delete "${deleteTaskTarget?.title}"?`}
        loading={deleting}
      />
    </AppLayout>
  );
};

export default ProjectDetails;
