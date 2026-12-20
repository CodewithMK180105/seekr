'use client';

import { useEffect, useRef, useState } from 'react';
import type { SearchMode } from '@seekr/types';
import type { SearchResultItem } from '@/lib/api';
import { Activity, Bookmark, Clock3, History, Keyboard, Menu, PanelLeftClose, PanelLeftOpen,
  Pause, Play, Plus, Search, X, ArrowUpRight, Globe } from 'lucide-react';
import { ThemeToggle } from '../theme/ThemeToggle';

const sections = [
  ['search','Search',Search], ['bookmarks','Saved',Bookmark],
  ['history','History',History], ['telemetry','Analytics',Activity],
] as const;
export type DashboardTab = typeof sections[number][0];
export interface HistoryEntry {
  query: string;
  mode: SearchMode;
  timestamp: string;
  totalResults?: number;
  latencyMs?: number;
}

interface SidebarProps {
  tab: DashboardTab;
  select: (tab: DashboardTab) => void;
  reset: () => void;
  search: (query:string, mode:SearchMode) => void;
  tips: () => void;
  history: HistoryEntry[];
  bookmarks: SearchResultItem[];
  status: string;
  paused: boolean;
  toggleMotion: () => void;
}

export function DashboardSidebar({tab, select, reset, search, tips, history, bookmarks,
  status, paused, toggleMotion}: SidebarProps) {
  const drawer = useRef<HTMLDialogElement>(null);
  const [collapsed,setCollapsed] = useState(false);
  useEffect(()=>{
    try { setCollapsed(localStorage.getItem('seekr-collapse') === 'yes'); } catch {}
    const wide = matchMedia('(min-width: 960px)');
    const close = () => { if(wide.matches) drawer.current?.close(); };
    wide.addEventListener('change',close);
    return ()=>wide.removeEventListener('change',close);
  },[]);
  function toggle() {
    setCollapsed(!collapsed);
    try { localStorage.setItem('seekr-collapse',collapsed?'no':'yes'); } catch {}
  }
  function go(action:()=>void) {
    drawer.current?.close();
    action();
    window.scrollTo(0,0);
  }
  const brand = <button className="brand" aria-label="Seekr home" onClick={()=>go(reset)}>
    <img src="/seekr-icon.png" width="38" height="38" alt=""/><span>Seekr</span>
  </button>;
  const panel = (mobile:boolean) => <>
    <div className="rail-head">{brand}
      {mobile ? <button aria-label="Close sidebar" onClick={()=>drawer.current?.close()}><X size={19}/></button> :
        <button className="fold" title={collapsed?'Expand sidebar':'Collapse sidebar'} onClick={toggle}>
          {collapsed?<PanelLeftOpen size={18}/>:<PanelLeftClose size={18}/>}
        </button>}
    </div>
    <button className="start-query" title="New search" onClick={()=>go(reset)}>
      <Plus size={18}/><span>New search</span>
    </button>
    <nav aria-label="Workspace">
      {sections.map(([key,label,Icon])=><button key={key} title={label} aria-label={label}
        aria-current={tab===key?'page':undefined} onClick={()=>go(()=>select(key))}>
        <Icon size={18}/><span>{label}</span>
        {key==='bookmarks' && bookmarks.length>0 && <small>{bookmarks.length}</small>}
      </button>)}
    </nav>
    <div className="rail-feed">
      <section>
        <h3>Recent searches</h3>
        {history.length ? history.slice(0,4).map(entry=>
          <button key={entry.timestamp} title={entry.query} onClick={()=>go(()=>search(entry.query,entry.mode))}>
            <Clock3 size={15}/><span>{entry.query}</span>
          </button>) : <p>Searches you run will appear here.</p>}
      </section>
      {!!bookmarks.length && <section>
        <h3>Saved sources</h3>
        {bookmarks.slice(0,3).map(item=><a key={item.chunkId} href={item.url} target="_blank" rel="noreferrer" title={item.title}>
          <Globe size={15}/><span>{item.title}</span><ArrowUpRight size={14}/>
        </a>)}
      </section>}
    </div>
    <div className="rail-base">
      <button title="Search tips" onClick={()=>go(tips)}><Keyboard size={18}/><span>Search tips</span></button>
      <div className="connection" title={status}><i data-online={status==='Engine online'}/><span>{status}</span></div>
    </div>
  </>;
  return <>
    <aside className={'rail desktop-rail'+(collapsed?' folded':'')}>{panel(false)}</aside>
    <dialog ref={drawer} className="rail drawer" aria-label="Sidebar"
      onClick={event=>{if(event.target===drawer.current && event.clientX>drawer.current.getBoundingClientRect().right) drawer.current.close()}}>
      {panel(true)}
    </dialog>
    <header className="scene-bar">
      <button className="open-rail" aria-label="Open sidebar" onClick={()=>drawer.current?.showModal()}><Menu size={21}/></button>
      {brand}
      <button className="scene-motion" onClick={toggleMotion} title={paused?'Play background':'Pause background'}>
        {paused?<Play size={15}/>:<Pause size={15}/>}
      </button>
      <ThemeToggle/>
    </header>
  </>;
}
