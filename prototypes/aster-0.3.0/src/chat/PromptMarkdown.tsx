import { memo } from "react"
import DOMPurify from "dompurify"
import { Marked } from "marked"
import "./prompt-markdown.css"

function escapeText(text: string) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
}

const markdown = new Marked({
  breaks: true,
  gfm: true,
  renderer: {
    html: ({ text }) => escapeText(text),
    // Don't fetch external images while typing or reopening a conversation.
    image: ({ text, href }) => escapeText(text || href),
  },
})

export default memo(function PromptMarkdown({ text }: { text: string }) {
  const html = DOMPurify.sanitize(markdown.parse(text, { async: false }), {
    ALLOWED_TAGS: ["p", "br", "strong", "em", "del", "a", "ul", "ol", "li", "input",
      "h1", "h2", "h3", "h4", "h5", "h6", "hr", "blockquote", "pre", "code",
      "table", "thead", "tbody", "tr", "th", "td"],
    ALLOWED_ATTR: ["href", "title", "align", "start", "type", "disabled", "checked"],
  })
  return <div className="prompt-markdown" dangerouslySetInnerHTML={{ __html: html }} />
})
