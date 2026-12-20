import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { SendHorizontal } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ChatBubble } from "@/components/fitness/ChatBubble";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { chatService, newMessageId } from "@/lib/api/services";
import type { ChatMessage } from "@/lib/api/types";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_shell/chat")({
  head: () =>
    pageHead(
      "AI fitness coach",
      "Ask the FitPartner AI coach about workouts, nutrition, recovery and exercise safety.",
    ),
  component: ChatPage,
});

const WELCOME: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I'm your FitPartner coach. Ask me about workouts, protein, calories, hydration, recovery or exercising safely.",
};

const SUGGESTIONS = [
  "How much protein do I need?",
  "What workout should I start with?",
  "Is it safe to exercise while pregnant?",
  "How do I recover faster?",
];

function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const reply = useMutation({
    mutationFn: chatService.send,
    onSuccess: (message) => setMessages((current) => [...current, message]),
    onError: (error) =>
      setMessages((current) => [
        ...current,
        {
          id: newMessageId(),
          role: "assistant",
          content: `The coach could not respond: ${error.message}`,
        },
      ]),
  });

  useEffect(() => {
    if (messages.length > 1) endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [messages.length, reply.isPending]);

  const send = (text: string) => {
    const content = text.trim().slice(0, 1000);
    if (!content || reply.isPending) return;
    const next: ChatMessage[] = [...messages, { id: newMessageId(), role: "user", content }];
    setMessages(next);
    setDraft("");
    reply.mutate(next);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    send(draft);
  };

  return (
    <>
      <PageHeader
        title="AI fitness coach"
        description="Quick answers about training, nutrition and safety."
      />

      <p className="mb-4 text-sm text-muted-foreground">
        Answers are grounded in the FitPartner knowledge base. Relevant sources are shown with each
        reply.
      </p>

      <section
        aria-label="Conversation"
        className="flex h-[min(34rem,calc(100dvh-20rem))] min-h-80 flex-col rounded-2xl border bg-card/50 shadow-card"
      >
        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          <ul className="space-y-4" aria-live="polite">
            {messages.map((message) => (
              <ChatBubble key={message.id} message={message} />
            ))}
            {reply.isPending && (
              <li className="pl-10 text-sm text-muted-foreground" role="status">
                Coach is typing…
              </li>
            )}
          </ul>
          <div ref={endRef} />
        </div>

        <div className="border-t p-3 md:p-4">
          <div className="mb-3 flex flex-wrap gap-2">
            {SUGGESTIONS.map((suggestion) => (
              <Button
                key={suggestion}
                type="button"
                size="sm"
                variant="secondary"
                className="h-auto rounded-full px-3 py-1.5 text-left whitespace-normal"
                disabled={reply.isPending}
                onClick={() => send(suggestion)}
              >
                {suggestion}
              </Button>
            ))}
          </div>
          <form onSubmit={onSubmit} className="flex gap-2">
            <Label htmlFor="chat-input" className="sr-only">
              Your message
            </Label>
            <Input
              id="chat-input"
              value={draft}
              minLength={1}
              maxLength={1000}
              autoComplete="off"
              placeholder="Ask a fitness question"
              className="h-12 min-w-0 flex-1 rounded-full bg-background px-5 text-base"
              onChange={(event) => setDraft(event.target.value)}
            />
            <Button
              type="submit"
              size="icon"
              className="size-12 shrink-0 rounded-full"
              disabled={!draft.trim() || reply.isPending}
              aria-label="Send message"
            >
              <SendHorizontal aria-hidden="true" />
            </Button>
          </form>
        </div>
      </section>

      <p className="mt-4 text-xs text-muted-foreground">
        The coach gives general fitness information and cannot diagnose or treat medical conditions.
      </p>
    </>
  );
}
