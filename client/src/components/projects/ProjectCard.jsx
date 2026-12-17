import { Link } from 'react-router-dom';
import { Calendar, Pencil, Trash2, ArrowUpRight } from 'lucide-react';
import { StatusBadge } from '../common/Badge';
import { formatDate } from '../../utils/formatters';

const ProjectCard = ({ project, onEdit, onDelete }) => {
  const progress = project.progress ?? 0;

  return (
    <div className="group flex flex-col justify-between rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs hover:shadow-md hover:border-indigo-200 transition-all">
      <div>
        <div className="flex items-start justify-between gap-3">
          <Link
            to={`/projects/${project._id}`}
            className="text-base font-semibold text-slate-900 hover:text-indigo-600 transition-colors line-clamp-1 flex items-center gap-1"
          >
            <span>{project.name}</span>
            <ArrowUpRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
          </Link>
          <StatusBadge status={project.status} />
        </div>

        <p className="mt-2 text-sm text-slate-500 line-clamp-2 min-h-[40px]">
          {project.description || 'No description provided.'}
        </p>
      </div>

      <div className="mt-5 space-y-4">
        {/* Progress bar */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-medium text-slate-600">
              Progress ({project.completedTasks || 0}/{project.totalTasks || 0} tasks)
            </span>
            <span className="font-semibold text-slate-900">{progress}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Calendar className="h-3.5 w-3.5" />
            <span>Due {formatDate(project.deadline)}</span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => onEdit(project)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
              title="Edit project"
              aria-label={`Edit ${project.name}`}
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              onClick={() => onDelete(project)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              title="Delete project"
              aria-label={`Delete ${project.name}`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
