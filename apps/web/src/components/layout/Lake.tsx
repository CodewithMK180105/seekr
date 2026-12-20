'use client';

import { useEffect, useRef } from 'react';
import { useTheme } from '../theme/ThemeProvider';

// Draw a seeded ink landscape once per theme. Reflect the ridges in broken scanlines.
export function Lake({paused=false}:{paused?:boolean}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();
  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    let seed = 435;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const dark = resolvedTheme === 'dark';
    const sky = dark ? '#101e22' : '#f5f5ee';
    const colors = dark
      ? ['#293e43','#365055','#284347','#1b343a','#091719']
      : ['#dbe3de','#c2d3ce','#92b0ae','#567e80','#23494d'];
    ctx.fillStyle = sky;
    ctx.fillRect(0,0,2000,900);
    ctx.fillStyle = dark ? '#f4dfb9' : '#e9a16f';
    ctx.beginPath();
    ctx.arc(1630,346,63,0,Math.PI*2);
    ctx.fill();
    const horizon = 565;
    const ridges = [
      [200,240,310,275,370,412,376,420,332,250,198],
      [235,340,357,390,435,465,424,395,390,318,275],
      [345,376,429,447,490,513,505,451,414,408,330],
      [384,430,478,521,536,568,544,506,481,422,377],
      [432,488,540,564,580,600,595,574,536,500,430],
    ];
    ridges.forEach((line,i) => {
      ctx.fillStyle = colors[i];
      let jitter = 0;
      for (let x=0;x<2000;x++) {
        const k = Math.floor(x/200);
        jitter = jitter*.973 + (random()-.5)*(5-i);
        const y = line[k]+(line[k+1]-line[k])*(x%200)/200 + jitter +
          (5-i)*(Math.sin(x/35+i*2)*2+Math.sin(x/13)*.65);
        if (y>horizon) continue;
        ctx.fillRect(x,Math.floor(y),1,horizon-Math.floor(y));
        if (i>=3 && random()<.34) {
          const h = (i===4 ? 64 : 19)*random()*Math.abs(x-1000)/1000;
          for (let j=0;j<h;j++) {
            const w = j*(.04+random()*.1);
            ctx.fillRect(x-w,y-h+j,2*w+1,1.4);
          }
        }
      }
    });
    ctx.fillStyle = colors[0];
    ctx.fillRect(0,horizon,2000,335);
    for(let j=0;j<335;j++){
      ctx.globalAlpha=.62-j/700;
      const offset=(random()-.5)*(12+j*.6);
      ctx.drawImage(el,0,horizon-j-1,2000,1,offset-100,horizon+j,2200,1);
      ctx.globalAlpha=random()*.3;
      ctx.fillStyle=sky;
      for(let k=0;k<9;k++) ctx.fillRect(random()*2000,horizon+j,random()*115,1);
    }
    ctx.globalAlpha=1;
    const pixels=ctx.getImageData(0,0,2000,900);
    for(let i=0;i<pixels.data.length;i+=4){
      const grain=(random()-.5)*10;
      for(let c=0;c<3;c++) pixels.data[i+c]+=grain;
    }
    ctx.putImageData(pixels,0,0);
  },[resolvedTheme]);
  const lastWake = useRef(0);
  function ripple(event: React.PointerEvent<HTMLDivElement>, trail=false) {
    if (paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const now=performance.now();
    if (trail && (event.clientY < innerHeight*.63 || now-lastWake.current<260)) return;
    lastWake.current=now;
    const ring=document.createElement('i');
    ring.style.left=event.clientX+'px';
    ring.style.top=event.clientY+'px';
    if(trail) ring.className='wake';
    event.currentTarget.appendChild(ring);
    ring.onanimationend=()=>ring.remove();
  }
  return <div className={'lake'+(paused?' still':'')} aria-hidden
    onPointerMove={event=>ripple(event,true)} onPointerDown={event=>ripple(event)}>
    <canvas ref={canvas} width="2000" height="900"/>
    <svg className="flock" viewBox="0 0 164 64" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7">
      {['translate(4 33) scale(.68)','translate(44 16)','translate(80 41) scale(.78)',
        'translate(108 23) scale(.5)','translate(136 37) scale(.54)'].map(position=>
        <g key={position} transform={position}><path d="M0 0 Q7 -1 12 6 Q16 -1 24 -3"/></g>)}
    </svg>
    <svg className="sail" viewBox="0 0 92 100" fill="currentColor">
      <path d="M44 4L44 64H13Q35 42 44 4M48 18L74 64H48Z" fill="var(--paper)" stroke="currentColor" strokeWidth=".9"/>
      <path d="M44 3H46V71H44ZM6 68H84L74 77H20Z"/>
      <path opacity=".4" d="M10 81H77V82H10ZM21 85H86V86H21ZM31 91H61V92H31Z"/>
    </svg>
    <i className="pond"/>
  </div>;
}
