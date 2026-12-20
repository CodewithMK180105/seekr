'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { SearchMode } from '@seekr/types';
import { Picker, Reading, modes } from '@/components/search/Controls';
import { Lake } from '@/components/layout/Lake';
import {

  DashboardTab,
  HistoryEntry,
} from '@/components/dashboard/DashboardSidebar';
import { DashboardTelemetryView } from '@/components/dashboard/DashboardTelemetryView';
import { SearchResults } from '@/components/search/SearchResults';
import { SearchAnalyticsModal } from '@/components/search/SearchAnalyticsModal';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import {
  executeSearchProgressive,
  fetchSearchAnalytics,
  fetchSystemHealth,
  SearchAnalyticsData,
  SearchResponseData,
  SearchResultItem,
  SystemHealthData,
} from '@/lib/api';
import { Button } from '@/components/ui/button';
import { fetchSuggestions, SuggestionItem } from '@/lib/api';
import { Search, ArrowUp, ArrowUpRight, Bookmark, History, Activity, Trash2, Sparkles, Shuffle, LoaderCircle, Keyboard, X } from 'lucide-react';

const topicSets = [
  ['Why do leaves change color?', 'How do tides work?', 'History of the Silk Road'],
  ['How do solar sails work?', 'The oldest cities', 'Why do we dream?'],
  ['How does GPS work?', 'Volcanic islands', 'Origins of jazz'],
  ['How do bees navigate?', 'Deep ocean life', 'How is glass made?'],
];

const VALID_MODES: SearchMode[] = ['HYBRID', 'SEMANTIC', 'KEYWORD'];
const HISTORY_STORAGE_KEY = 'seekr-dashboard-history';
const BOOKMARKS_STORAGE_KEY = 'seekr-dashboard-bookmarks';

const TAB_LABELS: Record<DashboardTab, string> = {
  search: 'Search Console',
  bookmarks: 'Saved Bookmarks',
  history: 'Query History',
  telemetry: 'Engine Telemetry',
};

function DashboardContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [activeTab, setActiveTab] = useState<DashboardTab>('search');

  const [searchData, setSearchData] = useState<SearchResponseData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);

  const [activeQuery, setActiveQuery] = useState('');
  const [activeMode, setActiveMode] = useState<SearchMode>('HYBRID');
  const [selectedSourceFilter, setSelectedSourceFilter] = useState<string | null>(null);
  const [isAiResponseEnabled, setIsAiResponseEnabled] = useState(false);
  const [progressivePhase, setProgressivePhase] = useState<{ phase: string; message: string } | null>(null);

  const [health, setHealth] = useState<SystemHealthData | null>(null);
  const [isCheckingHealth, setIsCheckingHealth] = useState(true);

  const [analytics, setAnalytics] = useState<SearchAnalyticsData | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [bookmarks, setBookmarks] = useState<SearchResultItem[]>([]);

  const cancelSearchRef = useRef<(() => void) | null>(null);
  const lastBootQueryRef = useRef<string | null>(null);

  // Load persisted history & bookmarks
  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (savedHistory) setHistory(JSON.parse(savedHistory));
      const savedBookmarks = localStorage.getItem(BOOKMARKS_STORAGE_KEY);
      if (savedBookmarks) setBookmarks(JSON.parse(savedBookmarks));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const persistHistory = useCallback((next: HistoryEntry[]) => {
    setHistory(next);
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }, []);

  const persistBookmarks = useCallback((next: SearchResultItem[]) => {
    setBookmarks(next);
    try {
      localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }, []);

  const bookmarkedIds = useMemo(
    () => new Set(bookmarks.map((b) => b.chunkId)),
    [bookmarks]
  );

  const handleToggleBookmark = useCallback(
    (item: SearchResultItem) => {
      const exists = bookmarks.some((b) => b.chunkId === item.chunkId);
      const next = exists
        ? bookmarks.filter((b) => b.chunkId !== item.chunkId)
        : [item, ...bookmarks].slice(0, 50);
      persistBookmarks(next);
    },
    [bookmarks, persistBookmarks]
  );

  // Poll engine health
  useEffect(() => {
    let mounted = true;
    const check = async () => {
      const data = await fetchSystemHealth();
      if (mounted) {
        setHealth(data);
        setIsCheckingHealth(false);
      }
    };
    check();
    const interval = setInterval(check, 30000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  // Load dashboard telemetry
  const loadAnalytics = useCallback(async () => {
    setLoadingAnalytics(true);
    const data = await fetchSearchAnalytics();
    setAnalytics(data);
    setLoadingAnalytics(false);
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const recordHistoryEntry = useCallback(
    (query: string, mode: SearchMode, totalResults?: number, latencyMs?: number) => {
      setHistory((prev) => {
        const filtered = prev.filter(
          (item) => !(item.query.toLowerCase() === query.toLowerCase() && item.mode === mode)
        );
        const next: HistoryEntry[] = [
          {
            query,
            mode,
            timestamp: new Date().toISOString(),
            totalResults,
            latencyMs,
          },
          ...filtered,
        ].slice(0, 25);
        try {
          localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
        } catch {}
        return next;
      });
    },
    []
  );

  const runSearch = useCallback(
    (query: string, mode: SearchMode, page = 1, syncUrl = true) => {
      const trimmed = query.trim();
      if (!trimmed) return;

      cancelSearchRef.current?.();

      setActiveTab('search');
      setIsLoading(true);
      setError(null);
      setActiveQuery(trimmed);
      setDraft(trimmed);
      setMode(mode);
      setFocused(false);
      setSearchData(null);
      setActiveMode(mode);
      setProgressivePhase(null);
      setSelectedSourceFilter(null);

      if (syncUrl && typeof window !== 'undefined') {
        lastBootQueryRef.current = [trimmed, mode, page].join("::");
        const params = new URLSearchParams();
        params.set('q', trimmed);
        if (mode !== 'HYBRID') params.set('mode', mode);
        if (page > 1) params.set('page', String(page));
        router.replace(`${pathname}?${params.toString()}`, { scroll: false });
      }

      cancelSearchRef.current = executeSearchProgressive(
        { q: trimmed, mode, page, limit: 10 },
        {
          onPhase: (phase, message) => {
            setProgressivePhase({ phase, message });
          },
          onLocalResults: (data) => {
            setSearchData(data);
            setIsLoading(false);
          },
          onComplete: (data) => {
            setSearchData(data);
            setIsLoading(false);
            setProgressivePhase(null);
            if (page === 1) {
              recordHistoryEntry(trimmed, mode, data.pagination.total, data.latencyMs);
            }
            if (page > 1 && typeof window !== 'undefined') {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          },
          onError: (err: any) => {
            console.error('[DashboardPage] Search execution failed:', err);
            setError(err?.message || 'Search failed. Please ensure the search service is running.');
            setIsLoading(false);
            setProgressivePhase(null);
          },
        }
      );
    },
    [router, pathname, recordHistoryEntry]
  );

  // Trigger initial search if URL carries ?q=...
  useEffect(() => {
    const qParam = searchParams.get('q')?.trim() || '';
    const rawMode = (searchParams.get('mode') || 'HYBRID').toUpperCase() as SearchMode;
    const modeParam: SearchMode = VALID_MODES.includes(rawMode) ? rawMode : 'HYBRID';
    const pageParam = Math.max(1, Number(searchParams.get('page') || 1) || 1);
    const aiParam = searchParams.get('ai') === '1';

    if (aiParam) {
      setIsAiResponseEnabled(true);
    }

    const bootKey = `${qParam}::${modeParam}::${pageParam}`;
    if (qParam && lastBootQueryRef.current !== bootKey) {
      lastBootQueryRef.current = bootKey;
      runSearch(qParam, modeParam, pageParam, false);
    }
  }, [searchParams, runSearch]);

  useEffect(() => {
    return () => {
      cancelSearchRef.current?.();
    };
  }, []);

  const handleResetDashboard = () => {
    cancelSearchRef.current?.();
    lastBootQueryRef.current = null;
    setActiveTab('search');
    setSearchData(null);
    setActiveQuery("");
    setDraft("");
    setError(null);
    setIsLoading(false);
    setProgressivePhase(null);
    setSelectedSourceFilter(null);
    router.replace(pathname, { scroll: false });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const home = activeTab === 'search' && !activeQuery;
  const [topicSet,setTopicSet] = useState(0);
  const [suggesting,setSuggesting] = useState(false);
  const help = useRef<HTMLDialogElement>(null);
  const [draft,setDraft] = useState('');
  const [mode,setMode] = useState<SearchMode>('HYBRID');
  const [suggestions,setSuggestions] = useState<SuggestionItem[]>([]);
  const [focused,setFocused] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(()=>{
    const key = (event: KeyboardEvent)=>{
      if (help.current?.open) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase()==='k'){
        event.preventDefault();
        setActiveTab('search');
        requestAnimationFrame(()=>input.current?.select());
      }
    };
    window.addEventListener('keydown',key);
    return ()=>window.removeEventListener('keydown',key);
  },[]);
  useEffect(()=>{
    setSuggestions([]);
    setSuggesting(false);
    if(!focused || draft.trim().length<2) return;
    let live=true;
    const timer=setTimeout(async()=>{
      setSuggesting(true);
      const items=await fetchSuggestions(draft,4);
      if(live){
        setSuggestions(items);
        setSuggesting(false);
      }
    },260);
    return ()=>{live=false;clearTimeout(timer)};
  },[draft,focused]);

  const tabs = [
    ['search','Search',Search],['bookmarks','Saved',Bookmark],
    ['history','History',History],['telemetry','Analytics',Activity],
  ] as const;
  return <div className={'seek '+(home?'home':'')}>
    {home && <Lake/>}
    <header className="mast">
      <button className="brand" onClick={handleResetDashboard}>
        <svg width="38" height="38" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2.4">
          {[5,10,15].map(r=><ellipse key={r} cx="20" cy={27-r*.45} rx={r*1.16} ry={r*.52}/>)}
          <circle cx="20" cy="8" r="3" fill="currentColor"/>
        </svg>Seekr
      </button>
      <nav>{tabs.map(([tab,label,Icon])=><button key={tab} aria-pressed={activeTab===tab}
        onClick={()=>setActiveTab(tab)}><Icon size={16}/>{label}</button>)}</nav>
      <ThemeToggle/>
    </header>
    <main>
      {activeTab==='search' ? <>
        {home && <h1>What would you like to <em>find?</em></h1>}
        <form className="composer" onSubmit={event=>{
          event.preventDefault();
          input.current?.blur();
          runSearch(draft,mode);
        }}>
          <div className="entry">
            <Search size={22}/>
            <input ref={input} type="search" aria-label="Search" placeholder="Ask a question or search the web..."
              value={draft} onChange={e=>setDraft(e.target.value)}
              onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}
              onKeyDown={e=>{if(e.key==='Escape') input.current?.blur()}}/>
            {suggesting && <LoaderCircle size={17} className="spin" aria-label="Finding suggestions"/>}
            {!draft && <button type="button" aria-label="Search shortcuts" onClick={()=>help.current?.showModal()}><kbd>Ctrl K</kbd></button>}
          </div>
          <div className="tools">
            <Picker label="Search mode" value={mode} options={modes} onChange={setMode}/>
            <button type="button" role="switch" aria-checked={isAiResponseEnabled}
              onClick={()=>setIsAiResponseEnabled(v=>!v)}><Sparkles size={16}/>AI answer<span/></button>
            <Button className="go" type="submit" aria-label="Submit search">{isLoading || progressivePhase ? <LoaderCircle className="spin" size={21}/> : <ArrowUp size={21}/>}</Button>
          </div>
          {focused && suggestions.length>0 && <div className="suggest">
            {suggestions.map(({text})=><button type="button" key={text} onMouseDown={e=>e.preventDefault()}
              onClick={()=>runSearch(text,mode)}><Search size={15}/>{text}</button>)}
          </div>}
        </form>
        {home && <div className="topics">
          {topicSets[topicSet].map(q=>
            <button key={q} onClick={()=>runSearch(q,mode)}><ArrowUpRight size={15}/>{q}</button>)}
          <button className="shuffle" aria-label="New suggestions" title="New suggestions"
            onClick={()=>setTopicSet(n=>(n+1)%topicSets.length)}><Shuffle size={15}/></button>
        </div>}
        {error && <p role="alert">{error}</p>}
        {activeQuery && !error && <SearchResults
          data={searchData} isLoading={isLoading} activeQuery={activeQuery}
          onPageChange={page=>runSearch(activeQuery,activeMode,page)}
          selectedSourceFilter={selectedSourceFilter} onSelectSourceFilter={setSelectedSourceFilter}
          isAiResponseEnabled={isAiResponseEnabled} progressivePhase={progressivePhase}
          bookmarkedIds={bookmarkedIds} onToggleBookmark={handleToggleBookmark}/>}
      </> : <>
        <div className="line"><h2>{TAB_LABELS[activeTab]}</h2>
          {activeTab==='history' && !!history.length && <button onClick={()=>persistHistory([])}>Clear history</button>}
          {activeTab==='telemetry' && <button onClick={()=>setIsAnalyticsOpen(true)}>Quick insights</button>}
        </div>
        {activeTab==='bookmarks' && (bookmarks.length ? bookmarks.map(item=>
          <article key={item.chunkId}><div className="line"><a href={item.url} target="_blank" rel="noreferrer">{item.title}</a>
            <button aria-label="Remove bookmark" onClick={()=>handleToggleBookmark(item)}><Bookmark fill="currentColor" size={18}/></button></div>
            <p>{item.content.slice(0,280)}</p></article>) : <p>Use the bookmark icon on a result to save it here.</p>)}
        {activeTab==='history' && (history.length ? history.map(item=>
          <article key={item.timestamp} className="line">
            <button onClick={()=>runSearch(item.query,item.mode)}>{item.query}</button>
            <small>{item.mode} &middot; {new Date(item.timestamp).toLocaleDateString()}</small>
            <button aria-label="Remove from history" onClick={()=>persistHistory(history.filter(x=>x!==item))}><Trash2 size={16}/></button>
          </article>) : <p>Your recent searches will appear here.</p>)}
        {activeTab==='telemetry' && <DashboardTelemetryView analytics={analytics} loading={loadingAnalytics}
          onRefresh={loadAnalytics} onRunQuery={(q,m)=>runSearch(q,m||activeMode)}/>}
      </>}
    </main>
    {home && <footer>{isCheckingHealth ? <Reading label="Checking engine" variant="inline"/> :
        <span>{health?.status==='ok'?'Engine online':'Engine unavailable'}</span>}
      <button onClick={()=>help.current?.showModal()}><Keyboard size={16}/>Search tips</button>
      <button onClick={()=>setActiveTab('history')}><History size={15}/>Recent searches</button></footer>}
    <dialog ref={help} className="tips" aria-label="Search tips">
      <div className="line"><h2>Search tips</h2><button aria-label="Close tips" onClick={()=>help.current?.close()}><X size={19}/></button></div>
      {modes.map(({label,detail,icon:Icon})=><p key={label}>{Icon && <Icon size={17}/>}<strong>{label}</strong>{detail}</p>)}
      <p><Sparkles size={17}/><strong>AI answer</strong>Read a summary with links to the sources.</p>
      <hr/><p><kbd>Ctrl / Cmd + K</kbd>Focus search</p><p><kbd>Enter</kbd>Run search</p>
    </dialog>
    <SearchAnalyticsModal isOpen={isAnalyticsOpen} onClose={()=>setIsAnalyticsOpen(false)}/>
  </div>;
}

export default function DashboardPage(){
  return <Suspense fallback={<div className="seek boot"><Reading label="Opening Seekr" variant="inline"/></div>}><DashboardContent/></Suspense>;
}
