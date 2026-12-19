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
 async function translation(book,chapter){
  const url=new URL('https://datasets-server.huggingface.co/filter');url.search=new URLSearchParams({dataset:'k-mktr/biblia_livre_pt',config:'default',split:'train',where:'"book_number"='+book.number+' AND "chapter"='+chapter,length:'100',offset:'0'});
  const c=new AbortController(),timer=setTimeout(()=>c.abort(),15000);
  try{const r=await fetch(url,{signal:c.signal});if(!r.ok)throw Error('Tradução indisponível');const d=await r.json();if(!Array.isArray(d.rows))throw Error('Formato não reconhecido');return new Map(d.rows.map(x=>[Number(x.row.verse_number),x.row.text]));}finally{clearTimeout(timer);}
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
 return {books,parseReference,parseGreek,parseHebrew,load,translation};
})();
