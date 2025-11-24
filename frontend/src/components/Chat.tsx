import { useEffect, useRef, useState } from "react";
import { Box, Stack, TextField, IconButton } from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import MessageBubble from "./MessageBubble";

type Msg = { role: "user" | "assistant"; content: string };
type QA = { q: string; a: string };

export default function Chat({ kb }: { kb: QA[] }) {
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", content: "Hi! Ask me anything." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollerRef.current?.scrollTo({
      top: scrollerRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text) return;
    setInput("");
    const next = [...messages, { role: "user", content: text }];
    setMessages(next);
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next,
          kb, // pass KB to backend for grounding
        }),
      });
      const data = await res.json();
      setMessages([...next, { role: "assistant", content: data.answer }]);
    } catch (e) {
      setMessages([
        ...next,
        {
          role: "assistant",
          content: "Sorry, I ran into an error. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Box
        ref={scrollerRef}
        sx={{
          maxHeight: 400,
          overflowY: "auto",
          borderRadius: 1,
          border: "1px solid",
          borderColor: "divider",
          p: 1,
          mb: 1,
        }}
      >
        <Stack spacing={1}>
          {messages.map((m, i) => (
            <MessageBubble key={i} role={m.role} content={m.content} />
          ))}
          {loading && <MessageBubble role="assistant" content="Thinking..." />}
        </Stack>
      </Box>

      <Stack direction="row" spacing={1}>
        <TextField
          fullWidth
          size="small"
          placeholder="Type your question…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
        />
        <IconButton color="primary" onClick={handleSend} aria-label="send">
          <SendIcon />
        </IconButton>
      </Stack>
    </Box>
  );
}
