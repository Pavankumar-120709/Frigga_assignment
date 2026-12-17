import { useState, useEffect, useCallback } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Calendar, Plus, User } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import TaskModal from '../components/tasks/TaskModal';
import TaskDetailModal from '../components/tasks/TaskDetailModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { PriorityBadge } from '../components/common/Badge';
import { PageLoader } from '../components/common/Spinner';
import { useToast } from '../context/ToastContext';
import taskService from '../services/taskService';
import projectService from '../services/projectService';
import userService from '../services/userService';
import { getErrorMessage } from '../services/api';
import { TASK_STATUSES, formatDate, isOverdue } from '../utils/formatters';

const COLUMN_ACCENTS = {
  'To Do': 'border-t-slate-400',
  'In Progress': 'border-t-blue-500',
  'In Review': 'border-t-purple-500',
  Completed: 'border-t-emerald-500',
};

const KanbanBoard = () => {
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedProject, setSelectedProject] = useState('All');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [defaultStatus, setDefaultStatus] = useState('To Do');
  const [editingTask, setEditingTask] = useState(null);
  const [viewingTask, setViewingTask] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [tasksRes, projRes, usersRes] = await Promise.all([
        taskService.getAll({
          project: selectedProject !== 'All' ? selectedProject : undefined,
          limit: 200,
        }),
        projectService.getAll({ limit: 100 }),
        userService.getUsers(),
      ]);
      setTasks(tasksRes.data.tasks);
      setProjects(projRes.data.projects);
      setUsers(usersRes.data.users);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [selectedProject, toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDragEnd = async (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const newStatus = destination.droppableId;
    const previousTasks = tasks;

    // Optimistic UI update
    setTasks((prev) =>
      prev.map((task) =>
        task._id === draggableId ? { ...task, status: newStatus } : task
      )
    );

    try {
      await taskService.updateStatus(draggableId, newStatus);
      toast.success(`Moved task to "${newStatus}"`);
    } catch (err) {
      // Revert on failure
      setTasks(previousTasks);
      toast.error(getErrorMessage(err));
    }
  };

  const handleOpenAdd = (status = 'To Do') => {
    if (projects.length === 0) {
      toast.info('Please create a project first before adding tasks.');
      return;
    }
    setEditingTask(null);
    setDefaultStatus(status);
    setModalOpen(true);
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
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTask = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await taskService.remove(deleteTarget._id);
      toast.success('Task deleted');
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const getColumnTasks = (status) =>
    tasks.filter((task) => task.status === status);

  return (
    <AppLayout
      title="Kanban Board"
      subtitle="Drag and drop task cards across columns to update workflow status"
      action={
        <div className="flex items-center gap-2.5">
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="hidden sm:block px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            aria-label="Filter board by project"
          >
            <option value="All">All Projects</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>
          <button
            onClick={() => handleOpenAdd('To Do')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>New Task</span>
          </button>
        </div>
      }
    >
      {loading ? (
        <PageLoader label="Loading Kanban board..." />
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-start">
            {TASK_STATUSES.map((status) => {
              const columnTasks = getColumnTasks(status);
              return (
                <div
                  key={status}
                  className={`rounded-2xl bg-slate-100/80 border border-slate-200/80 border-t-4 ${COLUMN_ACCENTS[status]} flex flex-col max-h-[calc(100vh-11rem)]`}
                >
                  {/* Column Header */}
                  <div className="px-4 py-3 flex items-center justify-between border-b border-slate-200/70">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-800">
                        {status}
                      </h3>
                      <span className="inline-flex items-center justify-center h-5 min-w-[20px] px-1.5 rounded-full bg-slate-200 text-slate-700 text-xs font-semibold">
                        {columnTasks.length}
                      </span>
                    </div>
                    <button
                      onClick={() => handleOpenAdd(status)}
                      className="p-1 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-white transition-colors"
                      title={`Add task to ${status}`}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Droppable List */}
                  <Droppable droppableId={status}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`p-3 space-y-3 overflow-y-auto min-h-[160px] transition-colors rounded-b-2xl ${
                          snapshot.isDraggingOver ? 'bg-indigo-50/60' : ''
                        }`}
                      >
                        {columnTasks.map((task, index) => {
                          const overdue = isOverdue(task.dueDate, task.status);
                          return (
                            <Draggable
                              key={task._id}
                              draggableId={task._id}
                              index={index}
                            >
                              {(dragProvided, dragSnapshot) => (
                                <div
                                  ref={dragProvided.innerRef}
                                  {...dragProvided.draggableProps}
                                  {...dragProvided.dragHandleProps}
                                  onClick={() => setViewingTask(task)}
                                  className={`rounded-xl bg-white border p-3.5 shadow-xs cursor-pointer transition-all hover:border-indigo-300 ${
                                    dragSnapshot.isDragging
                                      ? 'shadow-lg ring-2 ring-indigo-500/40 rotate-1'
                                      : 'border-slate-200/90'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2 mb-2">
                                    <PriorityBadge priority={task.priority} />
                                    <span className="text-[11px] font-medium text-slate-400 truncate max-w-[110px]">
                                      {task.project?.name}
                                    </span>
                                  </div>
                                  <h4 className="text-sm font-medium text-slate-900 line-clamp-2">
                                    {task.title}
                                  </h4>
                                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                                    <span
                                      className={`inline-flex items-center gap-1 ${
                                        overdue ? 'text-rose-600 font-medium' : ''
                                      }`}
                                    >
                                      <Calendar className="h-3.5 w-3.5" />
                                      {formatDate(task.dueDate)}
                                    </span>
                                    {task.assignedTo && (
                                      <span
                                        className="inline-flex items-center gap-1 truncate max-w-[100px]"
                                        title={task.assignedTo.name}
                                      >
                                        <User className="h-3.5 w-3.5 shrink-0" />
                                        {task.assignedTo.name.split(' ')[0]}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              )}
                            </Draggable>
                          );
                        })}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
        </DragDropContext>
      )}

      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSaveTask}
        task={editingTask}
        projects={projects}
        users={users}
        defaultProjectId={selectedProject !== 'All' ? selectedProject : ''}
        defaultStatus={defaultStatus}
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
        onConfirm={handleDeleteTask}
        title="Delete Task"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        loading={deleting}
      />
    </AppLayout>
  );
};

export default KanbanBoard;
