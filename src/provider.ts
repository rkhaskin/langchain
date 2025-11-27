type Provider = "openai" | "gemini" | "groq";

/*
output passed to user
*/
type HelloOutput = {
  ok: true;
  provider: Provider;
  model: string;
  message: string;
};

/*
https://ai.google.dev/api#response-body-structure
*/
type GeminiGenerateContent = {
  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
};

async function helloGemini(): Promise<HelloOutput> {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) throw new Error("Google api key is missing or invalid");

  const model = "gemini-2.5-flash-lite";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: "Say short Hello",
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini ${response.status}: ${await response.text()}`);
  }

  const json = (await response.json()) as GeminiGenerateContent;
  const text =
    json.candidates?.[0]?.content?.parts?.[0]?.text ?? "Default hello";

  return {
    ok: true,
    provider: "gemini",
    model,
    message: String(text).trim(),
  };
}

/*
https://platform.openai.com/docs/api-reference/chat/create
*/
type OpenAiChatCompletion = {
  choices?: Array<{ message?: { content?: String } }>;
};

/*
groq is compatible with openAi chat completion
*/
async function helloGroq(): Promise<HelloOutput> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("Groq api key is missing or invalid");

  const model = "llama-3.1-8b-instant";
  const url = `https://api.groq.com/openai/v1/chat/completions`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "user",
          content: "Say a short hello",
        },
      ],
      temperature: 0,
    }),
  });

  if (!response.ok) {
    throw new Error(`Groq ${response.status}: ${await response.text()}`);
  }

  const json = (await response.json()) as OpenAiChatCompletion;
  const content = json.choices?.[0]?.message?.content ?? "Hello as default";

  return {
    ok: true,
    provider: "groq",
    model,
    message: String(content).trim(),
  };
}

async function helloOpenAI(): Promise<HelloOutput> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("Open AI api key is missing or invalid");

  const model = "gpt-5-mini-2025-08-07";
  const url = `https://api.openai.com/v1/chat/completions`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "user",
          content: "Say a short hello",
        },
      ],
      temperature: 1,
    }),
  });

  if (!response.ok) {
    throw new Error(`Open AI ${response.status}: ${await response.text()}`);
  }

  const json = (await response.json()) as OpenAiChatCompletion;
  const content = json.choices?.[0]?.message?.content ?? "Hello as default";

  return {
    ok: true,
    provider: "openai",
    model,
    message: String(content).trim(),
  };
}

export async function selectHello(): Promise<HelloOutput> {
  const provider = (process.env.PROVIDER || "gemini").toLowerCase();
  if (provider === "gemini") return helloGemini();
  else if (provider === "groq") return helloGroq();
  else if (provider === "openai") return helloOpenAI();

  throw new Error(`Provider is not supported ${provider}`);
}
