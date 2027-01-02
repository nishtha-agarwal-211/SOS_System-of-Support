/**
 * HelpOverlay — keyboard shortcut reference panel.
 * Shown when the user presses '?' or Shift+H in the console view.
 */
interface HelpOverlayProps {
    onClose?: () => void;
}

export const HelpOverlay = ({ onClose }: HelpOverlayProps) => (
    <div style={{
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 50,
        backgroundColor: 'rgba(0, 0, 0, 0.92)',
        display: 'flex',
        justifyContent: 'center',
        padding: 'clamp(8px, 3vw, 16px)',
        overflowY: 'auto',
        boxSizing: 'border-box',
    }}>
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="help-overlay-title"
            style={{
                border: '3px double #22c55e',
                padding: '32px',
                width: '100%',
                maxWidth: '44rem',
                backgroundColor: '#000',
                boxShadow: '0 0 40px rgba(34, 197, 94, 0.15)',
            }}
        >
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px',
                marginBottom: '24px',
                borderBottom: '1px solid #14532d',
                paddingBottom: '8px',
            }}>
                <h2
                    id="help-overlay-title"
                    style={{
                        fontSize: '1.5rem',
                        color: '#f59e0b',
                        fontWeight: 'bold',
                        margin: 0,
                        fontFamily: 'monospace',
                        letterSpacing: '0.1em',
                    }}
                >
                    AVAILABLE COMMANDS
                </h2>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close help"
                    style={{
                        cursor: 'pointer',
                        border: '1px solid #22c55e',
                        borderRadius: '4px',
                        padding: '6px 10px',
                        backgroundColor: 'transparent',
                        color: '#86efac',
                        fontFamily: 'monospace',
                        fontSize: '0.75rem',
                        fontWeight: 'bold',
                        whiteSpace: 'nowrap',
                    }}
                >
                    × CLOSE
                </button>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
                gap: 'clamp(16px, 4vw, 32px)',
                color: '#86efac',
                fontFamily: 'monospace',
                fontSize: 'clamp(0.8rem, 2.5vw, 1rem)',
                minWidth: 0,
            }}>
                {/* Navigation column */}
                <div>
                    <h3 style={{
                        fontSize: '0.7rem',
                        fontWeight: 'bold',
                        color: '#6b7280',
                        textTransform: 'uppercase',
                        marginBottom: '14px',
                        letterSpacing: '0.15em',
                    }}>
                        Navigation
                    </h3>

                    {[
                        ['↑ ↓ → ←', 'Navigate'],
                        ['Tab', 'Switch Area'],
                        ['Enter', 'Select'],
                        ['Esc', 'Go Back'],
                    ].map(([key, desc]) => (
                        <div
                            key={key}
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                marginBottom: '10px',
                            }}
                        >
                            <span style={{ color: '#f0f4f8' }}>{key}</span>
                            <span style={{ color: '#6b7280' }}>{desc}</span>
                        </div>
                    ))}
                </div>

                {/* Actions column */}
                <div>
                    <h3 style={{
                        fontSize: '0.7rem',
                        fontWeight: 'bold',
                        color: '#6b7280',
                        textTransform: 'uppercase',
                        marginBottom: '14px',
                        letterSpacing: '0.15em',
                    }}>
                        Actions
                    </h3>

                    {[
                        ["Type 'text'", 'Search'],
                        ['O', 'Toggle Open Now'],
                        ['F', 'Favorite Resource'],
                        ['!', 'Emergency Mode'],
                        ['Shift+C', 'CLI Mode'],
                        ['? / Shift+H', 'Open Help'],
                    ].map(([key, desc]) => (
                        <div
                            key={key}
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                marginBottom: '10px',
                            }}
                        >
                            <span style={{ color: '#f0f4f8' }}>{key}</span>
                            <span style={{ color: '#6b7280' }}>{desc}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="blink" style={{
                marginTop: '28px',
                textAlign: 'center',
                color: '#6b7280',
                borderTop: '1px solid #14532d',
                paddingTop: '14px',
                fontSize: 'clamp(0.75rem, 2.5vw, 0.9rem)',
            }}>
                Press <span style={{ color: '#06d6a0' }}>Esc</span> or click <span style={{ color: '#06d6a0' }}>Close</span> to close
            </div>
        </div>
    </div>
);
