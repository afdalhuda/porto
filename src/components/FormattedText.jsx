import { Fragment } from "react";

const TOKEN_RE = /(\*\*[\s\S]+?\*\*|\{[\s\S]+?\})/g;

export default function FormattedText({ text }) {
  const parts = String(text).split(TOKEN_RE);

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
          return <strong key={index}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith("{") && part.endsWith("}") && part.length > 2) {
          return (
            <span key={index} className="text-accent">
              {part.slice(1, -1)}
            </span>
          );
        }
        return <Fragment key={index}>{part}</Fragment>;
      })}
    </>
  );
}
