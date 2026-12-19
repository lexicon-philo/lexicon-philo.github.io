window.LexiconPassage=(()=>{
 const E=window.LexiconEngine;
 const books=[...E.ot.map((code,i)=>({code,name:E.otNames[i],number:i+1,lang:'he'})),...E.nt.map((code,i)=>({code,name:E.ntNames[i],number:i+40,lang:'gr',index:i}))];
 function parseReference(input){
  const m=input.trim().match(/^(.+?)\s+(\d+)(?:\s*[:,.]\s*(\d+)(?:\s*(?:[-–—]|a)\s*(\d+))?(?:\s*(?:em diante|e seguintes))?)?$/i);
  if(!m)throw Error('Informe livro e capítulo; se quiser, acrescente versículo ou intervalo.');
  const k=E.norm(m[1]);const book=books.find(b=>[E.norm(b.name),E.norm(b.code)].includes(k))||books.find(b=>({'mt':'Mateus','jz':'Juízes','gn':'Gênesis','jo':'João','sl':'Salmos','rm':'Romanos','lc':'Lucas','mc':'Marcos'})[k]===b.name);
  if(!book)throw Error('Livro não identificado. Use o nome completo em português.');
  const chapter=Number(m[2]),start=m[3]?Number(m[3]):1,end=m[4]?Number(m[4]):m[3]&&!/em diante|seguintes/i.test(input)?start:Infinity;
  if(chapter<1||start<1||end<start)throw Error('Referência inválida.');
  return {book,chapter,start,end};
 }
 function parseGreek(t,ch){const g=new Map();for(const row of t.split(/\r?\n/)){const a=row.trim().split(/\s+/);if(a.length<7||!/^\d{6}$/.test(a[0])||Number(a[0].slice(2,4))!==ch)continue;const n=Number(a[0].slice(4,6));if(!g.has(n))g.set(n,[]);g.get(n).push({text:a[3],word:a[4],lemma:a[6],pos:a[1],morph:a[2]});}return [...g].map(([verse,tokens])=>({verse,tokens}));}
 function parseHebrew(t,ch){return E.elements(E.xml(t),'verse').filter(v=>Number((v.getAttribute('osisID')||'').split('.')[1])===ch).map(v=>({verse:Number(v.getAttribute('osisID').split('.')[2]),tokens:E.elements(v,'w').map(w=>({text:w.textContent.replace(/\//g,''),word:w.textContent.replace(/\//g,''),lemma:w.getAttribute('lemma')||'',morph:w.getAttribute('morph')||''}))}));}
 const codes='GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' ');
 const interRepo='josafams/biblia-interlinear';
 function parseInterlinear(raw,code,chapter){
  const m=raw.trim().match(/^__cap\("([A-Z0-9]+\.\d+)",\s*(\{[\s\S]*\})\);?$/);
  if(!m||m[1]!==code+'.'+chapter)throw Error('Formato de capítulo desconhecido');
  const d=JSON.parse(m[2]);if(d.book!==code||Number(d.chapter)!==chapter||!Array.isArray(d.v))throw Error('Capítulo divergente');
  return new Map(d.v.filter(v=>Number.isInteger(v.n)&&typeof v.b==='string').map(v=>[v.n,{text:v.b,tokens:Array.isArray(v.w)?v.w:[],align:Array.isArray(v.a)?v.a:[],source:'https://github.com/'+interRepo+'/blob/gh-pages/dados/cap/'+code+'/'+chapter+'.js'}]));
 }
 const interCache=new Map();
 async function interlinear(book,chapter){
  const code=codes[book.number-1],key=code+'.'+chapter;
  if(!interCache.has(key)){const p=E.read(interRepo,'dados/cap/'+code+'/'+chapter+'.js','gh-pages').then(raw=>parseInterlinear(raw,code,chapter));interCache.set(key,p);p.catch(()=>interCache.delete(key));}
  return interCache.get(key);
 }
 async function translation(book,chapter){const m=await interlinear(book,chapter);return new Map([...m].map(([n,x])=>[n,x.text]));}
 async function verseTranslation(reference){const r=parseReference(reference);return (await interlinear(r.book,r.chapter)).get(r.start)||null;}
 function matchingIndexes(r,data){
  if(!data)return [];const lemma=r.lemma?E.norm(r.lemma):'',form=r.word?E.norm(r.word):'';
  return data.tokens.map((t,i)=>Array.isArray(t)&&((form&&E.norm(t[0])===form)||(lemma&&E.norm(t[5])===lemma))?i:-1).filter(i=>i>=0);
 }
 function equivalent(r,data){return [...new Set(matchingIndexes(r,data).map(i=>data.tokens[i][2]).filter(x=>typeof x==='string'&&x.trim()))];}
 function alignedRanges(r,data){
  if(!data||typeof data.text!=='string')return [];const indexes=new Set(matchingIndexes(r,data)),segments=[];
  for(const row of data.align||[]){if(!Array.isArray(row)||!indexes.has(row[0]))continue;
   for(let i=1;i+1<row.length;i+=2){const start=row[i],end=row[i+1];if(Number.isInteger(start)&&Number.isInteger(end)&&start>=0&&end>start&&end<=data.text.length)segments.push([start,end]);}
  }
  segments.sort((a,b)=>a[0]-b[0]);const merged=[];
  for(const x of segments){const last=merged.at(-1);if(last&&x[0]<=last[1])last[1]=Math.max(last[1],x[1]);else merged.push(x.slice());}
  return merged;
 }
 async function load(input){
  const ref=parseReference(input),b=ref.book,repo=b.lang==='gr'?'morphgnt/sblgnt':'openscriptures/morphhb',path=b.lang==='gr'?(61+b.index)+'-'+b.code+'-morphgnt.txt':'wlc/'+b.code+'.xml';
  const [o,p]=await Promise.allSettled([E.read(repo,path),translation(b,ref.chapter)]);
  if(o.status!=='fulfilled')throw Error('Não foi possível acessar o texto original. Tente novamente.');
  const all=b.lang==='gr'?parseGreek(o.value,ref.chapter):parseHebrew(o.value,ref.chapter);
  if(!all.length)throw Error('Capítulo não encontrado na edição consultada.');
  const verses=all.filter(v=>v.verse>=ref.start&&v.verse<=ref.end);
  if(!verses.length)throw Error('Versículo não encontrado.');
  const map=p.status==='fulfilled'?p.value:new Map();
  for(const v of all)v.pt=map.get(v.verse)||null;
  return {...ref,all,verses,source:'https://github.com/'+repo+'/blob/master/'+path,translationOK:map.size>0};
 }
 return {books,parseReference,parseGreek,parseHebrew,load,translation,parseInterlinear,verseTranslation,equivalent,alignedRanges};
})();
