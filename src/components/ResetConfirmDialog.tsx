import { useEffect, useRef } from 'react';

interface ResetConfirmDialogProps {
    onConfirm: () => void;
    onCancel: () => void;
}

export const ResetConfirmDialog = ({ onConfirm, onCancel }: ResetConfirmDialogProps) => {
    const cancelRef = useRef<HTMLButtonElement | null>(null);
    const confirmRef = useRef<HTMLButtonElement | null>(null);

    useEffect(() => {
        cancelRef.current?.focus();

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                onCancel();
                return;
            }

            if (event.key === 'Tab') {
                const focusable = [cancelRef.current, confirmRef.current].filter(
                    (el): el is HTMLButtonElement => el !== null
                );

                if (focusable.length === 0) return;

                const currentIndex = focusable.indexOf(
                    document.activeElement as HTMLButtonElement
                );

                event.preventDefault();

                const nextIndex = event.shiftKey
                    ? (currentIndex <= 0 ? focusable.length - 1 : currentIndex - 1)
                    : (currentIndex === -1 || currentIndex === focusable.length - 1
                        ? 0
                        : currentIndex + 1);

                focusable[nextIndex].focus();
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onCancel]);

    return (
        <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="reset-confirm-title"
            aria-describedby="reset-confirm-description"
            onClick={onCancel}
            style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.92)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px',
                overflowY: 'auto',
                boxSizing: 'border-box',
                zIndex: 70,
            }}
        >
            <div
                onClick={(event) => event.stopPropagation()}
                style={{
                    border: '1px solid #7f1d1d',
                    backgroundColor: '#000',
                    maxWidth: '30rem',
                    width: '100%',
                    maxHeight: 'calc(100dvh - 32px)',
                    overflowY: 'auto',
                    boxSizing: 'border-box',
                    padding: '24px',
                    boxShadow: '0 25px 50px rgba(0,0,0,0.8)',
                    position: 'relative',
                    flexShrink: 0,
                }}
            >
                <div
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '4px',
                        backgroundColor: '#991b1b',
                    }}
                />

                <h2
                    id="reset-confirm-title"
                    style={{
                        fontSize: '1.125rem',
                        fontWeight: 'bold',
                        color: '#f87171',
                        marginBottom: '16px',
                        fontFamily: 'monospace',
                        letterSpacing: '0.05em',
                    }}
                >
                    &gt; CONFIRM RESET
                </h2>

                <div
                    id="reset-confirm-description"
                    style={{
                        color: '#d1d5db',
                        fontFamily: 'monospace',
                        fontSize: '0.875rem',
                        marginBottom: '24px',
                    }}
                >
                    <p style={{ marginBottom: '12px' }}>
                        Delete <strong style={{ color: '#fff' }}>ALL</strong> local data
                        (Favorites, Stats, and Added Resources)?
                    </p>

                    <p
                        style={{
                            color: '#9ca3af',
                            fontSize: '0.75rem',
                            borderLeft: '2px solid #7f1d1d',
                            paddingLeft: '12px',
                        }}
                    >
                        This clears localStorage on this device and reloads the app.
                        It cannot be undone.
                    </p>
                </div>

                <div
                    style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '12px',
                    }}
                >
                    <button
                        ref={cancelRef}
                        type="button"
                        onClick={onCancel}
                        style={{
                            flex: '1 1 120px',
                            minHeight: '44px',
                            padding: '10px 16px',
                            fontSize: '0.875rem',
                            color: '#d1d5db',
                            border: '1px solid #374151',
                            backgroundColor: 'transparent',
                            cursor: 'pointer',
                            textTransform: 'uppercase',
                            fontFamily: 'monospace',
                        }}
                    >
                        [ Cancel ]
                    </button>

                    <button
                        ref={confirmRef}
                        type="button"
                        onClick={onConfirm}
                        style={{
                            flex: '1 1 120px',
                            minHeight: '44px',
                            backgroundColor: 'rgba(127, 29, 29, 0.35)',
                            border: '1px solid #dc2626',
                            color: '#fca5a5',
                            padding: '10px 16px',
                            fontSize: '0.875rem',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            textTransform: 'uppercase',
                            fontFamily: 'monospace',
                        }}
                    >
                        [ Delete All ]
                    </button>
                </div>
            </div>
        </div>
    );
};
