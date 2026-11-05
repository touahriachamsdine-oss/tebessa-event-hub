'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Bot, Loader2, MessageCircle, Send, Sparkles, X } from 'lucide-react';

type ChatRole = 'user' | 'assistant';

interface ChatMessage {
  role: ChatRole;
  content: string;
}

const MAX_INPUT = 2000;

export function IdeaChatbot({ plain = false }: { plain?: boolean }) {
  const t = useTranslations('IdeaChat');
  const locale = useLocale();
  const pathname = usePathname();

  const startupId = useMemo(() => {
    const match = (pathname ?? '').match(/^\/startup\/([^/]+)/);
    return match?.[1] ?? undefined;
  }, [pathname]);

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const previousStartupId = useRef(startupId);

  useEffect(() => {
    if (previousStartupId.current === startupId) return;
    previousStartupId.current = startupId;
    setMessages([]);
    setError(null);
    setOpen(false);
  }, [startupId]);

  useEffect(() => {
    if (!open) return;
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, busy, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 120);
    return () => window.clearTimeout(timer);
  }, [open]);

  const starters = startupId
    ? [t('starters.problem'), t('starters.mvp'), t('starters.algeria'), t('starters.team')]
    : [t('startersGeneral.field'), t('startersGeneral.validate'), t('startersGeneral.mvp'), t('startersGeneral.support')];

  const send = async (raw: string) => {
    const content = raw.trim();
    if (!content || busy) return;

    const history = [...messages, { role: 'user' as const, content }];
    setMessages(history);
    setInput('');
    setBusy(true);
    setError(null);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: history.slice(-12),
          startupId,
          locale
        })
      });

      if (!response.ok) {
        throw new Error(`request_failed_${response.status}`);
      }

      setMessages((current) => [...current, { role: 'assistant', content: '' }]);

      const reader = response.body?.getReader();
      if (!reader) throw new Error('no_stream');

      const decoder = new TextDecoder();
      let answer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        setMessages((current) => {
          const next = [...current];
          const last = next[next.length - 1];
          if (last?.role === 'assistant') {
            next[next.length - 1] = { role: 'assistant', content: answer };
          }
          return next;
        });
      }

      const finalAnswer = answer.trim();
      if (!finalAnswer) {
        setMessages((current) => current.filter((message) => message.content.trim().length > 0));
        setError(t('emptyAnswer'));
      }
    } catch {
      setMessages((current) =>
        current.filter((message, index) => {
          const isLast = index === current.length - 1;
          return !(isLast && message.role === 'assistant' && !message.content.trim());
        })
      );
      setError(t('error'));
    } finally {
      setBusy(false);
    }
  };

  const sendRef = useRef(send);

  useEffect(() => {
    sendRef.current = send;
  }, [send]);

  useEffect(() => {
    const onAsk = (event: Event) => {
      const prompt = (event as CustomEvent<{ prompt?: string }>).detail?.prompt;
      if (!prompt) return;
      setOpen(true);
      void sendRef.current(prompt);
    };
    window.addEventListener('startup-hub:ask', onAsk);
    return () => window.removeEventListener('startup-hub:ask', onAsk);
  }, []);

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <section
          role="dialog"
          aria-label={t('title')}
          className={`flex h-[min(72vh,560px)] w-[min(92vw,380px)] flex-col overflow-hidden rounded-2xl bg-paper text-ink ${
            plain ? '' : 'border border-line shadow-2xl'
          }`}
        >
          <header
            className={`flex items-start gap-3 px-4 py-3 ${
              plain ? '' : 'border-b border-line/60'
            }`}
          >
            {!plain && (
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-signal/10 text-signal">
                <Bot size={18} aria-hidden />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold leading-5">{t('title')}</h2>
              <p className="mt-0.5 text-xs leading-4 text-ink/55">
                {startupId ? t('subtitle') : t('subtitleGeneral')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t('close')}
              className="ring-focus -mr-1 mt-0.5 rounded-full p-1 text-ink/50 hover:text-ink"
            >
              {plain ? (
                <span className="px-1 text-xs font-medium">{t('close')}</span>
              ) : (
                <X size={16} aria-hidden />
              )}
            </button>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-4">
            {messages.length === 0 ? (
              <div className="space-y-4">
                <div className="flex items-start gap-2.5">
                  {!plain && (
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-signal/10 text-signal">
                      <Sparkles size={14} aria-hidden />
                    </span>
                  )}
                  <p
                    dir="auto"
                    className={`rounded-2xl rounded-tl-sm bg-surface px-3 py-2 text-sm leading-6 text-ink/85 ${
                      plain ? '' : 'border border-line/60'
                    }`}
                  >
                    {startupId ? t('greeting') : t('greetingGeneral')}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {starters.map((starter) => (
                    <button
                      key={starter}
                      type="button"
                      onClick={() => send(starter)}
                      className={`ring-focus rounded-xl bg-surface px-3 py-2 text-left text-xs leading-5 text-ink/70 transition-colors hover:text-ink ${
                        plain ? '' : 'border border-line/60 hover:border-signal/50'
                      }`}
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map((message, index) => (
                  <div
                    key={`${message.role}-${index}`}
                    className={message.role === 'user' ? 'flex justify-end' : 'flex justify-start'}
                  >
                    <p
                      dir="auto"
                      className={
                        message.role === 'user'
                          ? 'max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tr-sm bg-signal px-3 py-2 text-sm leading-6 text-paper'
                          : `max-w-[90%] whitespace-pre-wrap rounded-2xl rounded-tl-sm bg-surface px-3 py-2 text-sm leading-6 text-ink/85 ${
                              plain ? '' : 'border border-line/60'
                            }`
                      }
                    >
                      {message.content || (busy && index === messages.length - 1 ? t('thinking') : '')}
                    </p>
                  </div>
                ))}
                <div ref={endRef} />
              </div>
            )}

            {error && (
              <p
                role="alert"
                className={`mt-3 rounded-lg bg-destructive/5 px-3 py-2 text-xs leading-5 text-destructive ${
                  plain ? '' : 'border border-destructive/30'
                }`}
              >
                {error}
              </p>
            )}
          </div>

          <div className={`p-3 ${plain ? '' : 'border-t border-line/60'}`}>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void send(input);
              }}
              className="flex items-end gap-2"
            >
              <textarea
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value.slice(0, MAX_INPUT))}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    void send(input);
                  }
                }}
                rows={1}
                placeholder={t('placeholder')}
                aria-label={t('placeholder')}
                disabled={busy}
                className={`ring-focus max-h-28 min-h-[40px] flex-1 resize-none rounded-xl bg-surface px-3 py-2 text-sm leading-5 text-ink placeholder:text-ink/40 disabled:opacity-60 ${
                  plain ? '' : 'border border-line/70'
                }`}
              />
              <button
                type="submit"
                disabled={busy || input.trim().length === 0}
                aria-label={t('send')}
                className={`ring-focus flex h-10 shrink-0 items-center justify-center rounded-xl bg-signal text-paper transition-opacity disabled:cursor-not-allowed disabled:opacity-40 ${
                  plain ? 'px-3 text-sm font-medium' : 'w-10'
                }`}
              >
                {plain ? (
                  busy ? (
                    '…'
                  ) : (
                    t('send')
                  )
                ) : busy ? (
                  <Loader2 size={17} className="animate-spin" aria-hidden />
                ) : (
                  <Send size={17} aria-hidden />
                )}
              </button>
            </form>
            <p className="mt-2 text-[11px] leading-4 text-ink/40">{t('disclaimer')}</p>
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? t('close') : t('open')}
        aria-expanded={open}
        className={`ring-focus flex items-center rounded-full bg-signal px-4 py-3 text-paper transition-colors hover:bg-signal/90 ${
          plain
            ? ''
            : 'gap-2 shadow-lg transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:scale-100'
        }`}
      >
        {!plain && (open ? <X size={18} aria-hidden /> : <MessageCircle size={18} aria-hidden />)}
        <span className="text-sm font-medium">{open ? t('close') : t('shortTitle')}</span>
      </button>
    </div>
  );
}
