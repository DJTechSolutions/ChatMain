import ky from "ky";
import dotenv from "dotenv";
dotenv.config();

const endpoint = process.env.AZURE_OPENAI_ENDPOINT!;
const key = process.env.AZURE_OPENAI_API_KEY!;
const deployment = process.env.AZURE_OPENAI_DEPLOYMENT!;

type Msg = { role: "system" | "user" | "assistant"; content: string };
type QA = { q: string; a: string };

export async function chatCompletion(messages: Msg[], kb: QA[]) {
  const systemPreamble: Msg[] = [
    {
      role: "system",
      content:
        "You are a helpful assistant. Use the provided knowledge base as primary source. If the answer isn't in it, say you don't know or provide a general response clearly marked.",
    },
    {
      role: "system",
      content:
        `Knowledge base:\n` +
        kb
          .map((x, i) => `Q${i + 1}: ${x.q}\nA${i + 1}: ${x.a}`)
          .join("\n\n"),
    },
  ];

  const body = {
    messages: [...systemPreamble, ...messages],
    temperature: 0.2,
    top_p: 0.95
  };

  const res = await ky
    .post(
      `${endpoint}/openai/deployments/${deployment}/chat/completions?api-version=2024-06-01`,
      {
        headers: {
          "Content-Type": "application/json",
          "api-key": key
        },
        json: body
      }
    )
    .json<any>();

  const answer = res?.choices?.[0]?.message?.content ?? "I couldn't generate a response.";
  return { answer };
}
