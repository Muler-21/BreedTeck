/* BreedTeck engine: quantitative-genetics models for livestock and crops.
   Pure JavaScript, no libraries; runs in the browser and in Node (for tests). */
const GEN = (() => {
"use strict";

/* ---------- small numerics ---------- */
const sum = a => { let s = 0; for (const x of a) s += x; return s; };
const mean = a => a.length ? sum(a) / a.length : NaN;
const sq = x => x * x;
function normPdf(x){ return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI); }
// Acklam's inverse normal CDF (rel. error < 1.2e-9)
function normInv(p){
  if (p <= 0 || p >= 1) throw new Error("p must be in (0,1)");
  const a=[-3.969683028665376e+01,2.209460984245205e+02,-2.759285104469687e+02,1.383577518672690e+02,-3.066479806614716e+01,2.506628277459239e+00],
        b=[-5.447609879822406e+01,1.615858368580409e+02,-1.556989798598866e+02,6.680131188771972e+01,-1.328068155288572e+01],
        c=[-7.784894002430293e-03,-3.223964580411365e-01,-2.400758277161838e+00,-2.549732539343734e+00,4.374664141464968e+00,2.938163982698783e+00],
        d=[7.784695709041462e-03,3.224671290700398e-01,2.445134137142996e+00,3.754408661907416e+00];
  const pl = 0.02425; let q, r;
  if (p < pl){ q = Math.sqrt(-2*Math.log(p)); return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
  if (p > 1-pl){ q = Math.sqrt(-2*Math.log(1-p)); return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
  q = p - 0.5; r = q*q;
  return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);
}
// log-gamma (Lanczos) and regularized incomplete beta (Numerical Recipes continued fraction)
function lgamma(x){ const g=7, c=[0.99999999999980993,676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];
  if (x < 0.5) return Math.log(Math.PI/Math.sin(Math.PI*x)) - lgamma(1-x);
  x -= 1; let a = c[0]; const t = x + g + 0.5; for (let i=1;i<g+2;i++) a += c[i]/(x+i);
  return 0.5*Math.log(2*Math.PI) + (x+0.5)*Math.log(t) - t + Math.log(a); }
function betacf(a,b,x){ const MAXIT=300, EPS=3e-14, FPMIN=1e-300; let qab=a+b, qap=a+1, qam=a-1, c=1, d=1-qab*x/qap; if(Math.abs(d)<FPMIN) d=FPMIN; d=1/d; let h=d;
  for (let m=1;m<=MAXIT;m++){ const m2=2*m; let aa=m*(b-m)*x/((qam+m2)*(a+m2)); d=1+aa*d; if(Math.abs(d)<FPMIN) d=FPMIN; c=1+aa/c; if(Math.abs(c)<FPMIN) c=FPMIN; d=1/d; h*=d*c;
    aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2)); d=1+aa*d; if(Math.abs(d)<FPMIN) d=FPMIN; c=1+aa/c; if(Math.abs(c)<FPMIN) c=FPMIN; d=1/d; const del=d*c; h*=del; if(Math.abs(del-1)<EPS) break; }
  return h; }
function ibeta(x,a,b){ if (x<=0) return 0; if (x>=1) return 1;
  const bt = Math.exp(lgamma(a+b)-lgamma(a)-lgamma(b)+a*Math.log(x)+b*Math.log(1-x));
  return x < (a+1)/(a+b+2) ? bt*betacf(a,b,x)/a : 1 - bt*betacf(b,a,1-x)/b; }
// upper-tail p-values
function pF(F, d1, d2){ if (!(F > 0) || !isFinite(F)) return F === Infinity ? 0 : 1; return ibeta(d2/(d2+d1*F), d2/2, d1/2); }
function pT2(t, df){ return ibeta(df/(df+t*t), df/2, 0.5); }      // two-sided
function tInv2(alpha, df){ // two-sided critical t by bisection
  let lo = 0, hi = 1000; for (let k=0;k<200;k++){ const m=(lo+hi)/2; if (pT2(m,df) > alpha) lo=m; else hi=m; } return (lo+hi)/2; }

/* ---------- 1. Response to selection (breeder's equation) ---------- */
// standardized selection intensity for truncation selection of proportion p (large population)
function intensity(p){ if (p >= 1) return 0; if (p <= 0) throw new Error("proportion must be > 0"); const x = normInv(1-p); return normPdf(x)/p; }
/* opts: {mean, sd, h2, pMale, pFemale, Lmale, Lfemale, years, accMale?, accFemale?}
   Rendel & Robertson (1950): ΔG/yr = (i_m r_m + i_f r_f) σ_A / (L_m + L_f); r = √h² for own-performance selection. */
function selectionResponse(o){
  const sdA = Math.sqrt(o.h2) * o.sd;
  const rm = o.accMale ?? Math.sqrt(o.h2), rf = o.accFemale ?? Math.sqrt(o.h2);
  const im = intensity(o.pMale), iF = intensity(o.pFemale ?? o.pMale);
  const Lm = o.Lmale, Lf = o.Lfemale ?? o.Lmale;
  const perYear = (im*rm + iF*rf) * sdA / (Lm + Lf);
  const perGen = (im*rm + iF*rf) / 2 * sdA;              // average over the two paths
  const years = o.years ?? 10;
  return { sdA, im, iF, rm, rf, perGen, perYear, years, total: perYear*years,
           newMean: o.mean + perYear*years, pctPerYear: o.mean ? 100*perYear/o.mean : NaN,
           trajectory: Array.from({length: years+1}, (_,t) => ({year:t, mean: o.mean + perYear*t})) };
}

/* ---------- 2. Crossbreeding: breed composition and heterosis ---------- */
// sire, dam: {breed: fraction}. Offspring composition = average; heterozygosity H = 1 − Σ s_i d_i (Dickerson 1969)
function cross(sire, dam){
  const breeds = [...new Set([...Object.keys(sire), ...Object.keys(dam)])];
  const comp = {}; let same = 0;
  for (const b of breeds){ const s = sire[b]||0, d = dam[b]||0; comp[b] = (s+d)/2; same += s*d; }
  return { comp, H: 1 - same };
}
/* predicted performance = Σ comp_b·mean_b + H·heterosis, heterosis in trait units (or % of mid-parent) */
function crossPerformance(sire, dam, means, heterosis, heterosisIsPct){
  const {comp, H} = cross(sire, dam);
  const additive = Object.entries(comp).reduce((s,[b,f]) => s + f*(means[b] ?? 0), 0);
  const het = heterosisIsPct ? additive*heterosis/100 : heterosis;
  return { comp, H, additive, heterosisEffect: H*het, predicted: additive + H*het };
}
const ROTATION_H = n => (Math.pow(2,n) - 2) / (Math.pow(2,n) - 1);   // equilibrium heterozygosity of an n-breed rotation
const COMPOSITE_H = n => 1 - 1/n;                                       // equal-proportion composite after mating inter se

/* ---------- 3. Inbreeding and effective population size ---------- */
const MATING_F = { unrelated:0, firstCousins:1/16, halfSibs:1/8, fullSibs:1/4, parentOffspring:1/4, uncleNiece:1/8, selfing:1/2 };
function effectiveSize(nMale, nFemale){ const Ne = 4*nMale*nFemale/(nMale+nFemale); const dF = 1/(2*Ne);
  return { Ne, dF, F10: 1 - Math.pow(1-dF, 10), genToF: f => Math.log(1-f)/Math.log(1-dF) }; }

/* ---------- 4. Pedigree: recoding, inbreeding (Meuwissen & Luo 1992), A-inverse (Henderson 1976 / Quaas 1976) ---------- */
/* rows: [{id, sire, dam}] with "0", "", "NA" or missing = unknown. Parents not listed are added as founders.
   Returns animals ordered so parents precede offspring. */
function preparePedigree(rows){
  const unk = v => v == null || v === "" || v === "0" || v === 0 || /^(na|nan|unknown|-|\.)$/i.test(String(v).trim());
  const map = new Map(); const add = (id,s,d) => { id=String(id).trim(); if(!map.has(id)) map.set(id,{id, sire:null, dam:null}); const a=map.get(id); if(s!==undefined){ a.sire = unk(s)?null:String(s).trim(); a.dam = unk(d)?null:String(d).trim(); } };
  for (const r of rows) if (!unk(r.id)) add(r.id, r.sire, r.dam);
  for (const a of [...map.values()]){ for (const p of [a.sire, a.dam]) if (p && !map.has(p)) add(p); }
  for (const a of map.values()){ if (a.sire === a.id || a.dam === a.id) throw new Error(`Animal ${a.id} is listed as its own parent`); }
  // generation numbers (iterative, detects loops)
  const gen = new Map(); const state = new Map();
  const depth = id => { if (gen.has(id)) return gen.get(id); if (state.get(id)) throw new Error(`Pedigree loop involving ${id}`); state.set(id,1);
    const a = map.get(id); const g = 1 + Math.max(a.sire ? depth(a.sire) : -1, a.dam ? depth(a.dam) : -1); gen.set(id,g); state.set(id,0); return g; };
  for (const id of map.keys()) depth(id);
  const order = [...map.keys()].sort((x,y) => gen.get(x)-gen.get(y) || (x<y?-1:x>y?1:0));
  const idx = new Map(order.map((id,i) => [id, i+1]));     // 1-based; 0 = unknown
  const sire = new Int32Array(order.length+1), dam = new Int32Array(order.length+1);
  order.forEach((id,i) => { const a = map.get(id); sire[i+1] = a.sire ? idx.get(a.sire) : 0; dam[i+1] = a.dam ? idx.get(a.dam) : 0; });
  return { ids: order, idx, sire, dam, n: order.length, gen: order.map(id => gen.get(id)) };
}
function inbreeding(ped){
  const n = ped.n, s = ped.sire, d = ped.dam;
  const F = new Float64Array(n+1); F[0] = -1;
  const D = new Float64Array(n+1);
  const L = new Float64Array(n+1);
  for (let i=1;i<=n;i++){
    D[i] = 0.5 - 0.25*(F[s[i]] + F[d[i]]);
    if (!s[i] || !d[i]){ F[i] = 0; continue; }
    // trace ancestors of i, processing the youngest (largest index) first
    const touched = [i]; L[i] = 1; let acc = 0;
    const heap = [i]; const inHeap = new Set([i]);
    const push = j => { if (!inHeap.has(j)){ inHeap.add(j); heap.push(j); let k = heap.length-1; while(k>0){ const p=(k-1)>>1; if(heap[p] >= heap[k]) break; [heap[p],heap[k]]=[heap[k],heap[p]]; k=p; } } };
    const pop = () => { const top = heap[0]; const last = heap.pop(); if (heap.length){ heap[0]=last; let k=0; for(;;){ const l=2*k+1, r=l+1; let m=k; if(l<heap.length&&heap[l]>heap[m]) m=l; if(r<heap.length&&heap[r]>heap[m]) m=r; if(m===k) break; [heap[m],heap[k]]=[heap[k],heap[m]]; k=m; } } return top; };
    while (heap.length){
      const j = pop(); const lj = L[j];
      acc += lj*lj*D[j];
      if (s[j]){ if (!L[s[j]]) touched.push(s[j]); L[s[j]] += 0.5*lj; push(s[j]); }
      if (d[j]){ if (!L[d[j]]) touched.push(d[j]); L[d[j]] += 0.5*lj; push(d[j]); }
    }
    F[i] = acc - 1;
    for (const t of touched) L[t] = 0;
  }
  F[0] = 0;
  return { F: Array.from(F.subarray(1)), D: Array.from(D.subarray(1)) };
}
// sparse symmetric matrix as array of Maps (row -> Map(col -> value)), 0-based
function spNew(n){ return Array.from({length:n}, () => new Map()); }
function spAdd(M,i,j,v){ M[i].set(j, (M[i].get(j)||0) + v); }
function Ainverse(ped, Dvec){
  const n = ped.n, M = spNew(n);
  for (let i=1;i<=n;i++){
    const b = 1/Dvec[i-1], s = ped.sire[i], d = ped.dam[i], I = i-1;
    spAdd(M,I,I,b);
    if (s){ spAdd(M,I,s-1,-b/2); spAdd(M,s-1,I,-b/2); spAdd(M,s-1,s-1,b/4); }
    if (d){ spAdd(M,I,d-1,-b/2); spAdd(M,d-1,I,-b/2); spAdd(M,d-1,d-1,b/4); }
    if (s && d){ spAdd(M,s-1,d-1,b/4); spAdd(M,d-1,s-1,b/4); }
  }
  return M;
}
// numerator relationship between two animals (small pedigrees; tabular method on the ancestors only)
function relationship(ped, a, b){
  const need = new Set(); const walk = i => { if (!i || need.has(i)) return; need.add(i); walk(ped.sire[i]); walk(ped.dam[i]); }; walk(a); walk(b);
  const list = [...need].sort((x,y)=>x-y); const pos = new Map(list.map((v,k)=>[v,k])); const m = list.length;
  const A = Array.from({length:m}, () => new Float64Array(m));
  for (let k=0;k<m;k++){ const i=list[k], s=ped.sire[i], d=ped.dam[i];
    for (let q=0;q<k;q++){ const v = 0.5*((s?A[q][pos.get(s)]:0) + (d?A[q][pos.get(d)]:0)); A[k][q]=v; A[q][k]=v; }
    A[k][k] = 1 + ((s&&d) ? 0.5*A[pos.get(s)][pos.get(d)] : 0); }
  return A[pos.get(a)][pos.get(b)];
}

/* ---------- linear algebra ---------- */
function pcg(M, rhs, opts={}){ // sparse SPD solve, Jacobi preconditioner
  const n = rhs.length, maxIt = opts.maxIt || 5000, tol = opts.tol || 1e-10;
  const x = new Float64Array(n), r = Float64Array.from(rhs), z = new Float64Array(n), p = new Float64Array(n), q = new Float64Array(n);
  const diag = new Float64Array(n); for (let i=0;i<n;i++) diag[i] = M[i].get(i) || 1;
  const mult = (v,out) => { for (let i=0;i<n;i++){ let s=0; for (const [j,a] of M[i]) s += a*v[j]; out[i]=s; } };
  for (let i=0;i<n;i++){ z[i]=r[i]/diag[i]; p[i]=z[i]; }
  let rz = 0; for (let i=0;i<n;i++) rz += r[i]*z[i];
  const bnorm = Math.sqrt(rhs.reduce((s,v)=>s+v*v,0)) || 1; let it=0;
  for (; it<maxIt; it++){
    mult(p,q); let pq=0; for (let i=0;i<n;i++) pq += p[i]*q[i]; if (pq === 0) break;
    const alpha = rz/pq; let rn=0;
    for (let i=0;i<n;i++){ x[i]+=alpha*p[i]; r[i]-=alpha*q[i]; rn+=r[i]*r[i]; }
    if (Math.sqrt(rn)/bnorm < tol) { it++; break; }
    let rz2=0; for (let i=0;i<n;i++){ z[i]=r[i]/diag[i]; rz2+=r[i]*z[i]; }
    const beta = rz2/rz; rz = rz2; for (let i=0;i<n;i++) p[i] = z[i] + beta*p[i];
  }
  return { x: Array.from(x), iterations: it };
}
function dense(n,m){ return Array.from({length:n}, () => new Float64Array(m ?? n)); }
function choleskyInverse(A){ // SPD inverse via Cholesky (in place copy)
  const n = A.length, L = dense(n);
  for (let j=0;j<n;j++){ let s = A[j][j]; for (let k=0;k<j;k++) s -= L[j][k]*L[j][k]; if (s <= 0) throw new Error("Matrix is not positive definite"); L[j][j] = Math.sqrt(s);
    for (let i=j+1;i<n;i++){ let t = A[i][j]; for (let k=0;k<j;k++) t -= L[i][k]*L[j][k]; L[i][j] = t/L[j][j]; } }
  const Li = dense(n); // inverse of L (lower)
  for (let i=0;i<n;i++){ Li[i][i] = 1/L[i][i]; for (let j=0;j<i;j++){ let t=0; for (let k=j;k<i;k++) t -= L[i][k]*Li[k][j]; Li[i][j] = t/L[i][i]; } }
  const Inv = dense(n); for (let i=0;i<n;i++) for (let j=0;j<=i;j++){ let t=0; for (let k=i;k<n;k++) t += Li[k][i]*Li[k][j]; Inv[i][j]=t; Inv[j][i]=t; }
  return Inv;
}
function jacobiEigen(Ain){ // symmetric eigen decomposition; returns values desc + vectors (columns)
  const n = Ain.length, A = Ain.map(r => Float64Array.from(r)), V = dense(n); for (let i=0;i<n;i++) V[i][i]=1;
  for (let sweep=0; sweep<100; sweep++){
    let off = 0; for (let i=0;i<n;i++) for (let j=i+1;j<n;j++) off += A[i][j]*A[i][j]; if (off < 1e-22) break;
    for (let p=0;p<n;p++) for (let q=p+1;q<n;q++){ if (Math.abs(A[p][q]) < 1e-300) continue;
      const theta = (A[q][q]-A[p][p])/(2*A[p][q]); const t = Math.sign(theta||1)/(Math.abs(theta)+Math.sqrt(theta*theta+1)); const c = 1/Math.sqrt(t*t+1), s = t*c;
      for (let k=0;k<n;k++){ const akp=A[k][p], akq=A[k][q]; A[k][p]=c*akp-s*akq; A[k][q]=s*akp+c*akq; }
      for (let k=0;k<n;k++){ const apk=A[p][k], aqk=A[q][k]; A[p][k]=c*apk-s*aqk; A[q][k]=s*apk+c*aqk; }
      for (let k=0;k<n;k++){ const vkp=V[k][p], vkq=V[k][q]; V[k][p]=c*vkp-s*vkq; V[k][q]=s*vkp+c*vkq; } }
  }
  const ord = [...Array(n).keys()].sort((i,j)=>A[j][j]-A[i][i]);
  return { values: ord.map(i=>A[i][i]), vectors: ord.map(i => Array.from({length:n},(_,k)=>V[k][i])) };
}
// SVD of an r×c matrix through the eigen decomposition of the smaller cross-product
function svd(M){
  const r = M.length, c = M[0].length;
  if (c <= r){ const C = dense(c); for (let i=0;i<c;i++) for (let j=0;j<=i;j++){ let s=0; for (let k=0;k<r;k++) s+=M[k][i]*M[k][j]; C[i][j]=s; C[j][i]=s; }
    const {values, vectors} = jacobiEigen(C); const sv = values.map(v=>Math.sqrt(Math.max(0,v)));
    const U = vectors.map((v,k) => Array.from({length:r},(_,i)=>{ let s=0; for (let j=0;j<c;j++) s+=M[i][j]*v[j]; return sv[k]>1e-12? s/sv[k] : 0; }));
    return { s: sv, U, V: vectors }; }
  const t = svd(M[0].map((_,j)=>M.map(row=>row[j]))); return { s: t.s, U: t.V, V: t.U };
}

/* ---------- 5. Animal model BLUP ---------- */
/* records: [{id, y, fixed:{factor:level,...}}]; pedigree rows; h2 (or vA, vE).
   y = Xb + Za + e, var(a) = Aσ²a. Henderson's mixed-model equations solved by PCG.
   Fixed effects: all levels of the first factor; later factors with the first level absorbed (set to 0). */
function animalModel({records, pedigree, h2, vA, vE, exactLimit = 700}){
  const ped = preparePedigree([...(pedigree||[]), ...records.map(r=>({id:r.id}))]);
  const {F, D} = inbreeding(ped);
  const alpha = (vE != null && vA != null) ? vE/vA : (1-h2)/h2;
  const recs = records.filter(r => r.y != null && isFinite(r.y));
  const factors = recs.length ? Object.keys(recs[0].fixed||{}) : [];
  const levels = []; const colOf = new Map(); let nf = 0;
  factors.forEach((f,k) => { const lv = [...new Set(recs.map(r=>String(r.fixed[f])))].sort(); levels.push(lv);
    lv.forEach((l,q) => { if (k>0 && q===0) return; colOf.set(f+"\u0000"+l, nf++); }); });
  if (!factors.length){ colOf.set("mean", nf++); }
  const n = ped.n, N = nf + n, M = spNew(N), rhs = new Float64Array(N);
  for (const r of recs){
    const cols = factors.length ? factors.map(f => colOf.get(f+"\u0000"+String(r.fixed[f]))).filter(c=>c!==undefined) : [0];
    cols.push(nf + ped.idx.get(String(r.id)) - 1);
    for (const a of cols){ rhs[a] += r.y; for (const b of cols) spAdd(M,a,b,1); }
  }
  const Ai = Ainverse(ped, D);
  for (let i=0;i<n;i++) for (const [j,v] of Ai[i]) spAdd(M, nf+i, nf+j, alpha*v);
  const sol = pcg(M, Array.from(rhs));
  const fixed = []; factors.forEach((f,k) => levels[k].forEach((l,q) => fixed.push({factor:f, level:l, estimate: (k>0&&q===0) ? 0 : sol.x[colOf.get(f+"\u0000"+l)], absorbed: k>0&&q===0})));
  if (!factors.length) fixed.push({factor:"mean", level:"", estimate: sol.x[0]});
  // reliabilities: exact when the system is small enough to invert
  let rel = null;
  if (N <= exactLimit){
    const C = dense(N); for (let i=0;i<N;i++) for (const [j,v] of M[i]) C[i][j]=v;
    const keep = [...Array(N).keys()].filter(i => C[i][i] > 0);
    try { const Ci = choleskyInverse(keep.map(i => keep.map(j => C[i][j]))); const pos = new Map(keep.map((v,k)=>[v,k]));
      rel = Array.from({length:n}, (_,i) => { const k = pos.get(nf+i); return Math.max(0, 1 - Ci[k][k]*alpha/(1+F[i])); }); } catch(e){ rel = null; }
  }
  const nRec = new Map(); for (const r of recs) nRec.set(String(r.id), (nRec.get(String(r.id))||0)+1);
  const animals = ped.ids.map((id,i) => ({ id, sire: ped.sire[i+1] ? ped.ids[ped.sire[i+1]-1] : "", dam: ped.dam[i+1] ? ped.ids[ped.dam[i+1]-1] : "",
    records: nRec.get(id)||0, F: F[i], ebv: sol.x[nf+i], reliability: rel ? rel[i] : null, accuracy: rel ? Math.sqrt(rel[i]) : null, generation: ped.gen[i] }));
  return { animals, fixed, alpha, iterations: sol.iterations, nRecords: recs.length, nAnimals: n, meanF: mean(F), nInbred: F.filter(f=>f>0).length };
}

/* ---------- 6. Genomics: VanRaden (2008) G, PCA, GBLUP ---------- */
/* geno: array of {id, g: number[] (0/1/2, NaN missing)}. Missing genotypes are set to 2p. Monomorphic SNPs or MAF < mafMin are dropped. */
function genomicRelationship(geno, {mafMin = 0.01, callMin = 0.9} = {}){
  const n = geno.length, m0 = geno[0].g.length, p = new Float64Array(m0), cnt = new Float64Array(m0);
  for (const a of geno) for (let k=0;k<m0;k++){ const v=a.g[k]; if (isFinite(v)){ p[k]+=v; cnt[k]++; } }
  const keep = []; for (let k=0;k<m0;k++){ if (cnt[k] < callMin*n) continue; p[k] = p[k]/(2*cnt[k]); const maf = Math.min(p[k],1-p[k]); if (maf >= mafMin) keep.push(k); }
  const m = keep.length; if (m < 10) throw new Error("Too few informative SNPs after quality control");
  const Z = Array.from({length:n}, (_,i) => { const z = new Float32Array(m); for (let q=0;q<m;q++){ const k=keep[q], v=geno[i].g[k]; z[q] = (isFinite(v)?v:2*p[k]) - 2*p[k]; } return z; });
  let denom = 0; for (const k of keep) denom += 2*p[k]*(1-p[k]);
  const G = dense(n); for (let i=0;i<n;i++){ const zi=Z[i]; for (let j=0;j<=i;j++){ const zj=Z[j]; let s=0; for (let q=0;q<m;q++) s+=zi[q]*zj[q]; G[i][j]=s/denom; G[j][i]=G[i][j]; } }
  const diag = Array.from({length:n},(_,i)=>G[i][i]);
  return { G, ids: geno.map(a=>a.id), nSnp: m, nSnpRaw: m0, meanDiag: mean(diag), meanOff: n>1 ? (sum(G.map((r,i)=>sum(r)-r[i]))/(n*(n-1))) : NaN };
}
function pca(G, k = 3){ // eigenvectors of the centred G
  const n = G.length; const rm = G.map(r=>mean(r)), gm = mean(rm);
  const C = Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>G[i][j]-rm[i]-rm[j]+gm));
  // power iteration with deflation (n can be large; avoid full Jacobi)
  const vals = [], vecs = []; const total = C.reduce((s,r,i)=>s+r[i],0);
  for (let c=0;c<Math.min(k,n);c++){
    let v = Array.from({length:n},(_,i)=>Math.sin(i+1+c)); let lam = 0;
    for (let it=0; it<500; it++){ const w = new Float64Array(n); for (let i=0;i<n;i++){ let s=0; const r=C[i]; for (let j=0;j<n;j++) s+=r[j]*v[j]; w[i]=s; }
      for (let q=0;q<vecs.length;q++){ const u=vecs[q]; let d=0; for (let i=0;i<n;i++) d+=u[i]*w[i]; for (let i=0;i<n;i++) w[i]-=vals[q]*0+d*u[i]; }
      const nrm = Math.sqrt(w.reduce((s,x)=>s+x*x,0)) || 1; const nv = Array.from(w,x=>x/nrm); let diff=0; for (let i=0;i<n;i++) diff+=Math.abs(nv[i]-v[i]); v=nv; lam=nrm; if (diff < 1e-10) break; }
    vals.push(lam); vecs.push(v);
  }
  return { values: vals, vectors: vecs, pctVar: vals.map(v => total>0 ? 100*v/total : 0) };
}
/* GBLUP: records [{id, y, fixed}], G from genomicRelationship; h2. Uses G* = (1−w)G + wI (w = 0.01) for invertibility. */
function gblup({records, grm, h2, blend = 0.01}){
  const n = grm.ids.length, pos = new Map(grm.ids.map((id,i)=>[String(id),i]));
  const recs = records.filter(r => r.y != null && isFinite(r.y) && pos.has(String(r.id)));
  if (!recs.length) throw new Error("No phenotyped animals have genotypes");
  const factors = Object.keys(recs[0].fixed||{}); const colOf = new Map(); let nf = 0;
  factors.forEach((f,k) => [...new Set(recs.map(r=>String(r.fixed[f])))].sort().forEach((l,q) => { if (k>0&&q===0) return; colOf.set(f+"\u0000"+l, nf++); }));
  if (!factors.length) colOf.set("mean", nf++);
  const Gs = grm.G.map((r,i) => Array.from(r, (v,j) => (1-blend)*v + (i===j?blend:0)));
  const Gi = choleskyInverse(Gs); const alpha = (1-h2)/h2; const N = nf + n;
  const C = dense(N), rhs = new Float64Array(N);
  for (const r of recs){ const cols = factors.length ? factors.map(f=>colOf.get(f+"\u0000"+String(r.fixed[f]))).filter(c=>c!==undefined) : [0];
    cols.push(nf + pos.get(String(r.id))); for (const a of cols){ rhs[a]+=r.y; for (const b of cols) C[a][b]+=1; } }
  for (let i=0;i<n;i++) for (let j=0;j<n;j++) C[nf+i][nf+j] += alpha*Gi[i][j];
  const keep = [...Array(N).keys()].filter(i=>C[i][i]>0); const Ci = choleskyInverse(keep.map(i=>keep.map(j=>C[i][j]))); const kpos = new Map(keep.map((v,k)=>[v,k]));
  const x = keep.map((_,a) => keep.reduce((s,_,b)=>s+Ci[a][b]*rhs[keep[b]],0));
  const sol = new Float64Array(N); keep.forEach((v,k)=>sol[v]=x[k]);
  const phen = new Set(recs.map(r=>String(r.id)));
  return { animals: grm.ids.map((id,i) => { const k = kpos.get(nf+i); const rel = Math.max(0, 1 - Ci[k][k]*alpha/Gs[i][i]);
      return { id, phenotyped: phen.has(String(id)), gebv: sol[nf+i], reliability: rel, accuracy: Math.sqrt(rel) }; }),
    alpha, nRecords: recs.length };
}

/* ---------- 7. Field trials (RCBD): ANOVA and genetic parameters ---------- */
/* data: [{gen, rep, values:{trait: number}}]; balanced RCBD required.
   basis "mean": σ²p = σ²g + σ²e/r (entry-mean); "plot": σ²p = σ²g + σ²e (Johnson et al. 1955). k = selection differential (2.063 at 5%). */
const K_SEL = {"5":2.063, "10":1.755, "1":2.665, "20":1.400};
function rcbdAnova(data, trait){
  const gens = [...new Set(data.map(d=>String(d.gen)))], reps = [...new Set(data.map(d=>String(d.rep)))];
  const g = gens.length, r = reps.length; const cell = new Map();
  for (const d of data){ const v = d.values[trait]; if (v == null || !isFinite(v)) continue; const key = d.gen+"\u0000"+d.rep; if (cell.has(key)) throw new Error(`${trait}: genotype ${d.gen} appears twice in replication ${d.rep}`); cell.set(key, +v); }
  const missing = []; for (const ge of gens) for (const re of reps) if (!cell.has(ge+"\u0000"+re)) missing.push(`${ge} in rep ${re}`);
  if (missing.length) throw new Error(`${trait}: unbalanced trial, missing ${missing.slice(0,5).join(", ")}${missing.length>5?` and ${missing.length-5} more`:""}`);
  const y = (ge,re) => cell.get(ge+"\u0000"+re);
  const all = [...cell.values()], GM = mean(all), CF = sq(sum(all))/all.length;
  const SSt = sum(all.map(v=>v*v)) - CF;
  const gMeans = gens.map(ge => mean(reps.map(re=>y(ge,re)))), rMeans = reps.map(re => mean(gens.map(ge=>y(ge,re))));
  const SSg = r*sum(gMeans.map(m=>sq(m-GM))), SSr = g*sum(rMeans.map(m=>sq(m-GM))), SSe = SSt - SSg - SSr;
  const dfg = g-1, dfr = r-1, dfe = dfg*dfr; const MSg = SSg/dfg, MSr = SSr/dfr, MSe = SSe/dfe;
  return { trait, gens, reps, g, r, GM, gMeans, SS:{gen:SSg, rep:SSr, err:SSe, tot:SSt}, df:{gen:dfg, rep:dfr, err:dfe, tot:all.length-1},
    MS:{gen:MSg, rep:MSr, err:MSe}, F:{gen:MSg/MSe, rep:MSr/MSe}, p:{gen:pF(MSg/MSe,dfg,dfe), rep:pF(MSr/MSe,dfr,dfe)},
    CV: 100*Math.sqrt(MSe)/GM, LSD5: tInv2(0.05,dfe)*Math.sqrt(2*MSe/r), cell:y };
}
function geneticParameters(a, {basis = "mean", sel = "5"} = {}){
  const vg = Math.max(0, (a.MS.gen - a.MS.err)/a.r), ve = a.MS.err, vp = basis === "plot" ? vg + ve : vg + ve/a.r;
  const H2 = vp > 0 ? vg/vp : 0, k = K_SEL[sel] || 2.063, GA = k*Math.sqrt(vp)*H2;
  return { trait:a.trait, mean:a.GM, range:[Math.min(...a.gMeans), Math.max(...a.gMeans)], vg, ve, vp, negativeVg: a.MS.gen < a.MS.err,
    GCV: 100*Math.sqrt(vg)/a.GM, PCV: 100*Math.sqrt(vp)/a.GM, ECV: 100*Math.sqrt(ve)/a.GM, H2, GA, GAM: 100*GA/a.GM, k, basis,
    CV: a.CV, LSD5: a.LSD5, pGen: a.p.gen };
}
// genotypic and phenotypic correlations from analysis of covariance (MCP via the sum of traits)
function traitCorrelations(data, traits, opts={}){
  const A = Object.fromEntries(traits.map(t => [t, rcbdAnova(data,t)]));
  const r = A[traits[0]].r, g = A[traits[0]].g, basis = opts.basis || "mean";
  const comp = (x,y) => { if (x===y){ const a=A[x]; const vg=(a.MS.gen-a.MS.err)/r, ve=a.MS.err; return {cg:vg, ce:ve}; }
    const s = rcbdAnova(data.map(d => ({gen:d.gen, rep:d.rep, values:{s:(+d.values[x])+(+d.values[y])}})), "s");
    const mcpG = (s.MS.gen - A[x].MS.gen - A[y].MS.gen)/2, mcpE = (s.MS.err - A[x].MS.err - A[y].MS.err)/2;
    return {cg:(mcpG-mcpE)/r, ce:mcpE}; };
  const C = {}; for (const x of traits) for (const y of traits) C[x+"|"+y] = comp(x,y);
  const vp = (x,y) => { const c=C[x+"|"+y]; return c.cg + (basis==="plot" ? c.ce : c.ce/r); };
  const rg = {}, rp = {}, pp = {};
  for (const x of traits) for (const y of traits){ const k=x+"|"+y; const cgx=Math.max(1e-300,C[x+"|"+x].cg), cgy=Math.max(1e-300,C[y+"|"+y].cg);
    rg[k] = (C[x+"|"+x].cg>0 && C[y+"|"+y].cg>0) ? C[k].cg/Math.sqrt(cgx*cgy) : NaN;
    rp[k] = vp(x,y)/Math.sqrt(vp(x,x)*vp(y,y));
    const t = rp[k]*Math.sqrt((g-2)/Math.max(1e-12,1-rp[k]*rp[k])); pp[k] = x===y ? 0 : pT2(Math.abs(t), g-2); }
  const covG = {}, covP = {}; for (const x of traits) for (const y of traits){ covG[x+"|"+y] = C[x+"|"+y].cg; covP[x+"|"+y] = vp(x,y); }
  return { traits, rg, rp, pRp: pp, nGen: g, covG, covP };
}
// path analysis: direct effects P = R⁻¹ r_y; indirect effects; residual √(1 − Σ P_i r_iy)
function pathAnalysis(corr, traits, target){
  const xs = traits.filter(t => t !== target), R = xs.map(a => xs.map(b => corr[a+"|"+b])), ry = xs.map(a => corr[a+"|"+target]);
  if (R.flat().some(v => !isFinite(v))) throw new Error("Correlations not available for all traits");
  const Ri = choleskyInverse(R); const P = xs.map((_,i) => xs.reduce((s,_,j)=>s+Ri[i][j]*ry[j],0));
  const R2 = sum(P.map((p,i)=>p*ry[i]));
  return { target, traits: xs, direct: P, indirect: xs.map((_,i)=>xs.map((_,j)=> i===j ? P[i] : R[i][j]*P[j])), total: ry, residual: Math.sqrt(Math.max(0,1-R2)), R2 };
}

/* ---------- 8. Multi-environment trials: G×E and stability ---------- */
/* data: [{gen, env, rep?, y}] (plot data) or one value per gen×env (means). */
function metAnalysis(data){
  const gens = [...new Set(data.map(d=>String(d.gen)))], envs = [...new Set(data.map(d=>String(d.env)))];
  const G = gens.length, E = envs.length; if (G < 3 || E < 3) throw new Error("At least 3 genotypes and 3 environments are needed");
  const cellVals = new Map(); for (const d of data){ if (d.y==null||!isFinite(d.y)) continue; const k=d.gen+"\u0000"+d.env; if(!cellVals.has(k)) cellVals.set(k,[]); cellVals.get(k).push({rep:d.rep, y:+d.y}); }
  const miss = []; for (const g of gens) for (const e of envs) if (!cellVals.has(g+"\u0000"+e)) miss.push(`${g} in ${e}`);
  if (miss.length) throw new Error(`Missing genotype × environment combinations: ${miss.slice(0,5).join(", ")}${miss.length>5?` and ${miss.length-5} more`:""}`);
  const Y = gens.map(g => envs.map(e => mean(cellVals.get(g+"\u0000"+e).map(o=>o.y))));
  const reps = [...new Set([...cellVals.values()].map(a=>a.length))]; const r = reps.length===1 ? reps[0] : null;
  const gm = gens.map((_,i)=>mean(Y[i])), em = envs.map((_,j)=>mean(Y.map(row=>row[j]))), GM = mean(gm);
  const GE = Y.map((row,i)=>row.map((v,j)=>v-gm[i]-em[j]+GM));
  // combined ANOVA (needs equal replication r ≥ 2 with rep labels)
  let anova = null, MSe = null;
  if (r && r >= 2){
    const all = data.filter(d=>d.y!=null&&isFinite(d.y)).map(d=>+d.y), N = all.length, CF = sq(sum(all))/N;
    const SSt = sum(all.map(v=>v*v)) - CF, SSe_env = r*G*sum(em.map(m=>sq(m-GM))), SSg = r*E*sum(gm.map(m=>sq(m-GM))), SSge = r*sum(GE.flat().map(v=>v*v));
    let SSrep = 0; for (const e of envs){ const byRep = new Map(); for (const d of data) if (String(d.env)===e && isFinite(d.y)){ const k=String(d.rep); byRep.set(k,(byRep.get(k)||0)+(+d.y)); }
      const em_ = em[envs.indexOf(e)]; for (const tot of byRep.values()) SSrep += G*sq(tot/G - em_); }
    const SSerr = SSt - SSe_env - SSrep - SSg - SSge;
    const df = {env:E-1, rep:E*(r-1), gen:G-1, ge:(G-1)*(E-1), err:E*(r-1)*(G-1), tot:N-1}; MSe = SSerr/df.err;
    const MSrep = SSrep/df.rep;
    anova = [ {source:"Environment", df:df.env, SS:SSe_env, MS:SSe_env/df.env, F:(SSe_env/df.env)/MSrep, p:pF((SSe_env/df.env)/MSrep, df.env, df.rep), test:"rep(env)"},
      {source:"Replication within environment", df:df.rep, SS:SSrep, MS:MSrep, F:MSrep/MSe, p:pF(MSrep/MSe, df.rep, df.err)},
      {source:"Genotype", df:df.gen, SS:SSg, MS:SSg/df.gen, F:(SSg/df.gen)/MSe, p:pF((SSg/df.gen)/MSe, df.gen, df.err)},
      {source:"Genotype × environment", df:df.ge, SS:SSge, MS:SSge/df.ge, F:(SSge/df.ge)/MSe, p:pF((SSge/df.ge)/MSe, df.ge, df.err)},
      {source:"Pooled error", df:df.err, SS:SSerr, MS:MSe},
      {source:"Total", df:df.tot, SS:SSt} ];
    anova.forEach(a => a.pctSS = a.source!=="Total" && a.source!=="Pooled error" ? 100*a.SS/SSt : null);
  }
  // Eberhart & Russell (1966) / Finlay & Wilkinson (1963)
  const I = em.map(m=>m-GM), sI2 = sum(I.map(x=>x*x));
  const stab = gens.map((g,i) => {
    const b = sum(Y[i].map((v,j)=>v*I[j]))/sI2;
    const dev = Y[i].map((v,j)=> v - gm[i] - b*I[j]); const sdev = sum(dev.map(x=>x*x));
    const S2d = sdev/(E-2) - (MSe!=null ? MSe/r : 0);
    const W = sum(GE[i].map(x=>x*x)) * (r||1);                              // Wricke's ecovalence (plot units if r known)
    const seB = Math.sqrt((sdev/(E-2))/sI2); const tB = (b-1)/seB;
    return { gen:g, mean:gm[i], b, seB, pB1: pT2(Math.abs(tB), E-2), S2d, pS2d: MSe!=null ? pF((sdev/(E-2))/(MSe/r), E-2, anova[4].df) : null, W, Wpct: 0, R2: 1 - sdev/sum(Y[i].map(v=>sq(v-gm[i]))) };
  });
  const Wt = sum(stab.map(s=>s.W)); stab.forEach(s => s.Wpct = 100*s.W/Wt);
  // AMMI: SVD of the interaction matrix; scores scaled by √λ (symmetric)
  const sv = svd(GE); const nAx = Math.min(G-1, E-1);
  const lam = sv.s.slice(0, nAx), ssAx = lam.map(l => (r||1)*l*l), ssGE = sum(ssAx) || 1;
  const ammiAxes = lam.map((l,k) => { const df = G + E - 1 - 2*(k+1); return { axis:`IPCA${k+1}`, singular:l, SS:ssAx[k], pct:100*ssAx[k]/ssGE, df, MS: df>0? ssAx[k]/df : NaN,
      F: (df>0 && MSe!=null) ? (ssAx[k]/df)/MSe : null, p: (df>0 && MSe!=null) ? pF((ssAx[k]/df)/MSe, df, anova[4].df) : null }; });
  const gScore = (i,k) => sv.U[k][i]*Math.sqrt(lam[k]), eScore = (j,k) => sv.V[k][j]*Math.sqrt(lam[k]);
  const ratio = ssAx[1] ? ssAx[0]/ssAx[1] : 0;
  stab.forEach((s,i) => { s.ipca1 = gScore(i,0); s.ipca2 = nAx>1 ? gScore(i,1) : 0; s.ASV = Math.sqrt(sq(ratio*s.ipca1) + sq(s.ipca2)); });
  const rankBy = (key, asc) => { const ord = [...stab].sort((a,b)=> asc ? a[key]-b[key] : b[key]-a[key]); ord.forEach((s,k)=>s["rank_"+key]=k+1); };
  rankBy("mean", false); rankBy("ASV", true); rankBy("W", true);
  stab.forEach(s => s.YSI = s.rank_mean + s.rank_ASV);
  rankBy("YSI", true);
  const envTable = envs.map((e,j) => ({ env:e, mean:em[j], index:I[j], ipca1:eScore(j,0), ipca2:nAx>1?eScore(j,1):0, best: gens[Y.map(row=>row[j]).indexOf(Math.max(...Y.map(row=>row[j])))] }));
  // GGE biplot: environment-centred table, SVD, symmetric scaling
  const T = Y.map(row => row.map((v,j)=>v-em[j]));
  const sg = svd(T); const tot = sum(sg.s.map(x=>x*x)) || 1;
  const gge = { pc1: 100*sq(sg.s[0])/tot, pc2: 100*sq(sg.s[1]||0)/tot,
    gen: gens.map((g,i)=>({gen:g, x: sg.U[0][i]*Math.sqrt(sg.s[0]), y: (sg.U[1]?sg.U[1][i]:0)*Math.sqrt(sg.s[1]||0), mean:gm[i]})),
    env: envs.map((e,j)=>({env:e, x: sg.V[0][j]*Math.sqrt(sg.s[0]), y: (sg.V[1]?sg.V[1][j]:0)*Math.sqrt(sg.s[1]||0)})) };
  // orient PC1 so that genotype scores correlate positively with genotype means
  const c1 = sum(gge.gen.map((p,i)=>p.x*(gm[i]-GM))); if (c1 < 0){ gge.gen.forEach(p=>p.x=-p.x); gge.env.forEach(p=>p.x=-p.x); }
  return { gens, envs, G, E, r, Y, GM, gMeans:gm, eMeans:em, anova, MSe, stability:stab, ammi:ammiAxes, envTable, gge };
}
// convex hull (monotone chain) for the which-won-where polygon
function convexHull(pts){ const p = [...pts].sort((a,b)=>a.x-b.x||a.y-b.y); if (p.length < 3) return p;
  const cr = (o,a,b) => (a.x-o.x)*(b.y-o.y)-(a.y-o.y)*(b.x-o.x); const lo=[], up=[];
  for (const q of p){ while(lo.length>=2 && cr(lo[lo.length-2],lo[lo.length-1],q)<=0) lo.pop(); lo.push(q); }
  for (const q of [...p].reverse()){ while(up.length>=2 && cr(up[up.length-2],up[up.length-1],q)<=0) up.pop(); up.push(q); }
  return lo.slice(0,-1).concat(up.slice(0,-1)); }

/* ---------- 9. Selection index (Smith 1936; Hazel 1943) ---------- */
// b = P⁻¹ G a ; P, G: phenotypic and genetic (co)variance matrices; a: economic weights
function selectionIndex(P, Gm, a){ const Pi = choleskyInverse(P); const Ga = Gm.map(row => sum(row.map((v,j)=>v*a[j])));
  const b = Pi.map(row => sum(row.map((v,j)=>v*Ga[j]))); const sI = Math.sqrt(sum(b.map((bi,i)=>bi*sum(P[i].map((v,j)=>v*b[j]))))); const sH = Math.sqrt(sum(a.map((ai,i)=>ai*sum(Gm[i].map((v,j)=>v*a[j])))));
  return { b, sdIndex:sI, sdAggregate:sH, accuracy: sI/sH, gainPerUnitI: Gm.map(row => sum(row.map((v,j)=>v*b[j]))/sI) }; }

const grmJob = o => genomicRelationship(o.geno, {mafMin:o.mafMin, callMin:o.callMin});
return { grmJob, normInv, intensity, selectionResponse, cross, crossPerformance, ROTATION_H, COMPOSITE_H, MATING_F, effectiveSize,
  preparePedigree, inbreeding, Ainverse, relationship, animalModel, genomicRelationship, pca, gblup,
  rcbdAnova, geneticParameters, traitCorrelations, pathAnalysis, metAnalysis, convexHull, selectionIndex,
  pF, pT2, tInv2, svd, jacobiEigen, choleskyInverse, K_SEL };
})();
if (typeof module !== "undefined") module.exports = GEN;
