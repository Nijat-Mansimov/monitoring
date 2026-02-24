import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: 'active' | 'inactive';
  showPulse?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function StatusBadge({ status, showPulse = true, size = 'md', className }: StatusBadgeProps) {
  const sizeClasses = {
    sm: 'h-2 w-2',
    md: 'h-2.5 w-2.5',
    lg: 'h-3 w-3',
  };

  const textSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <span
        className={cn(
          'rounded-full',
          sizeClasses[size],
          status === 'active' ? 'bg-success' : 'bg-destructive',
          showPulse && (status === 'active' ? 'pulse-active' : 'pulse-inactive')
        )}
      />
      <span
        className={cn(
          'font-medium capitalize',
          textSizeClasses[size],
          status === 'active' ? 'text-success' : 'text-destructive'
        )}
      >
        {status}
      </span>
    </div>
  );
}
