const OLLAMA_HOST = process.env.OLLAMA_HOST || "http://localhost:11434";
const MODEL = "qwen";

interface Message {
  role: string;
  content: string;
}

interface ChatResponse {
  message: Message;
}

async function chat(messages: Message[]): Promise<ChatResponse> {
  const response = await fetch(`${OLLAMA_HOST}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODEL, messages, stream: false }),
  });

  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status} ${await response.text()}`);
  }

  return response.json();
}

async function main() {
  const firstMessage: Message[] = [{
    role: "user",
    content: "Hello, I am Javed",
  }];

  console.log(">>> " + firstMessage[0].content);
  const firstResponse = await chat(firstMessage);
  console.log("<<< ", firstResponse.message.content);
}

main().catch(console.error);
