import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { cn } from '@/utils/cn'

interface CodeBlockProps {
  code: string
  language?: string
  title?: string
  className?: string
  maxHeightClass?: string
}

export function CodeBlock({
  code,
  language = 'yaml',
  title,
  className,
  maxHeightClass = 'max-h-96',
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div
      className={cn(
        'overflow-hidden rounded-lg border border-zinc-800/90 bg-zinc-950',
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-zinc-800/80 bg-zinc-900/60 px-3 py-1.5">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
            {language}
          </span>
          {title ? (
            <span className="font-mono text-xs text-zinc-400">{title}</span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code to clipboard"
          className="inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre
        className={cn(
          'overflow-auto p-3 font-mono text-xs leading-relaxed text-zinc-200',
          maxHeightClass,
        )}
      >
        <code>{code}</code>
      </pre>
    </div>
  )
}
