/*
 * Case study text is MDX: Markdown (with tables) plus a few approved components.
 * It is stored in the database and edited in the browser, so it is never executed:
 * it is parsed to a tree and turned straight into elements. JavaScript (imports,
 * exports, {expressions}) and raw HTML are refused.
 */
import { toJsxRuntime, type Components } from "hast-util-to-jsx-runtime";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { isSafeUrl } from "./content/schema.ts";

/** The components an author may use, with the attributes each one takes. */
export const mdxComponents: Record<string, readonly string[]> = {
  Callout: ["title"],
  Figure: ["src", "alt", "caption"],
};

const processor = unified()
  .use(remarkParse)
  .use(remarkMdx)
  .use(remarkGfm)
  .use(remarkRehype, { passThrough: ["mdxJsxFlowElement", "mdxJsxTextElement"] });

type Node = {
  type: string;
  name?: string | null;
  url?: string;
  value?: unknown;
  attributes?: { type: string; name?: string; value?: unknown }[];
  children?: Node[];
  position?: { start: { line: number } };
};

/** Throws on the first thing an author is not allowed to write. */
function check(node: Node) {
  const at = node.position ? ` (line ${node.position.start.line})` : "";
  const refuse = (what: string) => {
    throw new Error(`${what}${at}`);
  };
  if (node.type === "mdxjsEsm") refuse("import and export are not allowed");
  if (node.type === "mdxFlowExpression" || node.type === "mdxTextExpression") refuse("{expressions} are not allowed. Put braces inside `code`");
  if (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") {
    const name = node.name ?? "";
    if (!Object.hasOwn(mdxComponents, name)) refuse(`<${name}> is not available. Use ${Object.keys(mdxComponents).join(" or ")}`);
    for (const a of node.attributes ?? []) {
      if (a.type !== "mdxJsxAttribute" || typeof a.value !== "string" || !mdxComponents[name].includes(a.name ?? "")) {
        refuse(`<${name}> takes only plain text attributes: ${mdxComponents[name].join(", ")}`);
      }
      if (a.name === "src" && !isSafeUrl(String(a.value))) refuse("That image address is not allowed");
    }
  }
  if ((node.type === "link" || node.type === "image" || node.type === "definition") && !isSafeUrl(node.url ?? "")) {
    refuse("Links must start with https://, mailto:, / or #");
  }
  node.children?.forEach(check);
}

function parse(source: string) {
  const tree = processor.parse(source);
  check(tree as Node);
  return tree;
}

/** Why the text cannot be saved, or null when it is fine. */
export function mdxProblem(source: string): string | null {
  try {
    parse(source);
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : "Could not read this text";
  }
}

export function renderMdx(source: string, components: Partial<Components> & Record<string, unknown>) {
  const tree = processor.runSync(parse(source));
  // The converter asks for an "evaluater" to look up component names. This one only
  // reads the approved list, so nothing the author typed is ever run.
  const refuse = (): never => {
    throw new Error("Code is not run");
  };
  const createEvaluater = () => ({
    evaluateProgram: refuse,
    evaluateExpression: (node: { type: string; name?: string }) =>
      node.type === "Identifier" && node.name && Object.hasOwn(components, node.name) ? components[node.name] : refuse(),
  });
  return toJsxRuntime(tree, { Fragment, jsx, jsxs, components: components as Partial<Components>, createEvaluater });
}
