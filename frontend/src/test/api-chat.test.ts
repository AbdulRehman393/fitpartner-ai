import { afterEach, describe, expect, it, vi } from "vitest";
import { chatService } from "@/lib/api/services";

describe("RAG chat service", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sends the latest user question to the backend and maps its answer and sources", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          answer: "Start with a gentle warm-up.",
          sources: [{ title: "Warm-up guide", source: "fitness-guide", similarity: 0.82 }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await chatService.send([
      { id: "welcome", role: "assistant", content: "Hello" },
      { id: "question", role: "user", content: "How do I warm up?" },
    ]);

    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/rag/chat",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ question: "How do I warm up?" }),
      }),
    );
    expect(response).toMatchObject({
      role: "assistant",
      content: "Start with a gentle warm-up.",
      sources: [{ title: "Warm-up guide", source: "fitness-guide" }],
    });
  });

  it("allows a short greeting to reach the backend", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        new Response(
          JSON.stringify({ answer: "Hi! What would you like help with?", sources: [] }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      );
    vi.stubGlobal("fetch", fetchMock);

    const response = await chatService.send([{ id: "question", role: "user", content: "Hi" }]);

    expect(fetchMock).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/rag/chat",
      expect.objectContaining({ body: JSON.stringify({ question: "Hi" }) }),
    );
    expect(response.content).toBe("Hi! What would you like help with?");
  });

  it("rejects an empty message", async () => {
    await expect(
      chatService.send([{ id: "question", role: "user", content: "   " }]),
    ).rejects.toThrow("Enter a message.");
  });
});
