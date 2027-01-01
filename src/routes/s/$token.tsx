import { createFileRoute, Link } from "@tanstack/react-router";
import { loadShared } from "@/lib/pages.functions";
import { asBlocks, collectText } from "@/lib/pages";

export const Route = createFileRoute("/s/$token")({
  loader: async ({ params }) => loadShared({ data: { token: params.token } }),
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData?.page ? `${loaderData.page.title} · Motion` : "Not shared · Motion" }],
  }),
  component: SharedPageView,
});

function SharedPageView() {
  const { page } = Route.useLoaderData();
  if (!page) {
    return (
      <main className="mx-auto max-w-xl px-6 py-24 text-ink">
        <h1 className="font-serif text-4xl text-balance">This page is not shared</h1>
        <p className="mt-3 text-muted">The link may have been turned off, or the page is in the trash.</p>
        <Link to="/" search={{ page: undefined, view: "page" }} className="mt-6 inline-flex h-11 items-center text-sm text-copper-deep">
          Open Motion
        </Link>
      </main>
    );
  }
  return (
    <main className="min-h-dvh bg-paper text-ink">
      <article className="mx-auto max-w-2xl px-6 py-12">
        <p className="text-xs tracking-wide text-muted">Read only</p>
        <h1 className="mt-2 font-serif text-5xl text-balance">{page.title}</h1>
        {page.properties.length ? (
          <dl className="mt-6 grid gap-2">
            {page.properties.map((property) => (
              <div key={property.id} className="grid grid-cols-[8rem_minmax(0,1fr)] gap-3 text-sm">
                <dt className="text-muted">{property.name}</dt>
                <dd>{property.value || "Empty"}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        <div className="mt-8 flex flex-col gap-4 text-lg leading-relaxed">
          {asBlocks(page.content).map((block, index) => (
            <SharedBlock key={index} block={block} />
          ))}
        </div>
      </article>
    </main>
  );
}

function SharedBlock({ block }: { block: unknown }) {
  if (!block || typeof block !== "object" || Array.isArray(block)) return null;
  const record = block as Record<string, unknown>;
  const props =
    record.props && typeof record.props === "object" && !Array.isArray(record.props)
      ? (record.props as Record<string, unknown>)
      : {};
  const text = collectText({ ...record, children: undefined }).join(" ").trim();
  if (record.type === "heading") {
    return <h2 className="font-serif text-3xl text-balance">{text}</h2>;
  }
  if (record.type === "quote") return <blockquote className="border-l-2 border-copper pl-4 italic">{text}</blockquote>;
  if (record.type === "codeBlock") {
    return <pre className="overflow-x-auto rounded-md bg-paper-2 p-4 font-mono text-sm">{text}</pre>;
  }
  if (record.type === "checkListItem") {
    return <p>{props.checked === true ? "☑" : "☐"} {text}</p>;
  }
  if (record.type === "bulletListItem" || record.type === "numberedListItem") return <p>• {text}</p>;
  if (record.type === "subpage") {
    const title = typeof props.title === "string" ? props.title : text || "Subpage";
    return <p className="rounded-md border border-line px-3 py-2 text-base">Page · {title}</p>;
  }
  if (!text) return null;
  return <p className="text-pretty">{text}</p>;
}
