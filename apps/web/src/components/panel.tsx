import { tv } from 'tailwind-variants';

const panel = tv({
  slots: {
    root: 'flex min-w-0 flex-col border border-hair rounded-card shadow-card bg-surface',
    header:
      'w-full p-4 inline-flex justify-between items-center gap-4 border-b border-hair md:p-6',
    footer: 'flex flex-1 items-center justify-center border-t border-hair',
  },
});

const { root, header, footer } = panel();

function PanelRoot({ className, ...props }: React.ComponentProps<'section'>) {
  return <section className={root({ className })} {...props} />;
}

function PanelHeader({ className, ...props }: React.ComponentProps<'header'>) {
  return <header className={header({ className })} {...props} />;
}

function PanelFooter({ className, ...props }: React.ComponentProps<'footer'>) {
  return <footer className={footer({ className })} {...props} />;
}

export const Panel = {
  Root: PanelRoot,
  Header: PanelHeader,
  Footer: PanelFooter,
};
