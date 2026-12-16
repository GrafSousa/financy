import { CircleAlert } from 'lucide-react';

interface FormAlertProps {
  children: React.ReactNode;
}

export function FormAlert({ children }: FormAlertProps) {
  return (
    <div
      role='alert'
      className='animate-pop flex items-start gap-2.5 rounded-field border border-danger bg-danger-bg px-3.5 py-3 text-sm text-text'
    >
      <CircleAlert
        size={18}
        aria-hidden='true'
        className='mt-px shrink-0 text-danger'
      />
      <span>{children}</span>
    </div>
  );
}
