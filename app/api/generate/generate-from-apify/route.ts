import { NextResponse } from "next/server";

type Section = {
  id: string;
  role?: string;
  text_sample?: string;
  elements?: any[];
};

export async function POST(req: Request) {
  try {
    const { datasetUrl, brand, tone } = await req.json();

    if (!datasetUrl) {
      return NextResponse.json({ error: "datasetUrl is required" }, { status: 400 });
    }

    // 1) Apifyデータ取得
    const apifyRes = await fetch(datasetUrl, { cache: "no-store" });
    if (!apifyRes.ok) throw new Error(`Apify fetch failed: ${apifyRes.statusText}`);
    const items = await apifyRes.json();

    const data = Array.isArray(items) ? items[0] : items;
    const sections: Section[] = data.sections || [];
    const images: string[] = data.imageUrls || [];
    const meta = data.meta || {};
    const summary = data.summary || {};
    const ctas = data.ctaElements || [];

    const outline = sections
      .slice(0, 20)
      .map((s, i) => `${i + 1}. [${s.role || "content"}] ${s.text_sample || ""}`.slice(0, 140))
      .join("\n");

    const brandGuideline = `
- ブランド: ${brand || "（未指定）"}
- トーン: ${tone || "信頼感・わかりやすさ重視"}
- 配色: 既存LPに近いが、可読性優先
- レイアウト: Hero・実績・特徴・料金・FAQ・CTA を1ページ内に構成
`;

    const fullPrompt = `
あなたはプロのフロントエンドエンジニアです。
下記のLP構造を参考に、完全なHTML（head+style+body）を生成してください。
- CSSは <style> 内に書く（外部ファイルなし）
- スマホ優先のレスポンシブ対応
- 日本語テキストを自然に生成
- セマンティックなタグを使用
- 最後に強いCTAボタンを設置

【メタ情報】
title: ${meta.title || ""}
description: ${meta.description || ""}

【セクション概要】
${outline}

【画像候補】
${images.slice(0, 6).join("\n")}

【ブランド指針】
${brandGuideline}

出力は1つのHTMLとして返してください。
    `.trim();

    // 2) OpenAI呼び出し
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: fullPrompt }],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`OpenAI API error: ${response.status} ${errText}`);
    }

    const dataAI = await response.json();
    const html = dataAI.choices?.[0]?.message?.content || "";

    return NextResponse.json({ html }, {
      headers: { "Access-Control-Allow-Origin": "*" }
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}