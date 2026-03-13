import * as React from 'react';
import katex from 'katex';
import { cn } from '@/lib/utils';

interface RenderLatexTextProps {
  text: string;
  className?: string;
}

export function RenderLatexText({ text, className }: RenderLatexTextProps) {
  const elements = React.useMemo(() => {
    // Regex matches $$...$$ for display math, or $...$ for inline math
    const regex = /\$\$(.*?)\$\$|\$(.*?)\$/g;
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match;

    let keyIndex = 0;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        // Add the plain text before the match
        parts.push(
          <span key={`text-${keyIndex++}`}>
            {text.substring(lastIndex, match.index)}
          </span>
        );
      }

      // match[1] is display mode (double $$)
      // match[2] is inline mode (single $)
      const isDisplay = match[1] !== undefined;
      const content = isDisplay ? match[1] : match[2];

      try {
        const html = katex.renderToString(content, {
          throwOnError: false,
          displayMode: isDisplay,
          trust: true,
        });
        parts.push(
          <span
            key={`latex-${keyIndex++}`}
            dangerouslySetInnerHTML={{ __html: html }}
            className={isDisplay ? 'block overflow-x-auto my-2' : 'inline-block'}
          />
        );
      } catch (e) {
        // Fallback to raw text if parsing fails
        parts.push(
          <span key={`latex-error-${keyIndex++}`}>
            {isDisplay ? `$$${content}$$` : `$${content}$`}
          </span>
        );
      }

      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < text.length) {
      parts.push(
        <span key={`text-${keyIndex++}`}>
          {text.substring(lastIndex)}
        </span>
      );
    }

    return parts;
  }, [text]);

  return <span className={cn(className)}>{elements}</span>;
}
