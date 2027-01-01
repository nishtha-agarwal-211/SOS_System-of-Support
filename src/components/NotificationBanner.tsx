/**
 * NotificationBanner — transient top-of-screen status message.
 * Keep the live region mounted so screen readers detect the first message.
 */
interface NotificationBannerProps {
    message: string | null;
}

export const NotificationBanner = ({ message }: NotificationBannerProps) => {
    return (
        <div role="status" aria-live="polite" aria-atomic="true" style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            backgroundColor: message ? '#14532d' : 'transparent',
            color: '#dcfce7',
            textAlign: 'center',
            padding: message ? '8px 16px' : 0,
            fontWeight: 'bold',
            fontFamily: 'monospace',
            fontSize: '0.9rem',
            borderBottom: message ? '1px solid #22c55e' : 'none',
            zIndex: 40,
            letterSpacing: '0.05em',
        }}>
            {message && `> ${message}`}
        </div>
    );
};
