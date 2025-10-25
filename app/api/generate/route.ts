import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: prompt || "Reactでモーダルを作るコードを書いて",
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data = await response.json();
    const result =
      data?.choices?.[0]?.message?.content?.trim() ||
      "⚠️ 生成結果が空でした。もう一度試してください。";

    return NextResponse.json({ result });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      {
        result:
          "⚠️ サーバーエラーが発生しました。OPENAI_API_KEYが正しいか確認してください。",
      },
      { status: 500 }
    );
  }
}