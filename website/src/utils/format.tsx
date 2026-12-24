import type { ReactNode } from 'react';

/**
 * Renders inline markdown (**bold** and `code`) cleanly without raw HTML injection.
 */
export function renderInlineMarkdown(text: string): ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-zinc-950 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="rounded-md border border-black/10 bg-black/[0.04] px-1.5 py-0.5 font-mono text-[0.85em] text-[#9a6b24] dark:border-white/10 dark:bg-white/[0.06] dark:text-[#e2b96f]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

/**
 * Renders multi-paragraph / bulleted markdown sections from challenge READMEs.
 */
export function renderMarkdownBlock(content: string): ReactNode {
  const blocks = content
    .split(/\r?\n\r?\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="space-y-3">
      {blocks.map((block, bIdx) => {
        const lines = block.split(/\r?\n/).map((l) => l.trim());
        const isBulletBlock = lines.every((l) => l.startsWith('- '));

        if (isBulletBlock) {
          return (
            <ul key={bIdx} className="space-y-2 pl-1">
              {lines.map((line, lIdx) => (
                <li
                  key={lIdx}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-zinc-700 sm:text-base dark:text-zinc-300"
                >
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#a6772e] dark:bg-[#e2b96f]" />
                  <span>{renderInlineMarkdown(line.slice(2))}</span>
                </li>
              ))}
            </ul>
          );
        }

        const hasBullets = lines.some((l) => l.startsWith('- '));
        if (hasBullets) {
          return (
            <div key={bIdx} className="space-y-2">
              {lines.map((line, lIdx) =>
                line.startsWith('- ') ? (
                  <div
                    key={lIdx}
                    className="flex items-start gap-2.5 pl-1 text-sm leading-relaxed text-zinc-700 sm:text-base dark:text-zinc-300"
                  >
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#a6772e] dark:bg-[#e2b96f]" />
                    <span>{renderInlineMarkdown(line.slice(2))}</span>
                  </div>
                ) : (
                  <p key={lIdx} className="text-sm leading-relaxed text-zinc-700 sm:text-base dark:text-zinc-300">
                    {renderInlineMarkdown(line)}
                  </p>
                )
              )}
            </div>
          );
        }

        return (
          <p key={bIdx} className="text-sm leading-relaxed text-zinc-700 sm:text-base dark:text-zinc-300">
            {renderInlineMarkdown(lines.join(' '))}
          </p>
        );
      })}
    </div>
  );
}
