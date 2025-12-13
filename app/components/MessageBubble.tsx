"use client";
type x = {
  own: string;
  content: string;
};

export default function MessageBubble({ own, content }: x) {
  return (
    <div className={`flex ${own ? "justify-end" : "justify-start"}`}>
      <div
        className={`px-3 py-2 rounded-xl max-w-xs ${
          own ? "bg-blue-500 text-white" : "bg-stone-400"
        }`}
      >
        {content}
      </div>
    </div>
  );
}
