import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/**
 * Shows an uploaded README. It is written by participants, so raw HTML is not rendered
 * (react-markdown's default) and images become links, which load nothing until clicked.
 */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="readme">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer nofollow">{children}</a>
          ),
          img: ({ src, alt }) =>
            typeof src === "string" && src ? (
              <a href={src} target="_blank" rel="noopener noreferrer nofollow">[image: {alt || "open"}]</a>
            ) : null,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
