const OLLAMA_HOST = process.env.OLLAMA_HOST || "http://localhost:11434";
const MODEL = "functiongemma";

const TOOLS = [{
  type: "function",
  function: {
    name: "search_hotels",
    description: "Get all the hotels of a city.",
    parameters: {
      type: "object",
      properties: {
        city: { type: "string", description: "The name of the city" },
      },
      required: ["city"],
    },
  },
}, {
  type: "function",
  function: {
    name: "book_hotel",
    description: "book the hotel.",
    parameters: {
      type: "object",
      properties: {
        city: { type: "string", description: "book the hotel" },
      },
      required: ["hotel_Id", "rooms"],
    },
  },
}];

interface Message {
  role: string;
  content: string;
  tool_calls?: {
    function: { name: string; arguments: Record<string, string> };
  }[];
}

interface ChatResponse {
  message: Message;
}

async function chat(messages: Message[]): Promise<ChatResponse> {
  const response = await fetch(`${OLLAMA_HOST}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODEL, messages, TOOLS, stream: false }),
  });

  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status} ${await response.text()}`);
  }

  return response.json();
}

const searchHotels = async (city: String) => {
  const res = await fetch(
    `http://localhost:3000/api/search/hotels?city=${city}`,
  );
  return JSON.stringify(await res.json());
};

const bookHotel = async (hotelId: String, rooms: String) => {
  const res = await fetch("http://localhost:3000", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ hotelId, rooms }),
  });
  return JSON.stringify(res.json);
};

const toolsFns: Record<string, (x: string) => Promise<string>> = {
  "search_hotels": searchHotels,
  "book_hotel": bookHotel,
};

async function main() {
  const messages: Message[] = [];

  while (1) {
    const message = prompt(">>> ");
    messages.push({ role: "user", content: message! });

    const response = await chat(messages);

    if (response.message.tool_calls?.length) {
      const tool = response.message.tool_calls[0];
      const fn = toolsFns[tool.function.name];
      const args = tool.function.arguments;

      const result = await fn(args.city);

      messages.push(response.message);
      console.log(response);

      messages.push({ role: "tool", content: result });
      const final = await chat(messages);
      console.log(final);

      console.log("<<< ", final.message.content);
    } else {
      console.log("Response:", response.message.content);
    }
  }
}

main().catch(console.error);
