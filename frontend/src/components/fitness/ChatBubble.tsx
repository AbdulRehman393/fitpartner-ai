import { Bot, User } from "lucide-react";
import type { ChatMessage } from "@/lib/api/types";
import { cn } from "@/lib/utils";

export function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  return (
    <li className={cn("flex items-end gap-2.5", isUser && "flex-row-reverse")}>
      <span
        aria-hidden="true"
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full",
          isUser ? "bg-secondary text-foreground" : "bg-accent text-primary",
        )}
      >
        {isUser ? <User className="size-4" /> : <Bot className="size-4" />}
      </span>
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[70%]",
          isUser
            ? "rounded-br-md bg-primary text-primary-foreground"
            : "rounded-bl-md border bg-card text-card-foreground",
        )}
      >
        <span className="sr-only">{isUser ? "You said: " : "Coach said: "}</span>
        <p className="whitespace-pre-wrap break-words">{message.content}</p>
        {message.sources && message.sources.length > 0 && (
          <ul
            aria-label="Answer sources"
            className="mt-2 border-t pt-2 text-xs text-muted-foreground"
          >
            {message.sources.map((source, index) => {
              const label = source.title || source.source;
              return label ? <li key={`${label}-${index}`}>{label}</li> : null;
            })}
          </ul>
        )}
      </div>
    </li>
  );
}
