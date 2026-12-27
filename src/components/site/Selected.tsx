/** A word held in a design-tool selection box, with its handles and a label underneath. */
export function Selected({ children, tag }: { children: React.ReactNode; tag: string }) {
  return (
    <span className="relative -mx-[0.06em] inline-block bg-brand/10 px-[0.06em] outline-[1.5px] outline-brand outline-solid">
      {children}
      {["-left-1 -top-1", "-right-1 -top-1", "-bottom-1 -left-1", "-bottom-1 -right-1"].map((corner) => (
        <span key={corner} aria-hidden="true" className={`absolute size-[7px] border-[1.5px] border-brand bg-paper ${corner}`} />
      ))}
      {tag && <span aria-hidden="true" className="absolute left-1/2 top-[calc(100%+5px)] z-10 -translate-x-1/2 whitespace-nowrap rounded bg-brand px-1.5 py-0.5 font-mono text-[11px] font-medium leading-4 tracking-normal text-white [h1_&]:top-[calc(100%-7px)] max-sm:[h1_&]:px-1 max-sm:[h1_&]:py-0 max-sm:[h1_&]:text-[9px] max-sm:[h1_&]:leading-[13px]">
        {tag}
      </span>}
    </span>
  );
}

/** Boxes the first whole-word match of `word`; text without it is returned unchanged. */
export function selectWord(text: string, word: string, tag: string) {
  if (!word) return text;
  const at = text.search(new RegExp(`(?<![\\p{L}\\p{N}])${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "u"));
  if (at < 0) return text;
  return <>{text.slice(0, at)}<Selected tag={tag}>{word}</Selected>{text.slice(at + word.length)}</>;
}
