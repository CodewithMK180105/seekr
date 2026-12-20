'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Copy, Layers, ScanText, Compass, ListFilter, type LucideIcon } from 'lucide-react';
import type { SearchMode } from '@seekr/types';

interface Choice<T> {
  value: T;
  label: string;
  icon?: LucideIcon;
  detail?: string;
}

export const modes: Choice<SearchMode>[] = [
  { value: 'HYBRID', label: 'Hybrid', icon: Layers, detail: 'Balance meaning and keywords' },
  { value: 'SEMANTIC', label: 'Semantic', icon: Compass, detail: 'Find related ideas and concepts' },
  { value: 'KEYWORD', label: 'Keyword', icon: ScanText, detail: 'Match the words you enter' },
];

export function Picker<T extends string>({ label, value, options, onChange, align = 'left' }: {
  label: string;
  value: T;
  options: Choice<T>[];
  onChange: (value: T) => void;
  align?: 'right' | 'left';
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const [above, setAbove] = useState(false);
  const selected = Math.max(0, options.findIndex(o => o.value === value));
  const Icon = options[selected].icon ?? ListFilter;
  const open = index !== null;
  const close = () => {
    setIndex(null);
    trigger.current?.focus();
  };
  const show = () => {
    const bounds = trigger.current!.getBoundingClientRect();
    setAbove(innerHeight - bounds.bottom < 232 && bounds.top > 232);
    setIndex(selected);
  };
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setIndex(null);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);
  useEffect(() => {
    if (index !== null) root.current?.querySelectorAll<HTMLButtonElement>('[role=option]')[index]?.focus();
  }, [index]);

  return <div ref={root} className={'picker ' + align}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setIndex(null); }}
    onKeyDown={e => {
      if (e.key === 'Escape' && open) { e.preventDefault(); close(); return; }
      if (!['ArrowDown','ArrowUp','Home','End'].includes(e.key)) return;
      e.preventDefault();
      if (index === null) return show();
      const n = options.length;
      setIndex(e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 :
        (index + (e.key === 'ArrowDown' ? 1 : -1) + n) % n);
    }}>
    <button type="button" ref={trigger} className="picker-trigger" aria-haspopup="listbox"
      aria-expanded={open} aria-controls={open ? id : undefined} aria-label={label + ', ' + options[selected].label}
      onClick={() => open ? close() : show()}>
      <Icon size={16}/><b>{options[selected].label}</b><ChevronDown size={14}/>
    </button>
    {open && <div className={'choices' + (above ? ' above' : '')} role="listbox" aria-label={label} id={id}>
      {options.map(({value: key,label: name,icon: Glyph,detail}, i) =>
        <button type="button" key={key} role="option" aria-selected={selected===i}
          tabIndex={-1} onFocus={() => setIndex(i)} onClick={() => {onChange(key);close();}}>
          {Glyph && <Glyph size={18}/>}
          <div>{name}{detail && <small>{detail}</small>}</div>
          {selected===i && <Check size={16}/>}
        </button>)}
    </div>}
  </div>;
}

export function Reading({label, variant='results'}: {
  label: string;
  variant?: 'results' | 'inline' | 'answer';
}) {
  return <div role="status" className={'reading ' + variant}>
    <div className="reading-title"><i className="wave-mark" aria-hidden="true"/>{label}</div>
    {variant!=='inline' && Array.from({length:variant==='results'?3:1}, (_,i)=>
      <div key={i} className="ghost-lines" aria-hidden="true"><i/><i/><i/><i/></div>)}
  </div>;
}

export function CopyText({ label, getText }: {label:string;getText:()=>string}) {
  const [copied,setCopied] = useState(false);
  useEffect(()=>{
    if (!copied) return;
    const timer = setTimeout(()=>setCopied(false),1800);
    return ()=>clearTimeout(timer);
  },[copied]);
  return <button type="button" className="copy-text" aria-live="polite" onClick={async()=>{
    const text=getText();
    try { await navigator.clipboard.writeText(text); setCopied(true); }
    catch { window.prompt(label,text); }
  }}>{copied?<Check size={15}/>:<Copy size={15}/>}{copied?'Copied':label}</button>;
}
