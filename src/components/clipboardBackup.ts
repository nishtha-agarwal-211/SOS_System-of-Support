export interface ClipboardBackupResult {
    copied: boolean;
    lines: string[];
}

/**
 * Report the clipboard write's actual outcome and preserve a recoverable
 * backup code when the Clipboard API is unavailable or denies the write.
 */
export async function copyBackupToClipboard(
    backup: string,
    clipboard: Pick<Clipboard, 'writeText'> | undefined
): Promise<ClipboardBackupResult> {
    try {
        if (!clipboard) throw new Error('Clipboard unavailable');
        await clipboard.writeText(backup);
        return {
            copied: true,
            lines: [
                'Backup configuration copied to system clipboard.',
                `Data block: ${backup.substring(0, 45)}...`
            ]
        };
    } catch {
        return {
            copied: false,
            lines: [
                'Error: Could not copy backup configuration to clipboard.',
                'Select and copy the complete Base64 code below manually:',
                backup
            ]
        };
    }
}
