import { useId, useLayoutEffect, useRef, useState } from 'react';

interface PromptDialogProps {
  open: boolean;
  title: string;
  label: string;
  placeholder?: string;
  initialValue?: string;
  onSubmit: (value: string) => void;
  onClose: () => void;
}

export const PromptDialog = ({ open, ...props }: PromptDialogProps) =>
  open ? <PromptForm {...props} /> : null;

function PromptForm({
  title, label, placeholder, initialValue = '', onSubmit, onClose,
}: Omit<PromptDialogProps, 'open'>) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [invalid, setInvalid] = useState(false);

  useLayoutEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    input.current?.focus();
    return () => modal.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${id}-title`}
      onKeyDown={event => event.stopPropagation()}
      onCancel={event => {
        event.preventDefault();
        onClose();
      }}
      style={{
        position: 'absolute', inset: 0, width: '100%', height: '100%',
        maxWidth: 'none', maxHeight: 'none', margin: 0, padding: '24px',
        border: 0, boxSizing: 'border-box', background: 'rgba(0,0,0,0.96)',
        display: 'flex', fontFamily: 'monospace', color: '#d1d5db',
      }}
    >
      <form
        onSubmit={event => {
          event.preventDefault();
          const field = input.current!;
          if (!field.value.trim()) {
            setInvalid(true);
            field.focus();
            return;
          }
          onSubmit(field.value);
        }}
        style={{
          margin: 'auto', width: '100%', maxWidth: '32rem', minWidth: 0,
          padding: '24px', background: '#000', border: '1px solid #1a3a2a',
          borderTop: '4px solid #14532d', boxSizing: 'border-box',
        }}
      >
        <h2 id={`${id}-title`} style={{
          color: '#22c55e', fontSize: '1.25rem', fontWeight: 'bold',
          letterSpacing: '0.05em', marginBottom: '16px',
        }}>
          &gt; {title}
        </h2>
        <label htmlFor={id}>{label}</label>
        <input
          ref={input}
          id={id}
          defaultValue={initialValue}
          placeholder={placeholder}
          autoComplete="off"
          aria-invalid={invalid}
          aria-describedby={invalid ? `${id}-error` : undefined}
          onChange={() => setInvalid(false)}
          style={{
            width: '100%', boxSizing: 'border-box', marginTop: '8px',
            background: '#000', color: '#4ade80', font: 'inherit',
            border: '1px solid #16a34a', padding: '10px',
          }}
        />
        {invalid && (
          <p id={`${id}-error`} role="alert" style={{ color: '#f87171' }}>
            Enter a value to continue.
          </p>
        )}
        <div style={{ display: 'flex', gap: '16px', marginTop: '24px' }}>
          <button type="submit" style={{
            flex: 1, background: 'rgba(20,83,45,0.3)', border: '1px solid #16a34a',
            color: '#4ade80', padding: '12px', font: 'inherit', cursor: 'pointer',
          }}>[ OK ]</button>
          <button type="button" onClick={onClose} style={{
            background: 'transparent', border: 0, color: '#9ca3af',
            padding: '12px', font: 'inherit', cursor: 'pointer',
          }}>[ Cancel ]</button>
        </div>
      </form>
    </dialog>
  );
}
