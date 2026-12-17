import { Loader2 } from 'lucide-react';

export const Spinner = ({ size = 'md', className = '' }) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-10 w-10',
  };

  return (
    <Loader2
      className={`animate-spin text-indigo-600 ${sizeClasses[size]} ${className}`}
    />
  );
};

export const PageLoader = ({ label = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center min-h-[320px] gap-3">
    <Spinner size="lg" />
    <p className="text-sm text-slate-500 font-medium">{label}</p>
  </div>
);
