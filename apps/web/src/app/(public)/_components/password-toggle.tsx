import { Eye, EyeClosed } from 'lucide-react';

interface PasswordToggleProps {
  visible: boolean;
  onToggle: () => void;
}

export function PasswordToggle({ visible, onToggle }: PasswordToggleProps) {
  return (
    <button
      type='button'
      aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
      className='-mr-1.5 flex size-touch cursor-pointer items-center justify-center rounded-button text-muted outline-none focus-visible:ring-2 focus-visible:ring-focus-ring md:size-9'
      onClick={onToggle}
    >
      {visible ? (
        <Eye size={18} aria-hidden='true' />
      ) : (
        <EyeClosed size={18} aria-hidden='true' />
      )}
    </button>
  );
}
