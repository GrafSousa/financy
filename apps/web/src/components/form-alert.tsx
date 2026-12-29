import { CircleAlert, LucideIcon } from 'lucide-react';

interface FormAlertProps {
  children: React.ReactNode;
  icon?: LucideIcon;
}

export function FormAlert({ children, icon: Icon = CircleAlert }: FormAlertProps) {
  return (
    <div
      role='alert'
      className='animate-pop flex items-start gap-2.5 rounded-field border border-danger bg-danger-bg px-3.5 py-3 text-sm text-text'
    >
      <Icon size={18} aria-hidden='true' className='mt-px shrink-0 text-danger' />
      <span>{children}</span>
    </div>
  );
}
