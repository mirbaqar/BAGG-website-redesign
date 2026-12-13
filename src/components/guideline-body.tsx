import { Fragment } from "react";

import { parseBody } from "@/lib/guidelines";

const URL = /(https?:\/\/[^\s]+)/;

function Marked({ text, pattern }: { text: string; pattern: RegExp | null }) {
  if (!pattern) return <>{text}</>;
  const parts: React.ReactNode[] = [];
  let from = 0;
  for (const match of text.matchAll(new RegExp(pattern.source, "gi"))) {
    const at = match.index;
    if (at > from) parts.push(text.slice(from, at));
    parts.push(<mark key={at} className="rounded-sm bg-gold/45 px-0.5 text-foreground">{match[0]}</mark>);
    from = at + match[0].length;
  }
  parts.push(text.slice(from));
  return <>{parts}</>;
}

/** Text with the searched words marked and web addresses turned into links. */
export function Highlighted({ text, pattern }: { text: string; pattern: RegExp | null }) {
  return (
    <>
      {text.split(URL).map((part, index) =>
        index % 2 === 1 ? (
          <a key={index} href={part} target="_blank" rel="noreferrer" className="break-all font-medium text-primary underline underline-offset-2">
            {part.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]} ↗
          </a>
        ) : (
          <Fragment key={index}><Marked text={part} pattern={pattern} /></Fragment>
        ),
      )}
    </>
  );
}

export function GuidelineBody({ body, pattern }: { body: string; pattern: RegExp | null }) {
  return (
    <div className="space-y-3 text-[15px] leading-relaxed text-foreground/90">
      {parseBody(body).map((block, index) => {
        if (block.type === "heading") return <h4 key={index} className="pt-2 font-sans text-sm font-semibold uppercase tracking-wider text-primary"><Highlighted text={block.text} pattern={pattern} /></h4>;
        if (block.type === "paragraph") return <p key={index}><Highlighted text={block.text} pattern={pattern} /></p>;
        if (block.type === "list")
          return (
            <ul key={index} className="space-y-2">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex} className={`grid gap-2 ${item.depth > 0 ? "ml-6 grid-cols-[2.75rem_minmax(0,1fr)]" : "grid-cols-[1.5rem_minmax(0,1fr)]"}`}>
                  <span className="font-medium tabular-nums text-muted-foreground">{item.label}</span>
                  <span><Highlighted text={item.text} pattern={pattern} /></span>
                </li>
              ))}
            </ul>
          );
        return (
          <div key={index} className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-max text-left text-sm">
              <thead className="bg-secondary text-secondary-foreground">
                <tr>{block.head.map((cell, cellIndex) => <th key={cellIndex} scope="col" className="px-3 py-2 font-semibold">{cell}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-border">
                {block.rows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {block.head.map((_, cellIndex) => (
                      <td key={cellIndex} className={`px-3 py-2 ${cellIndex === 0 ? "font-medium" : "tabular-nums"}`}>
                        {row[cellIndex] === "✓" ? <span aria-label="Yes" className="font-semibold text-primary">✓</span> : <Highlighted text={row[cellIndex] ?? ""} pattern={pattern} />}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}
