'use client';
import { useState, type ReactNode } from 'react';
import type { Fit, GarmentSize } from '../../shared/product';
import { bodies, clothingFit, suggestSize } from '../../shared/fit';
import { swap } from './parts';

type Body=(typeof bodies)[number]; type P=[number,number]; type Garment=Extract<Fit,{type:'clothing'}>;
const r=(n:number)=>Math.round(n*100)/100;
// A smooth line through measured points (Catmull-Rom as cubic Béziers).
function through(pts:P[],first=true) {
  let d=first?'M'+pts[0].map(r).join(' '):'L'+pts[0].map(r).join(' ');
  for(let i=0;i<pts.length-1;i++){const a=pts[i-1]||pts[i],b=pts[i],c=pts[i+1],e=pts[i+2]||c;
    d+='C'+[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6,c[0],c[1]].map(r).join(' ');}
  return d;
}
const flip=(pts:P[]):P[]=>pts.map(([x,y]):P=>[-x,y]).reverse();
const half=(girth:number)=>girth*.168;   // front half-width of a torso with this girth

function frame(b:Body) {
  const h=b.height,men=b.sizing==='Men',neck=(men?6.2:5.2)+(b.chest-90)*.03,sh=h*(men?.125:.117)+(b.chest-92)*.06;
  const y={neck:h*.155,shoulder:h*.187,chest:h*.265,waist:h*.375,hip:h*.48,crotch:h*.53,end:124};
  // The arm hangs slightly away from the body. `at` gives its centre line a set distance down from the shoulder.
  const lean=.17,at=(d:number):P=>[sh-2.6+d*lean+Math.max(0,half(b.hip)-sh+2)*Math.min(1,d/45),y.shoulder+1+d];
  return {h,men,neck,sh,y,at,arm:h*.345};
}
function bodyPaths(b:Body) {
  const {h,neck,sh,y,at,arm}=frame(b),c=half(b.chest),w=half(b.waist),hip=half(b.hip);
  const right:P[]=[[neck*.92,h*.125],[neck,y.neck-1],[neck+4,y.neck+2.2],[sh-3,y.shoulder-1.2],[sh-1.5,y.shoulder+5],[c+.4,y.chest-2],[c,y.chest+3],[w,y.waist],[hip,y.hip],[hip-.4,y.crotch]];
  const torso=through(right)+through(flip(right),false)+'Z';
  const leg=(s:number)=>through([[s*(hip-.4),y.crotch-6],[s*(hip-1),y.crotch],[s*(hip*.86),y.end]])+'L'+r(s*hip*.18)+' '+r(y.end)+through([[s*hip*.18,y.end],[s*.6,y.crotch+1],[s*.4,y.crotch-6]],false)+'Z';
  const thick=(d:number)=>(d<8?5:d<arm*.5?4.6:d<arm*.9?3.5:2.7)*(b.chest/98)**.5;
  const steps=[0,8,arm*.3,arm*.52,arm*.75,arm];
  const limb=(s:number)=>{const out=steps.map(d=>{const [x,yy]=at(d);return [s*(x+thick(d)),yy] as P;}),inn=steps.map(d=>{const [x,yy]=at(d);return [s*(x-thick(d)),yy] as P;}).reverse();
    const [hx,hy]=at(arm);return through(out)+through([[s*(hx+3.4),hy+5],[s*(hx+2.8),hy+13],[s*(hx+.2),hy+17],[s*(hx-2.6),hy+12],[s*(hx-3),hy+5]],false)+through(inn,false)+'Z';};
  return {torso,legs:[leg(1),leg(-1)],arms:[limb(1),limb(-1)],head:{rx:h*.047,ry:h*.067,cy:h*.067}};
}
function garmentPaths(b:Body,s:GarmentSize) {
  const {neck,y,at,arm}=frame(b),chest=Math.max(half(b.chest)+.4,half(s.chest*2)*.98),hem=y.neck+s.length;
  const long=s.sleeve>40,sx=s.shoulder/2,collar=neck+2.2,pit=y.chest-1+Math.max(0,s.chest-46)*.18;
  const hipClear=hem>y.waist+8?half(b.hip)+.5:0,low=Math.max(chest*(long?.95:1),hipClear);
  const side:P[]=[[collar,y.neck+.4],[sx*.62,y.neck+3.2],[sx,y.shoulder-.2]];
  const right=through(side)+'L'+r(chest)+' '+r(pit)+through([[chest,pit],[Math.max(chest*.985,half(b.waist)+1),y.waist],[low,hem]],false);
  const left=through([[-low,hem],[-Math.max(chest*.985,half(b.waist)+1),y.waist],[-chest,pit]],false)+'L'+r(-sx)+' '+r(y.shoulder-.2)+through(flip(side),false);
  const body=right+'Q0 '+r(hem+1.6)+' '+r(-low)+' '+r(hem)+left+'Q0 '+r(y.neck+(long?6:9.5))+' '+r(collar)+' '+r(y.neck+.4)+'Z';
  const sleeve=(k:number)=>{const drop=Math.max(0,sx-(at(0)[0]+2.6)),d=Math.min(arm+4,s.sleeve*.985+drop),[ex,ey]=at(d),w=long?4.6:Math.max(7.2,s.chest*.155);
    const mid=at(d*.5),mw=long?6.2:w+.6;
    return through([[k*sx,y.shoulder-.4],[k*(mid[0]+mw*.95),mid[1]-1],[k*(ex+w*.92),ey-.8]])+'L'+r(k*(ex-w*.95))+' '+r(ey+1.4)+(long?through([[k*(ex-w*.95),ey+1.4],[k*(mid[0]-mw),mid[1]+2],[k*chest,pit]],false):'L'+r(k*chest)+' '+r(pit))+'Z';};
  const ring='M'+r(-collar)+' '+r(y.neck+.4)+'Q0 '+r(y.neck+(long?6:9.5))+' '+r(collar)+' '+r(y.neck+.4);
  return {body,sleeves:[sleeve(1),sleeve(-1)],ring,hem,low};
}

export function TryOn({fit,name,size,onSize,back}:{fit:Garment;name:string;size:string;onSize:(s:string)=>void;back:ReactNode}) {
  const [sizing,setSizing]=useState('Women'),[id,setId]=useState('w2'),[other,setOther]=useState('');
  const body=bodies.find(b=>b.id===id)!,best=suggestSize(fit,body);
  // When every size is too small, the largest comes nearest.
  const now=fit.sizes.find(s=>s.size===(size||best))||fit.sizes.at(-1)!,compare=fit.sizes.find(s=>s.size===other&&s.size!==now.size);
  const verdict=clothingFit(now,body),against=compare&&clothingFit(compare,body);
  const b=bodyPaths(body),g=garmentPaths(body,now),c=compare&&garmentPaths(body,compare);
  const near=!!best&&Math.abs(clothingFit(fit.sizes.find(s=>s.size===best)!,body).ease-fit.cut)<=6;
  const describe=(s:GarmentSize,v:typeof verdict)=>v.ease<0?<><strong>{s.size} is too small.</strong> The chest is {-v.ease} cm tighter than the body.</>:<><strong>{s.size} is {v.label.toLowerCase()}.</strong> {v.ease} cm of room around the chest. The hem sits {v.hemAt}.</>;
  function choose(next:string){setSizing(next);setId(bodies.filter(x=>x.sizing===next)[1].id);}
  return <section className="panel shop-fit" aria-label="Try it on">
    <div className="shop-fit__stage"><svg viewBox="-44 -4 88 122" role="img" aria-label={name+' in size '+now.size+' drawn to scale on a body '+body.height+' cm tall. '+verdict.label+' fit.'}>
      <g className="fit-body"><path d={b.legs[0]}/><path d={b.legs[1]}/><path d={b.arms[0]}/><path d={b.arms[1]}/><path d={b.torso}/><ellipse cx="0" cy={b.head.cy} rx={b.head.rx} ry={b.head.ry}/></g>
      <g className={'fit-garment is-'+fit.tone}><path d={g.sleeves[0]}/><path d={g.sleeves[1]}/><path d={g.body}/><path className="is-line" d={g.ring} transform="translate(0 1.5)"/></g>
      {c&&['under','over'].map(k=><g key={k} className="fit-compare"><path d={c.sleeves[0]}/><path d={c.sleeves[1]}/><path d={c.body}/></g>)}
    </svg>{back}</div>
    <div className="ui ui-panel shop-fit__card">
      <fieldset className="shop-segment"><legend>Sizing</legend><div>{['Women','Men'].map(s=><label key={s}><input type="radio" name="sizing" checked={sizing===s} onChange={()=>choose(s)}/><span>{s}</span></label>)}</div></fieldset>
      <fieldset className="shop-bodies"><legend>Closest body</legend><div>{bodies.filter(x=>x.sizing===sizing).map(x=><label key={x.id}><input type="radio" name="body" checked={id===x.id} onChange={()=>setId(x.id)}/><span><strong>{x.height} cm</strong> Chest {x.chest} cm</span></label>)}</div></fieldset>
      <div className="shop-pair"><label className="field">Size shown<select name="fit-size" value={now.size} onChange={e=>onSize(e.target.value)}>{fit.sizes.map(s=><option key={s.size}>{s.size}</option>)}</select></label>
        <label className="field">Compare with<select value={compare?other:''} onChange={e=>setOther(e.target.value)}><option value="">No other size</option>{fit.sizes.filter(s=>s.size!==now.size).map(s=><option key={s.size}>{s.size}</option>)}</select></label></div>
      <div className="shop-verdict" role="status"><p>{describe(now,verdict)}</p>{compare&&against&&<p className="is-compare">{describe(compare,against)}</p>}
        {best?(best!==now.size?<p>{near?'The brand’s intended fit is closest in '+best+'.':best+' is the nearest size for this body.'} <button type="button" className="shop-text" onClick={()=>swap(()=>onSize(best),'[name=fit-size]')}>Use {best}</button></p>:<p>{near?now.size+' is closest to the fit the brand intended.':now.size+' is the nearest size, but it fits '+(verdict.ease<fit.cut?'closer':'looser')+' than the brand intended.'} {!size&&<button type="button" className="shop-text" onClick={()=>swap(()=>onSize(best),'[name=fit-size]')}>Choose {best}</button>}</p>):<p>No listed size has room for this body.</p>}</div>
      <p className="shop-fine">Drawn to scale from the brand’s measurements. Cloth will hang differently.</p>
    </div></section>;
}
