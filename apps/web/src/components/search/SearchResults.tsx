'use client';

import { useEffect, useState } from 'react';
import { Bookmark, Copy, Check, Sparkles, Globe, ChevronLeft, ChevronRight } from 'lucide-react';
import { executeResearchSynthesis, recordSearchClick, ResearchSynthesisData, SearchResponseData, SearchResultItem } from '@/lib/api';
import { Picker, Reading, CopyText } from './Controls';
import { AlignJustify, Rows3 } from 'lucide-react';
import { MarkdownSynthesis } from './MarkdownSynthesis';

function highlight(text:string, query:string) {
  const terms = new Set(query.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.filter(t =>
    t.length>1 && !/^(who|how|when|why|where|what|which|the|is|of|for|to|on|in|and|are|do|was|an|does|with)$/.test(t)));
  return text.split(/([\p{L}\p{N}]+)/u).map((word,i)=>terms.has(word.toLowerCase())
    ? <strong key={i}>{word}</strong> : word);
}

function Answer({query,mode}:{query:string;mode:SearchResponseData['mode']}) {
  const [data,setData]=useState<ResearchSynthesisData|null>();
  useEffect(()=>{
    let live=true;
    executeResearchSynthesis({query,mode,maxSources:5})
      .then(result=>{if(live)setData(result)})
      .catch(()=>{if(live)setData(null)});
    return ()=>{live=false};
  },[query,mode]);
  if(data===undefined) return <Reading label="Reading sources" variant="answer"/>;
  if(!data) return <p role="status">AI answer unavailable.</p>;
  if(data.insufficientContext || /do not have sufficient information|insufficient (context|information)/i.test(data.answer))
    return <p>There is not enough evidence in the indexed sources for an AI answer.</p>;

  const links = new Map<number,{url:string;title:string}>();
  for(const citation of data.citations ?? []){
    const index=citation.citationIndex ?? citation.sourceIndex;
    const source=data.sources?.find(s=>s.citationIndex===index);
    if(index && citation.isVerified && source && source.url===citation.url && /^https?:\/\//i.test(source.url)
      && data.answer.includes('['+index+']')) links.set(index,source);
  }
  if(!links.size) return <p>No cited AI answer is available for this search.</p>;
  const content=data.answer.replace(/\[([\d,\s]+)\]/g,(_,group:string)=>
    group.split(',').map(Number).filter(n=>links.has(n)).map(n=>'['+n+']').join(''));
  return <section className="answer">
    <h3><Sparkles size={17}/>AI answer
      <CopyText label="Copy answer" getText={()=>content + '\n\n' +
        Array.from(links,([n,s])=>'['+n+'] '+s.url).join('\n')}/>
    </h3>
    <MarkdownSynthesis content={content} citationUrl={n=>links.get(n)?.url}/>
    <div className="refs">{Array.from(links,([n,s])=>
      <a key={n} href={s.url} target="_blank" rel="noreferrer">[{n}] {s.title}</a>)}</div>
  </section>;
}

interface Props {
  data:SearchResponseData|null;
  activeQuery:string;
  isLoading:boolean;
  progressivePhase:{message:string}|null;
  selectedSourceFilter:string|null;
  onSelectSourceFilter:(s:string|null)=>void;
  onPageChange:(page:number)=>void;
  isAiResponseEnabled:boolean;
  bookmarkedIds:Set<string>;
  onToggleBookmark:(item:SearchResultItem)=>void;
}

function domain(item:SearchResultItem){
  try{return new URL(item.url).hostname.replace(/^www\./,'')}catch{return item.sourceType}
}

export function SearchResults({data,activeQuery,isLoading,progressivePhase,selectedSourceFilter:filter,
  onSelectSourceFilter,onPageChange,isAiResponseEnabled,bookmarkedIds,onToggleBookmark}:Props){
  const [compact,setCompact]=useState(false);
  const [copied,setCopied]=useState('');
  if(isLoading || !data) return <Reading label={progressivePhase?.message || "Searching"}/>;
  const {page,total,totalPages}=data.pagination;
  const options=Array.from(new Set(data.results.flatMap(r=>[domain(r),r.sourceType])));
  const items=data.results.filter(r=>!filter || domain(r)===filter || r.sourceType===filter);
  return <>
    {progressivePhase && <Reading label={progressivePhase.message} variant="inline"/>}
    {!progressivePhase && isAiResponseEnabled && total>0 && page===1 &&
      <Answer key={data.searchQueryId+activeQuery+data.mode} query={activeQuery} mode={data.mode}/>}
    <div className="line summary">
      <span>{filter?items.length+' on this page':total+' results'} &middot; {data.latencyMs} ms</span>
      <div className="result-actions">
        <Picker label="Filter by source" align="right" value={filter||''}
          options={[{value:'',label:'All sources'},...options.map(value=>({value,label:value}))]}
          onChange={value=>onSelectSourceFilter(value||null)}/>
        <button type="button" title={compact?'Show full snippets':'Compact view'} aria-label="Compact view" aria-pressed={compact}
          onClick={()=>setCompact(v=>!v)}>{compact?<Rows3 size={17}/>:<AlignJustify size={17}/>}</button>
        <CopyText label="Copy link" getText={()=>{
          const url=new URL(window.location.href);
          if(isAiResponseEnabled) url.searchParams.set('ai','1');
          else url.searchParams.delete('ai');
          return url.href;
        }}/>
      </div>
    </div>
    {!items.length && !progressivePhase && <p>No matching sources found. Try a different phrase or search mode.</p>}
    {items.map(item=><article key={item.chunkId} className={compact?"compact":""}>
      <div className="line">
        <small><Globe size={14}/>{domain(item)}</small>
        <button aria-label="Copy source link" onClick={async()=>{
          try{await navigator.clipboard.writeText(item.url);setCopied(item.chunkId);setTimeout(()=>setCopied(''),1800)}
          catch{window.prompt('Copy source link',item.url)}
        }}>{copied===item.chunkId?<Check size={16}/>:<Copy size={16}/>}</button>
        <button aria-label="Save result" aria-pressed={bookmarkedIds.has(item.chunkId)} onClick={()=>onToggleBookmark(item)}>
          <Bookmark size={17} fill={bookmarkedIds.has(item.chunkId)?'currentColor':'none'}/>
        </button>
      </div>
      <a href={item.url} target="_blank" rel="noreferrer" onClick={()=>data.searchQueryId !== "local" && recordSearchClick({
        searchQueryId:data.searchQueryId,chunkId:item.chunkId,action:'click'
      })}>{item.title}</a>
      <p>{highlight(item.content.slice(0,370),activeQuery)}{item.content.length>370?'...':''}</p>
    </article>)}
    {totalPages>1 && <div className="line">
      <button disabled={page<=1} onClick={()=>onPageChange(page-1)}><ChevronLeft/>Previous</button>
      {page} / {totalPages}
      <button disabled={page>=totalPages} onClick={()=>onPageChange(page+1)}>Next<ChevronRight/></button>
    </div>}
  </>;
}
