import { Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Article } from "@/lib/api/types";

export function ArticleCard({ article }: { article: Article }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border bg-card p-5 shadow-card">
      <div className="flex items-center justify-between gap-3">
        <Badge className="rounded-full">{article.category}</Badge>
        <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="size-3.5" aria-hidden="true" />
          {article.readMinutes} min read
        </span>
      </div>
      <h3 className="mt-3 text-lg font-semibold text-foreground">{article.title}</h3>
      <p className="mt-1.5 flex-1 text-sm text-muted-foreground">{article.summary}</p>
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="secondary" className="mt-5 self-start rounded-full">
            Read article
            <span className="sr-only">: {article.title}</span>
          </Button>
        </DialogTrigger>
        <DialogContent className="max-h-[85vh] overflow-y-auto rounded-2xl sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">{article.title}</DialogTitle>
            <DialogDescription>
              {article.category} · {article.readMinutes} min read
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 text-base leading-relaxed text-foreground/90">
            {article.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </article>
  );
}
