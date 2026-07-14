import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import "katex/dist/katex.min.css";

interface MarkdownRendererProps {
  content: string;
  isStreaming?: boolean;
  accentColor?: string; // hex — tints inline code, links, blockquote accent
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  content,
  isStreaming,
  accentColor = "#8B5CF6",
}) => {
  const displayContent = isStreaming ? `${content}▌` : content;

  return (
    <div
      className="prose prose-invert prose-sm md:prose-base max-w-none arena-prose"
      style={{ ["--accent" as any]: accentColor }}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          code({ inline, className, children, ...props }: any) {
            const match = /language-(\w+)/.exec(className || "");
            const codeText = String(children).replace(/\n$/, "");

            if (inline || !match) {
              return (
                <code
                  className="px-1.5 py-0.5 rounded-md text-[0.85em] font-mono"
                  style={{ background: `${accentColor}1A`, color: accentColor }}
                  {...props}
                >
                  {children}
                </code>
              );
            }

            return (
              <div className="rounded-lg overflow-hidden border border-white/10 my-3">
                <div className="px-3 py-1.5 bg-black/40 text-[11px] font-mono text-slate-500 uppercase tracking-wider">
                  {match[1]}
                </div>
                <SyntaxHighlighter
                  style={oneDark}
                  language={match[1]}
                  PreTag="div"
                  customStyle={{ margin: 0, background: "rgba(0,0,0,0.35)", fontSize: "0.85em", padding: "1rem" }}
                  {...props}
                >
                  {codeText}
                </SyntaxHighlighter>
              </div>
            );
          },
          a({ children, ...props }) {
            return (
              <a {...props} target="_blank" rel="noreferrer" style={{ color: accentColor }} className="underline underline-offset-2 hover:opacity-80">
                {children}
              </a>
            );
          },
          img({ src, alt }) {
            return <img src={src} alt={alt} className="rounded-xl shadow-md my-4 max-w-full h-auto border border-white/10" />;
          },
        }}
      >
        {displayContent}
      </ReactMarkdown>
    </div>
  );
};