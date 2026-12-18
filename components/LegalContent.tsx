import type { ReactNode } from 'react';

function renderInline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return <span key={index}>{part}</span>;
  });
}

export default function LegalContent({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let list: { type: 'ul' | 'ol'; items: string[] } | null = null;
  let skippedTitle = false;
  let key = 0;

  const flushList = () => {
    if (!list) return;
    const items = list.items.map((item, index) => <li key={index}>{renderInline(item)}</li>);
    blocks.push(
      list.type === 'ol' ? (
        <ol key={`list-${key++}`} className="legal-list legal-list-ordered">
          {items}
        </ol>
      ) : (
        <ul key={`list-${key++}`} className="legal-list">
          {items}
        </ul>
      ),
    );
    list = null;
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flushList();
      continue;
    }
    if (line.startsWith('# ')) {
      flushList();
      if (!skippedTitle) {
        skippedTitle = true;
      } else {
        blocks.push(<h2 key={`h-${key++}`}>{renderInline(line.slice(2))}</h2>);
      }
      continue;
    }
    if (line.startsWith('### ')) {
      flushList();
      blocks.push(<h4 key={`h4-${key++}`}>{renderInline(line.slice(4))}</h4>);
      continue;
    }
    if (line.startsWith('## ')) {
      flushList();
      blocks.push(<h3 key={`h3-${key++}`}>{renderInline(line.slice(3))}</h3>);
      continue;
    }
    if (line.startsWith('- ')) {
      if (!list || list.type !== 'ul') {
        flushList();
        list = { type: 'ul', items: [] };
      }
      list.items.push(line.slice(2));
      continue;
    }
    const ordered = line.match(/^\d+\.\s+(.*)$/);
    if (ordered) {
      if (!list || list.type !== 'ol') {
        flushList();
        list = { type: 'ol', items: [] };
      }
      list.items.push(ordered[1]);
      continue;
    }
    flushList();
    blocks.push(<p key={`p-${key++}`}>{renderInline(line)}</p>);
  }
  flushList();

  return <div className="legal-content">{blocks}</div>;
}
