import { Fragment } from "react";

// Shows a post's writing. The writer uses plain marks: "## " heading, "### " small heading, "- " list,
// "1. " numbered list, "> " quote, **bold**, [text](link), ![note](picture). Nothing is put in as raw HTML.

const SAFE = /^(https?:\/\/|\/(?!\/)|mailto:|tel:)/i;

const inline = (text) =>
  text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g).map((part, i) => {
    const bold = part.match(/^\*\*([^*]+)\*\*$/);
    if (bold) return <strong key={i} className="font-semibold text-gray-800">{bold[1]}</strong>;
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link && SAFE.test(link[2])) {
      const away = /^https?:/i.test(link[2]);
      return <a key={i} href={link[2]} {...(away && { target: "_blank", rel: "noopener noreferrer" })} className="font-medium text-[#0b7f79] underline underline-offset-4 hover:text-[#EA580C]">{link[1]}</a>;
    }
    return <Fragment key={i}>{part}</Fragment>;
  });

const toBlocks = (content = "") => {
  const blocks = [];
  for (const raw of String(content).split(/\r?\n/)) {
    const line = raw.trim();
    const last = blocks[blocks.length - 1];
    if (!line) {
      blocks.push({ type: "gap" });
      continue;
    }
    const image = line.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
    const match = line.match(/^(###|##|[-*]|\d+\.|>)\s+(.+)$/);
    const type = image ? "image" : match ? { "##": "h2", "###": "h3", "-": "ul", "*": "ul", ">": "quote" }[match[1]] || "ol" : "p";
    const text = match ? match[2] : line;
    if (image) blocks.push({ type, alt: image[1], src: image[2] });
    else if (["ul", "ol", "quote"].includes(type) && last?.type === type) last.lines.push(text);
    else blocks.push({ type, lines: [text] });
  }
  return blocks.filter((b) => b.type !== "gap");
};

const BlogBody = ({ content }) => (
  <div className="space-y-5 break-words text-[17px] leading-8 text-gray-600">
    {toBlocks(content).map((b, i) => {
      if (b.type === "h2") return <h2 key={i} className="pt-3 text-2xl font-bold leading-snug text-gray-800">{inline(b.lines[0])}</h2>;
      if (b.type === "h3") return <h3 key={i} className="pt-1 text-xl font-semibold leading-snug text-gray-800">{inline(b.lines[0])}</h3>;
      if (b.type === "ul") return <ul key={i} className="list-disc space-y-2 pl-6 marker:text-[#41bfb8]">{b.lines.map((l, j) => <li key={j}>{inline(l)}</li>)}</ul>;
      if (b.type === "ol") return <ol key={i} className="list-decimal space-y-2 pl-6 marker:font-semibold marker:text-[#0b7f79]">{b.lines.map((l, j) => <li key={j}>{inline(l)}</li>)}</ol>;
      if (b.type === "quote") return <blockquote key={i} className="border-l-4 border-[#41bfb8] bg-[#f5faf9] px-5 py-3 text-gray-700">{b.lines.map((l, j) => <p key={j}>{inline(l)}</p>)}</blockquote>;
      if (b.type === "image") {
        return SAFE.test(b.src) ? (
          <figure key={i}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={b.src} alt={b.alt} loading="lazy" className="w-full rounded-md" />
            {b.alt && <figcaption className="mt-2 text-center text-sm text-gray-500">{b.alt}</figcaption>}
          </figure>
        ) : null;
      }
      return <p key={i}>{inline(b.lines[0])}</p>;
    })}
  </div>
);

export default BlogBody;
