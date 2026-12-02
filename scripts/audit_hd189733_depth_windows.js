"use strict";
function audit(d){
 if(d.phase.length!==d.flux.length||d.phase.length!==d.error.length||!Number.isFinite(d.duration_phase)||d.duration_phase<=0||d.phase.some((p,i)=>!Number.isFinite(p)||!Number.isFinite(d.flux[i])))throw Error("Invalid phase data");
 const rows=d.phase.map((p,i)=>({p,f:d.flux[i],err:d.error[i]}));
 const median=a=>{if(!a.length)throw Error("Empty interval");const s=[...a].sort((a,b)=>a-b),i=Math.floor(s.length/2);return s.length%2?s[i]:(s[i-1]+s[i])/2};
 const summary=a=>{const m=median(a.map(r=>r.f));return {n:a.length,median:m,mad:median(a.map(r=>Math.abs(r.f-m))),valid_error_count:a.filter(r=>Number.isFinite(r.err)&&r.err>0).length}};
 const half=d.duration_phase/2,side=rows.filter(r=>Math.abs(r.p)>=1.5*half&&Math.abs(r.p)<=3*half),baseline=summary(side);
 const left=summary(side.filter(r=>r.p<0)),right=summary(side.filter(r=>r.p>0));
 const depths=[0.35,0.5,0.75,1].map(frac=>{const inner=summary(rows.filter(r=>Math.abs(r.p)<=frac*half));return {fraction_of_nominal_half_duration:frac,...inner,median_depth_ppm:1e6*(1-inner.median/baseline.median)}});
 return {source:"data/lightcurves/hd-189733-b.json",planet:d.planet,processing:d.processing,period_days:d.period_days,nominal_half_duration_phase:half,sideband_absolute_phase:[1.5*half,3*half],baseline,left,right,depths,scope:"Descriptive median depth of retained phase-folded, detrended and binned flux; not a transit model fit. MAD is dispersion, not depth uncertainty; missing errors, correlated samples, dilution and limb darkening prevent a formal radius or significance estimate."};
}
module.exports=audit;
if(require.main===module){const fs=require("node:fs"),path=require("node:path");console.log(JSON.stringify(audit(JSON.parse(fs.readFileSync(path.join(__dirname,"../data/lightcurves/hd-189733-b.json"),"utf8"))),null,2));}
