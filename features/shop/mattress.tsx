'use client';
import { useState, type ReactNode } from 'react';
import type { BeddingSize, Fit } from '../../shared/product';
import { beddingFit, mattresses, suggestBedding } from '../../shared/fit';
import { swap } from './parts';

type Bedding=Exclude<Fit,{type:'clothing'}>;
type Field='width'|'length'|'depth'|'topper';
const word={fits:'Fits',outside:'Does not fit',needed:'Measurements needed'} as const;
const fields:[Field,string,number][]=[['width','Width',250],['length','Length',230],['depth','Depth',60],['topper','Topper, if any',20]];

export function MattressCheck({fit,size,onSize,back}:{fit:Bedding;size:string;onSize:(s:string)=>void;back:ReactNode}) {
  const [text,setText]=useState<Record<Field,string>>({width:'152',length:'190',depth:'28',topper:''});
  const num=(k:Field)=>{const n=Number(text[k]);return text[k].trim()&&Number.isFinite(n)&&n>0?n:NaN;};
  const m={width:num('width'),length:num('length'),depth:num('depth'),topper:num('topper')};
  // With no size chosen and none that fits, the one nearest the mattress in width says what is wrong.
  const nearest=fit.sizes.reduce((a,b)=>Math.abs(b.width-m.width)<Math.abs(a.width-m.width)?b:a);
  const best=suggestBedding(fit,m),current=fit.sizes.find(s=>s.size===(size||best))||nearest,result=beddingFit(fit.type,current,m);
  const preset=mattresses.find(x=>x.width===m.width&&x.length===m.length&&x.depth===m.depth)?.name||'';
  return <section className="panel shop-fit is-bed" aria-label="Check your mattress">
    <div className="shop-fit__stage"><Section type={fit.type} s={current} m={m} fits={result.status==='fits'}/>{back}</div>
    <div className="ui ui-panel shop-fit__card">
      <div className="shop-pair"><label className="field">Your bed<select value={preset} onChange={e=>{const x=mattresses.find(y=>y.name===e.target.value);if(x)setText(t=>({...t,width:String(x.width),length:String(x.length),depth:String(x.depth)}));}}><option value="" disabled>My own measurements</option>{mattresses.map(x=><option key={x.name} value={x.name}>{x.name}, {x.width} × {x.length} cm</option>)}</select></label>
        <label className="field">Size to check<select name="fit-size" value={current.size} onChange={e=>onSize(e.target.value)}>{fit.sizes.map(s=><option key={s.size}>{s.size}</option>)}</select></label></div>
      <fieldset className="shop-mattress"><legend>Your mattress, in cm</legend><div>{fields.map(([k,label,max])=><label className="field" key={k}>{label}<input type="number" inputMode="decimal" min={k==='topper'?0:1} max={max} value={text[k]} onChange={e=>setText({...text,[k]:e.target.value})}/></label>)}</div></fieldset>
      <div className={'shop-verdict is-'+result.status} role="status"><p><strong>{result.status==='needed'?word.needed+'.':current.size+(result.status==='fits'?' fits.':' does not fit.')}</strong> {result.text}</p>
        {result.status!=='needed'&&(best?best!==current.size?<p>{best} suits this mattress better. <button type="button" className="shop-text" onClick={()=>swap(()=>onSize(best),'[name=fit-size]')}>Use {best}</button></p>:!size&&<p><button type="button" className="shop-text" onClick={()=>swap(()=>onSize(best),'[name=fit-size]')}>Choose {best}</button></p>:<p>None of the listed sizes fits this mattress.</p>)}</div>
      <p className="shop-fine">The end of the bed, drawn to scale from the brand’s measurements.</p>
    </div></section>;
}
function Section({type,s,m,fits}:{type:Bedding['type'];s:BeddingSize;m:{width:number;depth:number;topper:number};fits:boolean}) {
  const w=m.width||s.width,d=m.depth||25,t=m.topper>0?m.topper:0,x=-w/2,top=-(d+t),span=Math.max(w,s.width)+30;
  const reach=type==='fitted-sheet'?Math.min(s.pocket||0,d+t):Math.max(0,(s.width-w)/2);
  const spare=type==='fitted-sheet'?Math.max(0,Math.min(14,(s.pocket||0)-d-t)):0,lift=type==='fitted-sheet'?1.2:6;
  const cloth=type==='fitted-sheet'
    ?'M'+(x+spare)+' 1.6'+'H'+(x-1.2)+'V'+(top+reach)+'V'+(top-lift)+'H'+(-x+1.2)+'V'+(top+reach)+(spare?'V1.6H'+(-x-spare):'')
    :'M'+(x-4)+' '+(top+reach)+'C'+(x-6)+' '+(top+reach*.4)+' '+(x-5)+' '+(top-lift)+' '+(x+10)+' '+(top-lift-1)+'Q0 '+(top-lift-7)+' '+(-x-10)+' '+(top-lift-1)+'C'+(-x+5)+' '+(top-lift)+' '+(-x+6)+' '+(top+reach*.4)+' '+(-x+4)+' '+(top+reach);
  const open='M'+(x-1.2)+' '+(top+reach)+'V'+(top-lift)+'H'+(-x+1.2)+'V'+(top+reach);
  return <svg viewBox={[-span/2,-70,span,112].join(' ')} role="img" aria-label={s.size+' on a mattress '+Math.round(w)+' cm wide and '+Math.round(d+t)+' cm deep. '+(fits?'It fits.':'It does not fit.')}>
    <g className="bed-frame"><rect x={x-3} y="3" width={w+6} height="12" rx="2"/><rect x={x+6} y="15" width="5" height="18"/><rect x={-x-11} y="15" width="5" height="18"/></g>
    <rect className="bed-core" x={x} y={-d} width={w} height={d} rx="4"/>{t>0&&<rect className="bed-topper" x={x+1} y={top} width={w-2} height={t} rx="3"/>}
    <path className={'bed-cloth'+(fits?'':' is-off')} d={type==='fitted-sheet'&&!spare?open:cloth}/>
    <text x="0" y={-d/2+3}>{Math.round(d+t)} cm deep, {Math.round(w)} cm wide</text></svg>;
}
