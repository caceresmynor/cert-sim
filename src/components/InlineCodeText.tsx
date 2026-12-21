import { Fragment } from "react";

export interface InlineCodeSegment {
  readonly type: "text" | "code";
  readonly value: string;
}

const INLINE_BACKTICK_PATTERN = /`([^`]+)`/g;

export function parseInlineCodeSegments(text: string): readonly InlineCodeSegment[] {
  if (!text.includes("`")) {
    return [{ type: "text", value: text }];
  }

  const segments: InlineCodeSegment[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(INLINE_BACKTICK_PATTERN)) {
    const matchIndex = match.index ?? 0;
    if (matchIndex > lastIndex) {
      segments.push({
        type: "text",
        value: text.slice(lastIndex, matchIndex),
      });
    }

    const codeContent = match[1] ?? "";
    segments.push({
      type: "code",
      value: codeContent,
    });

    lastIndex = matchIndex + match[0].length;
  }

  if (lastIndex < text.length) {
    segments.push({
      type: "text",
      value: text.slice(lastIndex),
    });
  }

  return segments.length > 0 ? segments : [{ type: "text", value: text }];
}

interface InlineCodeTextProps {
  readonly text: string;
  readonly className?: string;
}

export function InlineCodeText({ text, className }: InlineCodeTextProps) {
  const segments = parseInlineCodeSegments(text);

  return (
    <span className={className}>
      {segments.map((segment, index) =>
        segment.type === "code" ? (
          <code
            key={index}
            className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[0.88em] text-[var(--accent-info)]"
          >
            {segment.value}
          </code>
        ) : (
          <Fragment key={index}>{segment.value}</Fragment>
        ),
      )}
    </span>
  );
}
