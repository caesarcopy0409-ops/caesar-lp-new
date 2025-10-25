"use client";
import { useState } from "react";

export default function Home() {
  // --- 状態管理 ---
  const [prompt, setPrompt] = useState("");
  const [output, setOutput] = useState("");
  const [type, setType] = useState("text");

  // --- AI生成処理 ---
  const handleGenerate = async () => {
    if (!prompt) {
      alert("プロンプトを入力してください。");
      return;
    }

    setOutput("生成中です…⏳");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt:
            type === "code"
              ? `次の内容を${type}として出力してください。出力はマークダウン形式のコードブロックで：${prompt}`
              : prompt,
        }),
      });

      if (!response.ok) throw new Error("生成に失敗しました。");

      const data = await response.json();
      setOutput(data.result);
    } catch (err) {
      console.error(err);
      setOutput("⚠️ エラーが発生しました。もう一度お試しください。");
    }
  };

  // --- UI ---
  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-blue-50 to-white p-10">
      <h1 className="text-3xl font-bold mb-6">
        🚀 Caesar Copy LP Generator
      </h1>

      {/* 出力タイプ選択 */}
      <select
        className="border border-gray-400 rounded px-3 py-2 mb-3"
        value={type}
        onChange={(e) => setType(e.target.value)}
      >
        <option value="text">文章出力</option>
        <option value="code">コード出力</option>
      </select>

      {/* 入力欄 */}
      <textarea
        className="w-96 h-32 p-3 text-black rounded mb-4 border"
        placeholder="例：Reactでモーダルを作るコードを書いて"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
      />

      {/* 生成ボタン */}
      <button
        onClick={handleGenerate}
        className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition"
      >
        生成する
      </button>

      {/* 出力結果 */}
      <div className="mt-6 bg-gray-100 text-black p-4 rounded w-[500px] text-left whitespace-pre-wrap break-words">
        {output || "ここに結果が表示されます"}
      </div>
    </main>
  );
}