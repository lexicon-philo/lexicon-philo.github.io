/* LEXICON-PHILO: source retrieval, not generated scholarship. */
window.LexiconEngine=(()=>{
 const norm=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/ς/g,'σ').replace(/[^\p{L}\p{N}]/gu,'');
 const greek=s=>/[\u0370-\u03ff\u1f00-\u1fff]/u.test(s), hebrew=s=>/[\u0590-\u05ff]/u.test(s);
 const trMap={α:'a',β:'b',γ:'g',δ:'d',ε:'e',ζ:'z',η:'e',θ:'th',ι:'i',κ:'k',λ:'l',μ:'m',ν:'n',ξ:'x',ο:'o',π:'p',ρ:'r',σ:'s',τ:'t',υ:'y',φ:'ph',χ:'ch',ψ:'ps',ω:'o'};
 const translit=s=>[...norm(s)].map(c=>trMap[c]??c).join('');
 const latinKey=s=>norm(s).replace(/ph/g,'f').replace(/kh/g,'ch').replace(/y/g,'u');
 const transMatch=(word,q)=>[translit(word),...(String(word).normalize('NFD').includes('\u0314')?['h'+translit(word)]:[])].some(x=>latinKey(x)===latinKey(q));
 const aliases={
 'amor':['ἀγάπη','φιλία','ἔρως','אהבה'],'verdade':['ἀλήθεια','אמת'],'justiça':['δίκη','δικαιοσύνη','צדק','משפט'],'sabedoria':['σοφία','חכמה'],'prudência':['φρόνησις'],'liberdade':['ἐλευθερία'],'alma':['ψυχή','נפש'],'razão':['λόγος','νοῦς'],'palavra':['λόγος','ῥῆμα','דבר'],'paz':['εἰρήνη','שלום'],'fé':['πίστις','אמונה'],'virtude':['ἀρετή'],'conhecimento':['γνῶσις','ἐπιστήμη','דעת'],'esperança':['ἐλπίς','תקוה'],'graça':['χάρις','חן'],'espírito':['πνεῦμα','רוח'],'vida':['ζωή','βίος','חיים'],'morte':['θάνατος','מות'],'lei':['νόμος','תורה'],'discernimento':['διάκρισις'],'justo':['δίκαιος','צדיק'],'insensato':['μωρός','ἄφρων','כסיל'],'tolo':['μωρός','ἄφρων','כסיל'],'louco':['μωρός','ἄφρων'],'bem':['ἀγαθός','טוב'],'mal':['κακός','רע'],'pecado':['ἁμαρτία','חטא'],'perdão':['ἄφεσις','סלח'],'misericórdia':['ἔλεος','חסד'],'humildade':['ταπεινοφροσύνη'],'coragem':['ἀνδρεία'],'felicidade':['εὐδαιμονία'],'tempo':['χρόνος','καιρός','עת'],'deus':['θεός','אלהים'],'homem':['ἄνθρωπος','אדם'],'mulher':['γυνή','אשה'],'luz':['φῶς','אור'],'trevas':['σκότος','חשך'],'coração':['καρδία','לב'],'mente':['νοῦς'],'shalom':['שלום'],'ruach':['רוח'],'ruah':['רוח'],'nephesh':['נפש'],'nefesh':['נפש'],'torah':['תורה'],'tora':['תורה'],'emet':['אמת'],'hesed':['חסד'],'chesed':['חסד'],'hokhmah':['חכמה'],'chokmah':['חכמה'],'dabar':['דבר'],'elohim':['אלהים'],'adam':['אדם'],'ahavah':['אהבה'],'emunah':['אמונה']
 };
 const aliasMap=new Map(Object.entries(aliases).map(([k,v])=>[norm(k),v]));
 const nt='Mt Mk Lk Jn Ac Ro 1Co 2Co Ga Eph Php Col 1Th 2Th 1Ti 2Ti Tit Phm Heb Jas 1Pe 2Pe 1Jn 2Jn 3Jn Jud Re'.split(' ');
 const ntNames='Mateus|Marcos|Lucas|João|Atos|Romanos|1 Coríntios|2 Coríntios|Gálatas|Efésios|Filipenses|Colossenses|1 Tessalonicenses|2 Tessalonicenses|1 Timóteo|2 Timóteo|Tito|Filemom|Hebreus|Tiago|1 Pedro|2 Pedro|1 João|2 João|3 João|Judas|Apocalipse'.split('|');
 const ot='Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal'.split(' ');
 const otNames='Gênesis|Êxodo|Levítico|Números|Deuteronômio|Josué|Juízes|Rute|1 Samuel|2 Samuel|1 Reis|2 Reis|1 Crônicas|2 Crônicas|Esdras|Neemias|Ester|Jó|Salmos|Provérbios|Eclesiastes|Cântico dos Cânticos|Isaías|Jeremias|Lamentações|Ezequiel|Daniel|Oseias|Joel|Amós|Obadias|Jonas|Miqueias|Naum|Habacuque|Sofonias|Ageu|Zacarias|Malaquias'.split('|');
 const classics=[
 ['Platão','Apologia de Sócrates','séc. IV a.C.','tlg0059','tlg002','2'],
 ['Platão','Críton','séc. IV a.C.','tlg0059','tlg003','2'],
 ['Platão','Fédon','séc. IV a.C.','tlg0059','tlg004','2'],
 ['Platão','Banquete','séc. IV a.C.','tlg0059','tlg011','2'],
 ['Platão','República','séc. IV a.C.','tlg0059','tlg030','2'],
 ['Aristóteles','Ética a Nicômaco','séc. IV a.C.','tlg0086','tlg010','2'],
 ['Aristóteles','Política','séc. IV a.C.','tlg0086','tlg035','2'],
 ['Xenofonte','Memoráveis','séc. IV a.C.','tlg0032','tlg002','2']
 ];
 const repos={nt:'morphgnt/sblgnt',ot:'openscriptures/morphhb',cl:'PerseusDL/canonical-greekLit'};
 const src=(repo,path)=>'https://github.com/'+repo+'/blob/master/'+path;
 const cache=new Map();
 async function read(repo,path,branch='master'){
  const key=repo+'/'+branch+'/'+path;if(cache.has(key))return cache.get(key);
  const p=(async()=>{for(const u of ['https://cdn.jsdelivr.net/gh/'+repo+'@'+branch+'/'+path,'https://raw.githubusercontent.com/'+repo+'/'+branch+'/'+path]){
   const c=new AbortController(), timer=setTimeout(()=>c.abort(),12000);
   try{const r=await fetch(u,{signal:c.signal});if(r.ok){const t=await r.text();if(t&&!/^<!doctype html/i.test(t))return t;}}catch{}finally{clearTimeout(timer);}
  }throw Error('Fonte indisponível');})();cache.set(key,p);try{return await p;}catch(e){cache.delete(key);throw e;}
 }
 const xml=t=>{let d=new DOMParser().parseFromString(t,'application/xml');if(d.getElementsByTagName('parsererror').length)throw Error('XML inválido');return d;};
 const elements=(el,tag)=>Array.from(el.getElementsByTagNameNS('*',tag));
 function parseNT(t,term,book,path){
  const q=norm(term),direct=greek(term),isMatch=s=>direct?norm(s)===q:transMatch(s,q);
  const groups=new Map(), matches=[];
  for(const row of t.split(/\r?\n/)){const a=row.trim().split(/\s+/);if(a.length<7||!/^\d{6}$/.test(a[0]))continue;
   const [ref,pos,morph,text,word,normal,lemma]=a;
   if(!groups.has(ref))groups.set(ref,[]);groups.get(ref).push(text);
   if([word,normal,lemma].some(isMatch))matches.push({ref,lemma,word,morph,pos});
  }
  if(!groups.size)throw Error('Formato MorphGNT inesperado');
  // A busca por uma flexão também identifica o lema nessa edição; sem extrapolar para outros livros.
  return matches.map(m=>({...m,reference:book+' '+Number(m.ref.slice(2,4))+':'+Number(m.ref.slice(4,6)),excerpt:groups.get(m.ref).join(' '),url:src(repos.nt,path)}));
 }
 function parseOT(t,term,book,path){
  const q=norm(term),d=xml(t),result=[],verses=elements(d,'verse');if(!verses.length)throw Error('Formato OSIS inesperado');
  for(const v of verses){const ws=elements(v,'w');for(const w of ws){const form=w.textContent.trim(),parts=form.split('/');if(norm(form)!==q&&!parts.some(p=>norm(p)===q))continue;
   const id=v.getAttribute('osisID')||'';result.push({reference:book+' '+id.split('.').slice(1).join(':'),word:form,lemma:w.getAttribute('lemma')||'',morph:w.getAttribute('morph')||'',excerpt:ws.map(x=>x.textContent.replace(/\//g,'')).join(' '),url:src(repos.ot,path)});
  }}return result;
 }
 function parseClassic(t,terms,work,path){
  const d=xml(t),body=elements(d,'body')[0];if(!body)throw Error('Texto TEI sem corpo');
  const targets=new Set(terms.filter(greek).map(norm)),trans=new Set(terms.filter(x=>!greek(x)).map(x=>latinKey(x)));
  const result=[];let ref='',book='',buf=[],section=0;const hit=w=>targets.has(norm(w))||[...trans].some(q=>transMatch(w,q));
  function flush(){if(!buf.length)return;section++;const full=buf.join(' ').replace(/\s+/g,' ').trim(),words=[...full.matchAll(/[\p{Script=Greek}\p{M}]+/gu)];
   const i=words.findIndex(w=>hit(w[0]));if(i>=0)result.push({reference:ref?[book,ref].filter(Boolean).join(' · '):'segmento digital '+section,word:words[i][0],excerpt:full.slice(words[Math.max(0,i-8)].index,words[Math.min(words.length-1,i+9)].index+words[Math.min(words.length-1,i+9)][0].length),author:work[0],work:work[1],date:work[2],url:src(repos.cl,path)});
   buf=[];
  }
  function walk(n){if(n.nodeType===3){buf.push(n.nodeValue);return;}if(n.nodeType!==1)return;
   const tag=n.localName;if(['note','bibl','head','speaker'].includes(tag))return;
   if(tag==='milestone'){const unit=n.getAttribute('unit'),num=n.getAttribute('n');if(num&&['section','page','chapter','line'].includes(unit)){flush();ref=unit+' '+num;}return;}
   if(/^div\d*$/.test(tag)&&n.getAttribute('n')){flush();const type=n.getAttribute('subtype')||n.getAttribute('type')||'divisão';if(type==='book'){book='livro '+n.getAttribute('n');ref='';}else{ref=type+' '+n.getAttribute('n');}}
   if(tag==='p')flush();for(const ch of n.childNodes)walk(ch);if(tag==='p')flush();
  }walk(body);flush();return result;
 }
 async function pool(tasks,progress=()=>{}){let i=0,done=0;const out=[],failed=[];await Promise.all(Array.from({length:Math.min(6,tasks.length)},async()=>{while(i<tasks.length){const task=tasks[i++];try{const data=await task.run();out.push({id:task.id,data});}catch(e){failed.push(task.id);}finally{progress(++done,tasks.length);}}}));return {out,failed,total:tasks.length};}
 function options(term){return aliasMap.get(norm(term))||null;}
 async function investigate(term,progress){
  const isHeb=hebrew(term),isGreek=greek(term);const tasks=isHeb?ot.map((b,i)=>({id:otNames[i],run:async()=>{const p='wlc/'+b+'.xml';return parseOT(await read(repos.ot,p),term,otNames[i],p);}})):nt.map((b,i)=>({id:ntNames[i],run:async()=>{const p=(61+i)+'-'+b+'-morphgnt.txt';return parseNT(await read(repos.nt,p),term,ntNames[i],p);}}));
  const primary=await pool(tasks,(n,m)=>progress('Consultando corpus bíblico: '+n+'/'+m));
  const rows=primary.out.flatMap(x=>x.data).sort((a,b)=>tasks.findIndex(x=>a.reference.startsWith(x.id+' '))-tasks.findIndex(x=>b.reference.startsWith(x.id+' '))||a.reference.localeCompare(b.reference,'pt',{numeric:true}));
  const lemmas=[...new Set(rows.map(x=>x.lemma).filter(Boolean))];
  let classical=null; if(!isHeb){const targets=[term,...lemmas];const jobs=classics.map(w=>({id:w[0]+' — '+w[1],run:async()=>{const p='data/'+w[3]+'/'+w[4]+'/'+w[3]+'.'+w[4]+'.perseus-grc'+w[5]+'.xml';return parseClassic(await read(repos.cl,p),targets,w,p);}}));classical=await pool(jobs,(n,m)=>progress('Consultando textos filosóficos: '+n+'/'+m));}
  return {term,isHeb,isGreek,rows,lemmas,primary,classical};
 }
 async function lookupLSJ(term){
  const repo='rightingale/lexicon-lsj', branch='main', index=JSON.parse(await read(repo,'index.json',branch));
  const q=norm(term), matched=Object.entries(index).filter(([k])=>greek(term)?norm(k)===q:transMatch(k,q)).slice(0,10);
  const results=[];
  for(const [key,raw] of matched){const pairs=Array.isArray(raw)&&typeof raw[0]==='string'?[raw]:Array.isArray(raw)?raw:[];
   for(const pair of pairs){if(!Array.isArray(pair)||pair.length<2)continue;const [chunk,id]=pair;
    if(!/^[\p{L}\p{N}_.-]+$/u.test(String(chunk)))continue;
    const path='chunks/'+chunk+(String(chunk).endsWith('.json')?'':'.json');
    const json=JSON.parse(await read(repo,path,branch));const entry=json[id]??json.entries?.[id];if(!entry)continue;
    let value=typeof entry==='string'?entry:entry.html??entry.body??entry.text??entry.content??entry.definition;
    if(Array.isArray(value))value=value.map(x=>typeof x==='string'?x:x.text||'').join(' ');
    if(typeof value!=='string')continue;
    // Never inject remote markup into the application.
    const txt=new DOMParser().parseFromString(value,'text/html').body.textContent.replace(/\s+/g,' ').trim();
    if(txt)results.push({head:key,text:txt.slice(0,2200),url:'https://github.com/'+repo+'/blob/main/'+path});
   }
  }return results;
 }
 return {norm,translit,options,investigate,parseNT,parseOT,parseClassic,lookupLSJ,aliases,read,xml,elements,nt,ntNames,ot,otNames,greek,hebrew};
})();
