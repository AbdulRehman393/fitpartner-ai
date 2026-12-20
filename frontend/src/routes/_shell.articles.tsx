import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ArticleCard } from "@/components/fitness/ArticleCard";
import { Notice } from "@/components/fitness/Notice";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { articlesQuery } from "@/lib/api/queries";
import { pageHead } from "@/lib/seo";

const searchSchema = z.object({ category: z.string().optional() });

export const Route = createFileRoute("/_shell/articles")({
  validateSearch: searchSchema,
  head: () =>
    pageHead(
      "Articles library",
      "Short, practical reads on training, nutrition, recovery and getting started with exercise.",
    ),
  component: ArticlesPage,
});

function ArticlesPage() {
  const { category } = Route.useSearch();
  const navigate = Route.useNavigate();
  const articles = useQuery(articlesQuery);

  const all = articles.data ?? [];
  const categories = Array.from(new Set(all.map((article) => article.category))).sort();
  const shown = category ? all.filter((article) => article.category === category) : all;

  const setCategory = (next: string | undefined) =>
    navigate({ to: ".", search: (prev) => ({ ...prev, category: next }), replace: true });

  return (
    <>
      <PageHeader
        title="Articles library"
        description="Short reads to help you train smarter, eat well and recover."
      />

      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
        <Button
          size="sm"
          variant={category ? "secondary" : "default"}
          className="rounded-full"
          aria-pressed={!category}
          onClick={() => setCategory(undefined)}
        >
          All
        </Button>
        {categories.map((name) => (
          <Button
            key={name}
            size="sm"
            variant={category === name ? "default" : "secondary"}
            className="rounded-full"
            aria-pressed={category === name}
            onClick={() => setCategory(name)}
          >
            {name}
          </Button>
        ))}
      </div>

      {articles.isError ? (
        <Notice tone="warning" title="Articles could not be loaded">
          Please try again in a moment.
        </Notice>
      ) : !articles.data ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-56 rounded-2xl" />
          <Skeleton className="h-56 rounded-2xl" />
          <Skeleton className="h-56 rounded-2xl" />
        </div>
      ) : shown.length === 0 ? (
        <Notice title="No articles in this topic yet" />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((article) => (
            <li key={article.id}>
              <ArticleCard article={article} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
