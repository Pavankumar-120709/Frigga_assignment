import { Calendar, FolderKanban, User, Clock, Pencil, Trash2 } from 'lucide-react';
import Modal from '../common/Modal';
import { StatusBadge, PriorityBadge } from '../common/Badge';
import { formatDate, isOverdue } from '../../utils/formatters';

const TaskDetailModal = ({ task, isOpen, onClose, onEdit, onDelete }) => {
  if (!task) return null;

  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Task Details" maxWidth="max-w-xl">
      <div className="space-y-5">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
            {overdue && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
                Overdue
              </span>
            )}
          </div>
          <h4 className="text-lg font-semibold text-slate-900">{task.title}</h4>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-1.5">
            Description
          </p>
          <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
            {task.description || 'No description provided for this task.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2.5 text-slate-600">
            <FolderKanban className="h-4 w-4 text-slate-400 shrink-0" />
            <div>
              <span className="text-xs text-slate-400 block">Project</span>
              <span className="font-medium text-slate-800">
                {task.project?.name || '—'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-slate-600">
            <User className="h-4 w-4 text-slate-400 shrink-0" />
            <div>
              <span className="text-xs text-slate-400 block">Assigned To</span>
              <span className="font-medium text-slate-800">
                {task.assignedTo?.name || 'Unassigned'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-slate-600">
            <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
            <div>
              <span className="text-xs text-slate-400 block">Due Date</span>
              <span
                className={`font-medium ${
                  overdue ? 'text-rose-600' : 'text-slate-800'
                }`}
              >
                {formatDate(task.dueDate)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-slate-600">
            <Clock className="h-4 w-4 text-slate-400 shrink-0" />
            <div>
              <span className="text-xs text-slate-400 block">Created</span>
              <span className="font-medium text-slate-800">
                {formatDate(task.createdAt)}
              </span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onDelete(task);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-rose-600 bg-rose-50 rounded-xl hover:bg-rose-100 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(task);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors"
          >
            <Pencil className="h-4 w-4" />
            Edit Task
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default TaskDetailModal;
