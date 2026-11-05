'use client';

export function AiPromptExamples({ examples }: { examples: string[] }) {
  return (
    <div className="space-y-1">
      {examples.map((example) => (
        <button
          key={example}
          type="button"
          onClick={() => {
            window.dispatchEvent(
              new CustomEvent('startup-hub:ask', { detail: { prompt: example } })
            );
          }}
          className="ring-focus block w-full py-3 text-start text-sm leading-6 text-ink/75 underline-offset-2 transition-colors hover:text-ink hover:underline"
        >
          {example}
        </button>
      ))}
    </div>
  );
}
