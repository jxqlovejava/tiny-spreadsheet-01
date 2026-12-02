import{mkdirSync as a,readdirSync as b,readFileSync as c,writeFileSync as d}from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const E={D:{e:'#DIV/0!'},V:{e:'#VALUE!'},R:{e:'#REF!'},N:{e:'#NAME?'},A:{e:'#N/A'},U:{e:'#NUM!'},C:{e:'#CIRC!'}};
const isE=v=>v?.e!==void 0;
const fl=Math.floor;
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
let m,R,V;
function parse(src){
 const ts=[];let i=0;R=[];
 TOK.lastIndex=0;
 while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
 const op=v=>ts[i]?.[5]===v;
 const bin=(n,o)=>()=>{let a=n();while(ts[i]&&o.includes(ts[i][5]))a=['b',ts[i++][5],a,n()];return a;};
 const prim=()=>{
  const t=ts[i++];
  if(t[1])return['l',+t[1]];
  if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
  if(t[3]){
   const[p,q=p]=t[3].replaceAll('$','').split(':').map(at);
   const g=[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])];
   R.push(g);
   return['g',g,p===q];
  }
  if(t[4]){
   const w=t[4].toUpperCase(),a=[];
   if(!op('('))return w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['m',w];
   for(i++;!op(')');op(',')&&i++)a.push(cmp());
   i++;
   return['f',w,a];
  }
  const e=cmp();i++;return e;
 };
 const un=()=>(op('-')||op('+')?['n',ts[i++][5],un()]:prim());
 const pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a;};
 const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
 return cmp();
}
const dt=(y,mo,d)=>Date.UTC(y,mo-1,d)/864e5+25569;
const cv=n=>{const t=new Date((n-25569)*864e5);return[t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()];};
const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const TN=v=>typeof v=='number'?v:v===null?0:isE(v)?v:typeof v=='boolean'?(v?1:0):(m=NR.exec(v))?+m[1]/(m[2]?100:1):E.V;
const TT=v=>typeof v=='string'?v:v===null?'':isE(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):v===0?'0':''+(+v.toPrecision(15));
const TB=v=>typeof v=='boolean'?v:isE(v)?v:v===null?false:typeof v=='number'?v!==0:(v=v.toUpperCase())==='TRUE'?true:v==='FALSE'?false:E.V;
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const ord=(a,b)=>{a??=typeof b=='number'?0:typeof b=='string'?'':false;b??=typeof a=='number'?0:typeof a=='string'?'':false;const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;if(x===1)a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0;};
const fin=x=>Number.isFinite(x)?x:E.U;
function workbook(text){
 const cells=new Map(),order=[],forms=[];
 for(const line of text.split('\n')){
  if(!line)continue;
  const[ref,s]=line.split('\t'),[c,r]=at(ref),x={};
  if(s[0]==='='){x.a=parse(s.slice(1));x.q=R;order.push(ref);forms.push(x);}else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
  cells.set(r*32+c,x);
 }
 for(const f of forms){const d=new Set();for(const q of f.q)for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++){const g=cells.get(r*32+c);if(g&&g.a)d.add(g);}f.d=[...d];}
 const circ=new Set();
 for(const f of forms){
  const s=new Set([f]),st=[...f.d];let x;
  while(x=st.pop()){if(x===f){circ.add(f);break;}if(!s.has(x)){s.add(x);st.push(...x.d);}}
 }
 const get=(c,r)=>{const x=cells.get(r*32+c);if(!x)return null;if(!('v'in x))x.v=circ.has(x)?E.C:(V=ev(x.a))===null?0:V;return x.v;};
 const rect=n=>n[0]==='g'?n[1]:null;
 const all=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o;};
 const nums=a=>{const o=[];for(const n of a){const q=rect(n);if(q){for(const v of all(q)){if(isE(v))return v;if(typeof v=='number')o.push(v);}}else{const v=TN(ev(n));if(isE(v))return v;o.push(v);}}return o;};
 const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||isE(x)||rk(x)!==rk(v))continue;const o=ord(x,v);if(t===0){if(o===0)return k;continue;}if(t===1?o<=0:o>=0)f=k;else break;}return f;};
 const wh=v=>isE(v)?v:Math.trunc(v);
 const cnt=(a,l,h)=>a.length>=l&&a.length<=h;
 const sm=x=>x.reduce((s,v)=>s+v,0);
 const ex=(a,h)=>{const x=nums(a);if(isE(x))return x;let y=x.length?x[0]:0;for(const v of x)if(h?v>y:v<y)y=v;return y;};
 const F={
  SUM:a=>{const x=nums(a);return isE(x)?x:fin(sm(x));},
  AVERAGE:a=>{const x=nums(a);if(isE(x))return x;return x.length?fin(sm(x)/x.length):E.D;},
  MIN:a=>ex(a,0),
  MAX:a=>ex(a,1),
  COUNT:a=>{let n=0;for(const x of a){const q=rect(x);if(q){for(const v of all(q))if(typeof v=='number')n++;continue;}const v=ev(x);if(typeof v=='number')n++;else if(typeof v=='boolean'||(typeof v=='string'&&!isE(TN(v))))n++;}return n;},
  IF:a=>{if(!cnt(a,2,3))return E.V;const c=TB(ev(a[0]));if(isE(c))return c;if(c)return ev(a[1]);return a.length===3?ev(a[2]):false;},
  VLOOKUP:a=>{if(!cnt(a,3,4))return E.V;const v=ev(a[0]);if(isE(v))return v;if(v===null)return E.A;const q=rect(a[1]);if(!q)return E.V;const col=wh(TN(ev(a[2])));if(isE(col))return col;const ap=a.length===4?TB(ev(a[3])):true;if(isE(ap))return ap;if(col<1)return E.V;if(col>q[2]-q[0]+1)return E.R;const k=look(v,all([q[0],q[1],q[0],q[3]]),ap?1:0);if(k<0)return E.A;return get(q[0]+col-1,q[1]+k);},
  INDEX:a=>{if(!cnt(a,2,3))return E.V;const q=rect(a[0]);if(!q)return E.V;let row=wh(TN(ev(a[1])));if(isE(row))return row;let col=1;if(a.length===3){col=wh(TN(ev(a[2])));if(isE(col))return col;}else if(q[1]===q[3]&&q[2]>q[0]){col=row;row=1;}if(row<1||col<1)return E.V;if(row>q[3]-q[1]+1||col>q[2]-q[0]+1)return E.R;return get(q[0]+col-1,q[1]+row-1);},
  MATCH:a=>{if(!cnt(a,2,3))return E.V;const v=ev(a[0]);if(isE(v))return v;if(v===null)return E.A;const q=rect(a[1]);if(!q)return E.V;let t=1;if(a.length===3){t=wh(TN(ev(a[2])));if(isE(t))return t;t=Math.sign(t);}if(q[1]!==q[3]&&q[0]!==q[2])return E.A;const k=look(v,all(q),t);return k<0?E.A:k+1;},
  CONCAT:a=>{let s='';for(const n of a){const q=rect(n);for(const v of q?all(q):[ev(n)]){const t=TT(v);if(isE(t))return t;s+=t;}}return s;},
  LEFT:a=>side(a,1),
  RIGHT:a=>side(a,0),
  LEN:a=>{if(!cnt(a,1,1))return E.V;const t=TT(ev(a[0]));return isE(t)?t:t.length;},
  DATE:a=>{if(!cnt(a,3,3))return E.V;const p=[];for(const n of a){const x=wh(TN(ev(n)));if(isE(x))return x;p.push(x);}if(p[0]<1900||p[0]>9999)return E.U;const t=p[0]*12+p[1]-1,yy=fl(t/12),s=dt(yy,t-yy*12+1,1)+p[2]-1;if(!(s>=61&&s<=2958465))return E.U;return s;},
  YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2),
 };
 const side=(a,l)=>{if(!cnt(a,1,2))return E.V;const t=TT(ev(a[0]));if(isE(t))return t;const n=a.length===2?wh(TN(ev(a[1]))):1;if(isE(n))return n;if(n<0)return E.V;return l?t.slice(0,n):n===0?'':t.slice(-n);};
 const part=(a,k)=>{if(!cnt(a,1,1))return E.V;let n=TN(ev(a[0]));if(isE(n))return n;if((n=fl(n))<61||n>2958465)return E.U;return cv(n)[k];};
 function ev(n){
  const k=n[0];
  if(k==='l')return n[1];
  if(k==='g')return n[2]?get(n[1][0],n[1][1]):E.V;
  if(k==='m')return E.N;
  if(k==='n'){const v=ev(n[2]);if(n[1]==='+')return v;const x=TN(v);return isE(x)?x:-x||0;}
  if(k==='p'){const x=TN(ev(n[1]));return isE(x)?x:x/100;}
  if(k==='f'){const f=F[n[1]];return f?f(n[2]):E.N;}
  return B(n[1],ev(n[2]),ev(n[3]));
 }
 function B(o,a,b){
  if(o==='&'){const s=TT(a);if(isE(s))return s;const t=TT(b);return isE(t)?t:s+t;}
  if('=<>'.includes(o[0])){if(isE(a))return a;if(isE(b))return b;const r=ord(a,b);return o==='='?r===0:o==='<>'?r!==0:o==='<'?r<0:o==='>'?r>0:o==='<='?r<=0:r>=0;}
  const x=TN(a);if(isE(x))return x;const y=TN(b);if(isE(y))return y;
  if(o==='+')return fin(x+y);
  if(o==='-')return fin(x-y);
  if(o==='*')return fin(x*y);
  if(o==='/')return y===0?E.D:fin(x/y);
  if(x===0)return y===0?E.U:y<0?E.D:0;
  const p=Math.pow(x,y);
  return p!==p?E.U:fin(p);
 }
 const fmt=v=>isE(v)?v.e:typeof v=='string'?JSON.stringify(v):typeof v=='boolean'?(v?'TRUE':'FALSE'):''+(v===0?0:v);
 return order.map(ref=>ref+'\t'+fmt(get(...at(ref)))+'\n').join('');
}
for(const id of b(I)){a(O+'/'+id,{recursive:true});d(O+'/'+id+'/values.txt',workbook(c(I+'/'+id+'/workbook.txt','utf8')));}
