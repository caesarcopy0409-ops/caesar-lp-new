export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-gray-100 to-gray-300 text-gray-800">
      <h1 className="text-5xl font-bold mb-4">🚀 Caesar Copy LP Generator</h1>
      <p className="text-lg mb-6 text-center max-w-xl">
        Apifyで取得したLP構造データをもとに、自動でLPを生成・公開できます。
      </p>
      <button className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition">
        LPを生成する
      </button>
    </main>
  );
}