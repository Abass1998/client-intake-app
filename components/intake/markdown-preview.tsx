"use client";

import { Fragment } from "react";
import { cn } from "@/lib/utils/utils";

/**
 * Renders inline markdown segments: `**bold**` and `_italics_`.
 */
function InlineText({ text }: { text: string }) {
  const segments = text.split(/(\*\*[^*]+\*\*|_[^_]+_)/g).filter(Boolean);

  return (
    <>
      {segments.map((segment, i) => {
        if (segment.startsWith("**") && segment.endsWith("**")) {
          return (
            <strong key={i} className="font-semibold text-foreground">
              {segment.slice(2, -2)}
            </strong>
          );
        }
        if (segment.startsWith("_") && segment.endsWith("_")) {
          return (
            <em key={i} className="italic text-muted-foreground">
              {segment.slice(1, -1)}
            </em>
          );
        }
        return <Fragment key={i}>{segment}</Fragment>;
      })}
    </>
  );
}

function Table({ rows }: { rows: string[][] }) {
  return (
    <div className="my-4 overflow-x-auto rounded-lg border border-border">
      <table className="w-full border-collapse text-sm">
        <tbody>
          {rows.map((cells, rowIdx) => (
            <tr
              key={rowIdx}
              className={rowIdx === 0 ? "bg-muted" : "bg-card"}
            >
              {cells.map((cell, cellIdx) => (
                <td
                  key={cellIdx}
                  className={cn(
                    "border-b border-border px-4 py-2.5 text-muted-foreground",
                    cellIdx === 0 && "w-1/3 font-medium text-foreground"
                  )}
                >
                  <InlineText text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * A lightweight, dependency-free markdown renderer tailored to the brief
 * structure produced by `generateMarkdown()`. Supports h1/h2/h3, horizontal
 * rules, tables, bullet lists, and inline bold/italic text.
 */
export function MarkdownPreview({ content }: { content: string }) {
  const lines = content.split("\n");

  const blocks: React.ReactNode[] = [];
  let tableBuffer: string[][] = [];

  function flushTable() {
    if (tableBuffer.length > 0) {
      blocks.push(<Table key={blocks.length} rows={tableBuffer} />);
      tableBuffer = [];
    }
  }

  for (let idx = 0; idx < lines.length; idx++) {
    const rawLine = lines[idx];
    const line = rawLine.replace(/\s+$/, "");

    if (line.startsWith("|---") || line.startsWith("| ---")) continue;

    if (line.startsWith("|") && line.endsWith("|")) {
      const cells = line
        .slice(1, -1)
        .split("|")
        .map((cell) => cell.trim());
      tableBuffer.push(cells);
      continue;
    }
    flushTable();

    if (line.trim() === "---") {
      blocks.push(
        <hr key={blocks.length} className="my-5 border-border" />
      );
    } else if (line.startsWith("# ")) {
      blocks.push(
        <h1
          key={blocks.length}
          className="mb-3 mt-6 text-2xl font-bold tracking-tight text-foreground"
        >
          <InlineText text={line.slice(2)} />
        </h1>
      );
    } else if (line.startsWith("## ")) {
      blocks.push(
        <h2
          key={blocks.length}
          className="mb-2 mt-6 flex items-center gap-2 text-base font-semibold text-foreground"
        >
          <span className="h-4 w-1 rounded-full bg-emerald-500" />
          <InlineText text={line.slice(3)} />
        </h2>
      );
    } else if (line.startsWith("### ")) {
      blocks.push(
        <h3
          key={blocks.length}
          className="mb-2 mt-4 text-sm font-semibold text-foreground"
        >
          <InlineText text={line.slice(4)} />
        </h3>
      );
    } else if (line.startsWith("- ")) {
      const items: string[] = [];
      while (idx < lines.length && lines[idx].trimStart().startsWith("- ")) {
        items.push(lines[idx].replace(/\s+$/, "").slice(2).trim());
        idx++;
      }
      idx--; // undo the extra increment; the loop will advance next iteration
      blocks.push(
        <ul key={blocks.length} className="my-2 space-y-1.5">
          {items.map((item, i) => (
            <li key={i} className="flex gap-2 text-sm text-muted-foreground">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-sky-400" />
              <span>
                <InlineText text={item} />
              </span>
            </li>
          ))}
        </ul>
      );
    } else if (line.trim() === "") {
      blocks.push(<div key={blocks.length} className="h-2" />);
    } else {
      blocks.push(
        <p key={blocks.length} className="my-2 text-sm leading-relaxed text-muted-foreground">
          <InlineText text={line} />
        </p>
      );
    }
  }
  flushTable();

  return (
    <div className="rounded-xl border border-border bg-card/60 p-6">
      {blocks}
    </div>
  );
}