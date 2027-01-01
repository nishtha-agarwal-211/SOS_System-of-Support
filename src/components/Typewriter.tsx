import { useState, useEffect, useRef } from 'react';

interface TypewriterProps {
    text?: string;
    lines?: string[];
    speed?: number;
    onComplete?: () => void;
    className?: string;
}

export const Typewriter = ({ text, lines, speed = 20, onComplete, className }: TypewriterProps) => {
    const [displayedText, setDisplayedText] = useState('');
    const [displayedLines, setDisplayedLines] = useState<string[]>([]);
    const onCompleteRef = useRef(onComplete);
    useEffect(() => {
        onCompleteRef.current = onComplete;
    }, [onComplete]);

    const isMultiLine = !!lines;

    useEffect(() => {
        const content = lines || (text ? [text] : []);
        const multiLine = !!lines;
        if (!content.length) return;

        let charIndex = 0;
        let lineIndex = 0;
        let currentString = '';
        let timeoutId: ReturnType<typeof setTimeout>;

        const typeChar = () => {
            if (lineIndex >= content.length) {
                if (onCompleteRef.current) onCompleteRef.current();
                return;
            }

            const currentLine = content[lineIndex];

            if (charIndex < currentLine.length) {
                currentString += currentLine[charIndex];
                charIndex++;

                if (multiLine) {
                    setDisplayedLines(prev => {
                        const newLines = [...prev];
                        newLines[lineIndex] = currentString;
                        return newLines;
                    });
                } else {
                    setDisplayedText(currentString);
                }

                timeoutId = setTimeout(typeChar, speed);
            } else {
                // Line finished
                lineIndex++;
                charIndex = 0;
                currentString = '';
                // Pause slightly between lines if multi-line
                if (multiLine && lineIndex < content.length) {
                    setDisplayedLines(prev => [...prev, '']);
                    timeoutId = setTimeout(typeChar, speed * 10);
                } else {
                    timeoutId = setTimeout(typeChar, speed);
                }
            }
        };

        timeoutId = setTimeout(() => {
            if (multiLine) setDisplayedLines(['']);
            typeChar();
        }, speed);
        return () => clearTimeout(timeoutId);
    }, [text, lines, speed]);

    if (isMultiLine) {
        return (
            <div className={className}>
                {displayedLines.map((line, i) => (
                    <div key={i} style={{ minHeight: '1.5em' }}>{line}</div>
                ))}
            </div>
        );
    }

    return <span className={className}>{displayedText}</span>;
};
