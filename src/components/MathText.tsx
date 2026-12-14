import React, { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    katex?: {
      render: (
        expression: string,
        element: HTMLElement,
        options?: { displayMode?: boolean; throwOnError?: boolean; strict?: boolean }
      ) => void;
    };
  }
}

/**
 * Converts common LaTeX tokens into readable Unicode typography as a graceful fallback
 * if the KaTeX CDN script is offline or still loading.
 */
function latexToUnicode(tex: string): string {
  let out = tex.trim();
  // Fractions: \frac{a}{b} -> (a)/(b)
  for (let i = 0; i < 4; i++) {
    out = out.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)');
  }
  // Vectors: \vec{a} -> a⃗
  out = out.replace(/\\vec\{([^{}]+)\}/g, '$1\u20D7');
  out = out.replace(/\\hat\{([^{}]+)\}/g, '$1\u0302');
  out = out.replace(/\\text\{([^{}]+)\}/g, '$1');
  out = out.replace(/\\operatorname\{([^{}]+)\}/g, '$1');
  out = out.replace(/\\sqrt\{([^{}]+)\}/g, '√($1)');
  out = out.replace(/\\begin\{[a-z*]+\}|\\end\{[a-z*]+\}/g, ' ');
  out = out.replace(/\\\\/g, ' ; ');
  out = out.replace(/&/g, '  ');

  const map: Record<string, string> = {
    '\\int': '∫',
    '\\sum': '∑',
    '\\infty': '∞',
    '\\pi': 'π',
    '\\theta': 'θ',
    '\\alpha': 'α',
    '\\beta': 'β',
    '\\gamma': 'γ',
    '\\lambda': 'λ',
    '\\mu': 'μ',
    '\\Delta': 'Δ',
    '\\le': '≤',
    '\\leq': '≤',
    '\\ge': '≥',
    '\\geq': '≥',
    '\\neq': '≠',
    '\\ne': '≠',
    '\\approx': '≈',
    '\\pm': '±',
    '\\times': '×',
    '\\cdot': '·',
    '\\to': '→',
    '\\rightarrow': '→',
    '\\Rightarrow': '⇒',
    '\\iff': '⇔',
    '\\in': '∈',
    '\\notin': '∉',
    '\\subset': '⊂',
    '\\cup': '∪',
    '\\cap': '∩',
    '\\forall': '∀',
    '\\exists': '∃',
    '\\left': '',
    '\\right': '',
    '\\quad': '  ',
    '\\,': ' ',
    '\\;': ' ',
    '\\!': '',
    '\\sin': 'sin',
    '\\cos': 'cos',
    '\\tan': 'tan',
    '\\cot': 'cot',
    '\\sec': 'sec',
    '\\csc': 'cosec',
    '\\log': 'log',
    '\\ln': 'ln',
    '\\det': 'det',
    '\\lim': 'lim',
  };

  Object.entries(map).forEach(([k, v]) => {
    out = out.split(k).join(v);
  });

  // Superscript common digits
  out = out
    .replace(/\^\{-1\}/g, '⁻¹')
    .replace(/\^2/g, '²')
    .replace(/\^3/g, '³')
    .replace(/\{([^{}]+)\}/g, '$1');

  return out.replace(/\s+/g, ' ').trim();
}

function useKatexReady(): boolean {
  const [ready, setReady] = useState<boolean>(() => typeof window !== 'undefined' && Boolean(window.katex));

  useEffect(() => {
    if (ready) return;
    let attempts = 0;
    const interval = window.setInterval(() => {
      attempts += 1;
      if (window.katex) {
        setReady(true);
        window.clearInterval(interval);
      } else if (attempts >= 40) {
        window.clearInterval(interval);
      }
    }, 150);
    return () => window.clearInterval(interval);
  }, [ready]);

  return ready;
}

interface MathSegmentProps {
  latex: string;
  display?: boolean;
  className?: string;
}

export const MathSegment: React.FC<MathSegmentProps> = ({ latex, display = false, className = '' }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const katexReady = useKatexReady();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (katexReady && window.katex) {
      try {
        window.katex.render(latex, el, {
          displayMode: display,
          throwOnError: false,
          strict: false,
        });
        return;
      } catch {
        // Fall through to clean Unicode fallback
      }
    }
    el.textContent = latexToUnicode(latex);
  }, [latex, display, katexReady]);

  if (display) {
    return (
      <span
        ref={ref}
        className={`block my-2 overflow-x-auto font-serif text-slate-900 ${className}`}
      />
    );
  }

  return (
    <span
      ref={ref}
      className={`inline-block align-baseline font-serif text-slate-900 ${className}`}
    />
  );
};

interface MathTextProps {
  text: string;
  className?: string;
}

/**
 * Parses mixed prose containing inline `$...$` and display `$$...$$` LaTeX expressions
 * and renders each math chunk via KaTeX with automatic Unicode fallback.
 */
export const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  const parts: Array<{ type: 'text' | 'inline' | 'display'; value: string }> = [];
  const regex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('$$') && token.endsWith('$$')) {
      parts.push({ type: 'display', value: token.slice(2, -2).trim() });
    } else {
      parts.push({ type: 'inline', value: token.slice(1, -1).trim() });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.type === 'display') {
          return <MathSegment key={idx} latex={part.value} display />;
        }
        if (part.type === 'inline') {
          return <MathSegment key={idx} latex={part.value} />;
        }
        return <React.Fragment key={idx}>{part.value}</React.Fragment>;
      })}
    </span>
  );
};
