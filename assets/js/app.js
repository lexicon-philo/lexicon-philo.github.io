(()=>{
const E=window.LexiconEngine,P=window.LexiconPassage,A=window.LexiconAcervo,$=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(url,label)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>';
const note=s=>'<p class="notice">'+esc(s)+'</p>';
const lexTabs=['Etimologia','Filologia','Filosofia','Ocorrências bíblicas','Mapa das traduções','Genealogia'];
const passageTabs=['Texto','Contexto narrativo','História e historiografia','Contexto sociocultural','Análise lexical','Exegese e hermenêutica'];
let mode='concept',seq=0,tab=0,page=0,model=null;const translations=new Map(),fetching=new Set();
const size=20,geneaSize=10;
function status(t){$('status').textContent=t;}
function setMode(m){mode=m;seq++;model=null;tab=0;page=0;$('result').hidden=true;$('choices').replaceChildren();status('');$('query').value='';$('query-label').textContent=m==='passage'?'Referência bíblica':m==='biblical'?'Palavra encontrada na Bíblia':'Palavra ou conceito';$('query').placeholder=m==='passage'?'Ex.: Juízes 6:11–24':'Português, grego, hebraico ou transliteração';$('language-row').hidden=m==='passage';for(const b of $('modes').children)b.setAttribute('aria-pressed',b.dataset.mode===m);}
$('modes').addEventListener('click',e=>{if(e.target.dataset.mode)setMode(e.target.dataset.mode);});
const greekTranslit={logos:'λόγος',dike:'δίκη',dique:'δίκη',dikaiosyne:'δικαιοσύνη',dicaiosine:'δικαιοσύνη',moros:'μωρός',morai:'μωραί',phronesis:'φρόνησις',fronesis:'φρόνησις',ethos:'ἦθος',pathos:'πάθος',sophia:'σοφία',arete:'ἀρετή',aletheia:'ἀλήθεια',psyche:'ψυχή',nous:'νοῦς',agape:'ἀγάπη'};
function candidate(q,lang){
 const gr=E.greek(q),he=E.hebrew(q);
 if(gr||he){if(lang==='pt'||(gr&&['he','hetr'].includes(lang))||(he&&['gr','grtr'].includes(lang)))return [];return [q];}
 if(['gr','he'].includes(lang))return [];
 const opts=E.options(q)||[], trans=greekTranslit[E.norm(q)];
 if(lang==='grtr')return trans?[trans]:[];
 if(lang==='hetr')return ['shalom','ruach','ruah','nephesh','nefesh','torah','tora','emet','hesed','chesed','hokhmah','chokmah','dabar','elohim','adam','ahavah','emunah'].includes(E.norm(q))?opts.filter(E.hebrew):[];
 if(lang==='pt')return opts;
 return [...new Set([...(trans?[trans]:[]),...opts])];
}
function chooseOptions(q,opts,n){if(n!==seq)return;if(opts.length===1)return run(q,opts[0],n);if(opts.length>1){status('Selecione o lema que deseja investigar. São possibilidades, não equivalências automáticas.');for(const opt of opts)$('choices').append(button(opt+(E.greek(opt)?' ('+E.translit(opt)+')':''),()=>run(q,opt,++seq)));$('choices').append(button('Consultar palavra em português',()=>run(q,null,++seq)));return;}run(q,null,n);}
function start(q){const n=++seq;model=null;$('result').hidden=true;$('choices').replaceChildren();status('Consultando fontes…');if(mode==='passage'){P.load(q).then(x=>{if(n!==seq)return;model={kind:'passage',...x};show(x.book.name+' '+x.chapter+':'+x.verses[0].verse+'–'+x.verses.at(-1).verse,'Texto original e investigação documental',passageTabs);status('');autoAnalyze(model);}).catch(e=>{if(n===seq)status(e.message);});return;}
 const lang=$('language').value;let opts=candidate(q,lang);
 if(opts.length){chooseOptions(q,opts,n);return;}
 if(lang==='gr'||lang==='he'||(lang==='pt'&&(E.greek(q)||E.hebrew(q)))){status('A grafia não corresponde ao idioma selecionado. Use Automático ou Transliteração, se for o caso.');return;}
 if(lang==='hetr'){if(pilotToken){resolveWithAI(q,n,lang);return;}status('Transliteração hebraica não localizada no índice. Consulte o termo no acervo ou digite o original.');run(q,null,n);return;}
 if(lang==='pt'){if(pilotToken){resolveWithAI(q,n,lang);return;}run(q,null,n);return;}
 resolveUnknown(q,n,lang);
}
async function resolveUnknown(q,n,lang){
 status('Identificando o termo no léxico grego e no índice bibliográfico…');
 let candidates=[];try{candidates=[...new Set((await E.lookupLSJ(q)).map(r=>r.head).filter(E.greek))];}catch{}
 if(n!==seq)return;
 if(!candidates.length&&pilotToken){resolveWithAI(q,n,lang);return;}chooseOptions(q,candidates,n);
}
async function resolveWithAI(q,n,lang='auto'){
 if(!pilotToken||!AI_URL||aiBusy){if(n===seq)run(q,null,n);return;}
 status('Identificando lemas candidatos; verificando a grafia grega no léxico aberto…');
 aiBusy=true;
 try{
  const res=await fetch(AI_URL,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+pilotToken},body:JSON.stringify({q,term:'',mode:'lex',task:'resolve-lemma',evidence:[]})});const d=await res.json();if(!res.ok)throw Error(d.error||'Falha na identificação.');
  if(d.task!=='resolve-lemma')throw Error('A identificação ampliada requer o Worker 0.7.');
  const rows=(Array.isArray(d.candidates)?d.candidates:[]).filter(t=>typeof t==='string'&&(E.greek(t)||E.hebrew(t))&&((lang==='hetr')?E.hebrew(t):(lang==='grtr')?E.greek(t):true)).slice(0,6);
  const candidates=(await Promise.all(rows.map(async term=>{if(E.hebrew(term))return {term,verified:false};try{return (await E.lookupLSJ(term)).some(r=>E.norm(r.head)===E.norm(term))?{term,verified:true}:null;}catch{return null;}}))).filter(Boolean);
  if(n!==seq)return;if(!candidates.length){await run(q,null,n);return;}
  $('result').hidden=true;$('choices').replaceChildren();status('Escolha o lema sugerido. A equivalência portuguesa é hipótese; os lemas gregos foram localizados no LSJ e os hebraicos serão consultados no corpus.');
  for(const x of candidates)$('choices').append(button(x.term+(E.greek(x.term)?' ('+E.translit(x.term)+') · LSJ':' · verificar no corpus'),()=>run(q,x.term,++seq)));
  $('choices').append(button('Consultar palavra em português',()=>run(q,null,++seq)));
 }catch(err){if(n===seq){await run(q,null,n);$('ai-controls').open=true;$('ai-status').textContent=err.message||'Não foi possível ampliar a identificação.';}}
 finally{aiBusy=false;if(model?.kind==='lex')$('ai-submit').disabled=!!model.pending;}
}
function button(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);return b;}
async function run(q,term,n){
 status('Consultando acervo e corpus…'); const privateP=A.search([...new Set([q,term,term?E.translit(term):null].filter(Boolean))]);
 const first=await privateP;if(n!==seq)return;
 model={kind:'lex',q,term,result:null,lsj:[],lsjError:false,acervo:first,error:null,pending:!!term};
 if(first.connected)$('acervo-status').textContent='Acervo privado conectado a este computador.';
 show(term||q,'Consulta: '+q,lexTabs);
 if(term)status('Referências disponíveis. Consultando também corpora e léxicos externos…');
 let result=null,lsj=[],lsjError=false,error=null;
 if(term){const jobs=await Promise.allSettled([E.investigate(term,s=>{if(n===seq)status(s);}),E.hebrew(term)?Promise.resolve([]):E.lookupLSJ(term)]);
 if(jobs[0].status==='fulfilled')result=jobs[0].value;else error='Corpus indisponível.';if(jobs[1].status==='fulfilled')lsj=jobs[1].value;else lsjError=true;}
 const acervo=await privateP;if(n!==seq)return;
 model={kind:'lex',q,term,result,lsj,lsjError,acervo,error};if(acervo.connected)$('acervo-status').textContent='Acervo privado conectado a este computador.';
 $('result-subtitle').textContent=term&&term!==q?'Entrada: '+q+' · '+(E.hebrew(term)?term:E.translit(term)):'Consulta: '+q;render();status(!term?'Nenhum lema original foi confirmado. O acervo pode ser consultado independentemente.':error||'');autoAnalyze(model);
}
function show(title,sub,tabs){$('ai-status').textContent='';$('ai-controls').open=false;$('result-title').textContent=title;$('result-subtitle').textContent=sub;$('tabs').replaceChildren();tab=0;page=0;for(const [i,t] of tabs.entries()){$('tabs').append(button(t,()=>{tab=i;page=0;render();maybeTranslate();}));}$('result').hidden=false;render();}
function paginate(rows,renderRow,perPage=size){if(!rows.length)return note('Nenhuma ocorrência encontrada nas fontes consultadas.');const pages=Math.ceil(rows.length/perPage);page=Math.max(0,Math.min(page,pages-1));return '<p class="muted">'+rows.length+' registros · página '+(page+1)+' de '+pages+'</p>'+rows.slice(page*perPage,(page+1)*perPage).map(renderRow).join('')+'<div class="pager"><button data-page="-1" '+(page===0?'disabled':'')+'>Anterior</button><button data-page="1" '+(page+1===pages?'disabled':'')+'>Próxima</button></div>';}
function privateHighlight(text,terms){const normalized=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase().replace(/ς/g,'σ');const keys=new Set(terms.map(normalized));return String(text||'').split(/([\p{L}\p{M}\p{N}]+)/gu).map(w=>keys.has(normalized(w))&&w?'<strong class="hit">'+esc(w)+'</strong>':esc(w)).join('');}

const B=window.LexiconBibliografia;
const biblioKeys=['etimologia','filologia','filosofia',null,null,'genealogia'];
function publicBibliography(m){
 const section=biblioKeys[tab];if(!section||!B)return '';
 const found=B.lookup(m.term,m.q),rows=found?.sections?.[section]||[];
 const ids=section==='filologia'||section==='etimologia'?['cambridge']:['abb','lalande','peters'];
 const terms=[m.term,m.q,...(m.term&&E.greek(m.term)?[E.translit(m.term)]:[])].filter(Boolean);
 const locs=new Map();
 for(const term of terms){const matches=window.LexiconLocators?.[E.norm(term)]||{};for(const [id,pages] of Object.entries(matches)){if(!ids.includes(id))continue;const key=id+'|'+term;locs.set(key,{id,term,pages});}}
 const list=rows.map(([id,head,pages,comment])=>{const src=B.sources[id];return '<div class="entry"><strong>'+esc(src.author)+'</strong><p>'+esc(comment)+'</p><p class="muted">'+esc(src.title)+' · '+esc(src.edition)+' · '+esc(head)+' · '+esc(pages)+'</p></div>';}).join('');
 const refs=[...locs.values()].map(({id,term,pages})=>'<div class="entry"><strong>'+esc(B.sources[id].author)+'</strong><p>'+esc(B.sources[id].title)+' · '+esc(B.sources[id].edition)+'</p><p class="muted">Entrada consultada: '+esc(term)+' · páginas PDF candidatas: '+pages.join(', ')+'. Conferir na obra (OCR e cabeçalhos); não é confirmação de verbete nem de equivalência.</p></div>').join('');
 return '<section class="biblio"><h3>Investigação bibliográfica</h3>'+(rows.length?'<p class="muted">Sínteses originais baseadas em leitura documental; aguardam revisão acadêmica. Não são reproduções de verbetes.</p>'+list+(section==='filosofia'&&found.comparison?'<h4>Síntese comparativa</h4><p>'+esc(found.comparison)+'</p>':''):note('Ainda não há síntese bibliográfica revisada para este termo nesta dimensão. A busca em fontes abertas permanece disponível.'))+(refs?'<details class="help"><summary>Localizações documentais encontradas</summary><p class="muted">Índice experimental de referências e cabeçalhos de quatro obras; não inclui texto dos livros.</p>'+refs+'</details>':'')+'</section>';
}
function refs(m,nuclei){if(!m.acervo.connected)return publicBibliography(m);const rows=m.acervo.rows.filter(r=>nuclei.some(n=>String(r.nucleus).toLowerCase().includes(n)));if(!rows.length)return note('Nenhuma página localizada neste núcleo. A busca depende da camada de texto e não demonstra ausência do termo na obra.');return '<h3>Consultas ao acervo bibliográfico privado</h3><p class="muted">Páginas candidatas com texto extraído dos PDFs particulares. Confira o verbete, a paginação impressa e eventuais erros de OCR. O material não é enviado à IA.</p>'+rows.map(r=>'<div class="entry"><strong>'+esc(r.author)+' — '+esc(r.title)+'</strong><p>'+esc(r.edition||'')+' · '+r.total+' páginas candidatas'+(r.directTotal!=null?' · '+r.directTotal+' correspondências diretas; '+r.relatedTotal+' por termos relacionados':'')+'</p>'+(r.notes?'<p class="muted">'+esc(r.notes)+'</p>':'')+(r.hits||[]).map(h=>'<details class="source-details"><summary><strong>Página PDF '+esc(h.page)+'</strong> · '+esc(h.match)+(h.related?' (termo relacionado, não equivalência confirmada)':'')+'</summary><p class="muted">Trecho localizado</p><p>'+privateHighlight(h.snippet,m.acervo.terms||[])+'</p><details><summary>Ver página extraída (OCR)</summary><div class="private-page">'+privateHighlight(h.body,m.acervo.terms||[])+'</div></details></details>').join('')+'</div>').join('');}
const editorialLogos={
 etim:'O substantivo λόγος (lógos) é formado a partir de λέγω (légō). O LSJ relaciona os usos de λόγος (lógos) aos sentidos do verbo: contar, calcular, dizer e expor. Essa derivação não equivale a uma reconstrução segura de todas as raízes indo-europeias.',
 filol:'Substantivo masculino da segunda declinação. O nominativo singular é λόγος (lógos); o genitivo, λόγου (lógou); o acusativo, λόγον (lógon); o nominativo plural, λόγοι (lógoi). Em contextos diferentes, pode designar uma conta, um relato, uma exposição, uma palavra, um argumento ou uma razão. Não há uma única equivalência portuguesa.',
 filo:'Abbagnano distingue duas grandes tradições do conceito: a razão como princípio de inteligibilidade e ordenação do mundo, e o Logos concebido como uma realidade divina pessoal. Heráclito representa a primeira; os estoicos desenvolvem a concepção de razão ativa na natureza. Fílon de Alexandria formula o Logos como mediação entre Deus e o mundo, enquanto o prólogo de João o apresenta em relação com Cristo. Trata-se de uma história de usos distintos, não de identidade conceitual entre os autores.',
 genea:'Heráclito (fragmentos DK 22 B1 e B114) e os estoicos (Diógenes Laércio, VII, 134) antecedem o Evangelho de João. Em Fílon de Alexandria, Alegorias das leis, III, 31, o conceito é mobilizado numa interpretação da criação. João 1:1–14 emprega o termo em outro contexto. A cronologia documenta a circulação do vocabulário, sem demonstrar uma dependência textual direta.'
};
const isLogos=m=>E.norm(m.term||'')===E.norm('λόγος');
const lsjSource='<p class="muted">Fonte: Liddell–Scott–Jones, <i>Greek-English Lexicon</i>, 9ª ed., 1940, verbetes λόγος (lógos) e λέγω (légō). '+link('https://logeion.uchicago.edu/'+encodeURIComponent('λόγος'),'Consultar o verbete original')+'. Síntese editorial em português.</p>';
const abbSource='<p class="muted">Fonte: Nicola Abbagnano, <i>Dicionário de Filosofia</i>, Martins Fontes, 1998, verbete LOGOS, pp. 630–631 (PDF 644–645). Síntese editorial, não transcrição.</p>';
function highlighted(text,words){const keys=new Set(words.filter(Boolean).map(E.norm));return String(text||'').split(/([\p{L}\p{M}]+)/gu).map(x=>keys.has(E.norm(x))&&E.norm(x)?'<strong class="hit">'+esc(x)+'</strong>':esc(x)).join('');}
function translationFor(r){return translations.get(r.reference);}
function morphPT(m){const s=String(m||'');if(s.length===8){const c={N:'nominativo',G:'genitivo',D:'dativo',A:'acusativo',V:'vocativo'}[s[4]],n={S:'singular',P:'plural'}[s[5]],g={M:'masculino',F:'feminino',N:'neutro'}[s[6]];if(c&&n&&g)return [c,n,g].join(' · ');}return 'Código morfológico: '+s;}
function alignedPortuguese(r,t){let ranges=P.alignedRanges(r,t),method=ranges.length?'alinhamento publicado':'';if(!ranges.length){const exact=P.equivalent(r,t).map(x=>x.replace(/-/g,' ').trim()).filter(Boolean);const patterns=exact.map(x=>x.split(/\s+/).map(v=>v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('\\s+'));for(const pat of patterns){const hits=[...String(t.text).matchAll(new RegExp('(^|[^\\p{L}])('+pat+')(?=$|[^\\p{L}])','giu'))];if(hits.length===1){const h=hits[0],a=h.index+h[1].length;ranges=[[a,a+h[2].length]];method='correspondência literal única da glosa';break;}}}let out='',cursor=0;for(const [a,b] of ranges){out+=esc(t.text.slice(cursor,a))+'<strong class="hit">'+esc(t.text.slice(a,b))+'</strong>';cursor=b;}return {html:out+esc(t.text.slice(cursor)),aligned:ranges.length>0,method};}
const philologyHelp='<details class="help"><summary>ⓘ Entenda o que é filologia</summary><p>A filologia estuda as línguas por meio dos textos, considerando sua estrutura, seus usos, sua transmissão e suas transformações históricas. A etimologia investiga a origem e evolução das palavras; a filologia examina seu emprego em contextos linguísticos, históricos e culturais.</p><dl><dt>Lema</dt><dd>Forma de referência de uma palavra no dicionário.</dd><dt>Morfologia</dt><dd>Estudo da estrutura e das flexões das palavras.</dd><dt>Campo semântico</dt><dd>Conjunto de sentidos que uma palavra pode assumir em diferentes contextos.</dd><dt>Declinação</dt><dd>Conjunto de flexões de nomes, adjetivos ou pronomes. No grego antigo, os grupos de declinação indicam padrões de terminações; não correspondem a graus de importância. A primeira e a segunda têm padrões diferentes; a terceira reúne outros padrões. O hebraico não emprega esse mesmo sistema de casos.</dd><dt>Nominativo</dt><dd>Frequentemente marca o sujeito ou o predicativo.</dd><dt>Genitivo</dt><dd>Pode indicar relação, origem, pertencimento ou outras funções.</dd><dt>Acusativo</dt><dd>Frequentemente marca o objeto direto; também ocorre em outras construções.</dd><dt>Dativo</dt><dd>Pode indicar destinatário, instrumento ou circunstância, conforme o contexto.</dd><dt>Vocativo</dt><dd>Expressa o chamamento ou a interlocução.</dd><dt>Singular e plural</dt><dd>Indicam número gramatical; masculino, feminino e neutro são gêneros gramaticais, conforme a língua.</dd></dl></details>';
function translationRow(r){const t=translationFor(r);if(t===undefined)return '<p class="muted">Consultando tradução em português…</p>';if(t===null)return '<p class="muted">Tradução não recuperada nesta fonte.</p>';const equivalents=P.equivalent(r,t);const alignment=alignedPortuguese(r,t);return '<p><strong>Português:</strong> '+alignment.html+'</p>'+(!alignment.aligned?'<p class="muted">Não há alinhamento confiável para destacar a tradução no versículo.</p>':'<p class="muted">Destaque: '+esc(alignment.method)+' (conferir contexto).</p>')+(equivalents.length?'<p><strong>Equivalente interlinear:</strong> '+esc(equivalents.join(' / '))+'</p>':'')+'<p class="muted">'+link(t.source,'Bíblia Interlinear / Bíblia Livre (BLIVRE)')+'</p>';}
function hydrate(rows){for(const r of rows){if(translations.has(r.reference)||fetching.has(r.reference))continue;fetching.add(r.reference);P.verseTranslation(r.reference).then(x=>translations.set(r.reference,x||null)).catch(()=>translations.set(r.reference,null)).finally(()=>{fetching.delete(r.reference);if(model?.kind==='lex'&&(tab===3||tab===4))render();});}}
function mapRows(rows){const current=rows.slice(page*size,(page+1)*size);const ready=current.flatMap(r=>{const t=translationFor(r);return t?P.equivalent(r,t).map(eq=>({eq,ref:r.reference,form:r.word,url:t.source})):[];});const unique=[...new Map(ready.map(r=>[r.ref+'|'+r.eq+'|'+r.form,r])).values()];return '<h3>Mapa das traduções</h3>'+(isLogos(model)?'<div class="scroll"><table><thead><tr><th>Fonte</th><th>Equivalentes e conceitos</th></tr></thead><tbody><tr><td>LSJ — 1940</td><td>Conta, cálculo, relato, discurso, razão.</td></tr><tr><td>Abbagnano — 1998, pp. 630–631</td><td>Razão ordenadora; Logos como realidade divina pessoal, em sentido filosófico e histórico.</td></tr></tbody></table></div>'+lsjSource+abbSource:'')+'<h3>Equivalentes na Bíblia Interlinear</h3><p class="muted">Página '+(page+1)+' de '+Math.max(1,Math.ceil(rows.length/size))+' · '+unique.length+' correspondências recuperadas nesta página. Glossas interlineares não são necessariamente a palavra empregada no versículo corrido.</p>'+(unique.length?'<div class="scroll"><table><thead><tr><th>Forma original</th><th>Português</th><th>Referência</th></tr></thead><tbody>'+unique.map(r=>'<tr><td>'+esc(r.form)+'</td><td><strong>'+esc(r.eq)+'</strong></td><td>'+link(r.url,r.ref)+'</td></tr>').join('')+'</tbody></table></div>':note('Nenhum equivalente alinhado recuperado nesta página. Consulte as ocorrências.'))+'<div class="pager"><button data-page="-1" '+(page===0?'disabled':'')+'>Anterior</button><button data-page="1" '+((page+1)*size>=rows.length?'disabled':'')+'>Próxima</button></div>';}
function lexRow(r){return '<div class="entry"><strong>'+esc(r.reference)+'</strong><div class="original">'+highlighted(r.excerpt,[r.word])+'</div>'+translationRow(r)+'<p class="muted">'+esc(r.word)+' · '+esc(r.lemma)+' · '+esc(morphPT(r.morph))+'</p>'+link(r.url,'Edição original')+'</div>';}
function coverage(m){if(!m.result)return note(m.pending?'Corpus em consulta…':'Corpus não consultado ou indisponível.');const p=m.result.primary;return '<p class="muted">Cobertura bíblica: '+p.out.length+'/'+p.total+' livros'+(p.failed.length?' · indisponíveis: '+esc(p.failed.join(', ')):'')+'. Contagem por ocorrência, não por versículo.</p>';}
function renderLex(m){
 const rs=m.result,cl=rs?.classical;
 if(tab===0)return '<h3>Etimologia comentada</h3>'+(isLogos(m)?'<p>'+editorialLogos.etim+'</p>'+lsjSource:'')+refs(m,['etim','greg','hebra','latin'])+note('Distinga a etimologia documentada de semelhanças gráficas ou de traduções contextuais.');
 if(tab===1)return '<h3>Forma e uso linguístico</h3>'+philologyHelp+(isLogos(m)?'<p>'+editorialLogos.filol+'</p>'+lsjSource:'')+ (m.term&&E.greek(m.term)?'<p>'+link('https://logeion.uchicago.edu/'+encodeURIComponent(m.term),'Consultar verbetes no Logeion (LSJ e outros léxicos)')+'</p>':m.term&&E.hebrew(m.term)?'<p>'+link('https://openscriptures.github.io/HebrewLexicon/','Consultar léxico hebraico Open Scriptures / BDB')+'</p>':'')+(rs?'<p>Lemas ou identificadores recuperados: '+esc(rs.lemmas.join(', ')||'nenhum')+'</p>'+coverage(m):'')+ (m.lsj.length?'<p><button type="button" data-ai-lex="1">Traduzir verbetes em português</button></p>'+m.lsj.map(l=>'<div class="entry"><strong>'+esc(l.head)+'</strong>'+lexTranslation(m,l)+'<details><summary>Ver original do léxico (inglês)</summary><p>'+esc(l.text)+'</p>'+link(l.url,'LSJ digital')+'</details></div>').join(''):note(m.lsjError?'Não foi possível consultar o LSJ.':'Nenhum verbete LSJ recuperado.'))+refs(m,['filol','lexic','gramat','greg','hebra']);
 if(tab===2)return '<h3>Sentido filosófico</h3>'+(isLogos(m)?'<p>'+editorialLogos.filo+'</p><details class="help"><summary>Aprofundar leitura filosófica</summary><h4>Heráclito: lei comum</h4><p>Na leitura de Abbagnano, o Logos de Heráclito fornece um princípio comum pelo qual o mundo se torna inteligível, mesmo quando os seres humanos não o compreendem (fragmentos DK B1 e B114).</p><h4>Estoicismo e Plotino: a razão na natureza</h4><p>Os estoicos consideram o Logos um princípio ativo que atua na matéria, ordenando os acontecimentos; essa concepção relaciona razão, natureza e destino (Diógenes Laércio, VII, 134 e 149). Plotino também descreve a razão formadora em relação ao intelecto, mas em outro sistema filosófico (Enéadas II, 3, 17; III, 2, 2).</p><h4>Fílon e a tradição cristã</h4><p>Em Fílon de Alexandria, o Logos é mediador na relação entre Deus e a criação (Alegorias das leis III, 31). João 1:1–14 e posteriores debates patrísticos dão ao conceito outras determinações. Abbagnano ainda aborda essa tradição em Justino, Irineu, Orígenes e, na filosofia moderna, Fichte. Esses sentidos não se confundem automaticamente com o emprego comum do substantivo.</p></details>'+abbSource:'')+refs(m,['filos','conceit'])+note('A síntese das fontes abertas por IA não substitui a leitura dos verbetes e fontes primárias. As páginas particulares são recuperadas separadamente.');
 if(tab===3)return '<h3>Concordância bíblica</h3>'+coverage(m)+paginate(rs?.rows||[],r=>lexRow(r)+'<button data-ref="'+esc(r.reference)+'">Abrir passagem</button>');
 if(tab===4)return mapRows(rs?.rows||[]);
 return '<h3>Genealogia histórico-conceitual</h3><p class="muted">Base textual: '+link('https://github.com/PerseusDL/canonical-greekLit','Perseus Digital Library — corpus grego clássico')+'. Busca de formas registradas; não é uma genealogia interpretativa automática.</p>'+(isLogos(m)?'<p>'+editorialLogos.genea+'</p>'+abbSource:'')+ (cl?'<p class="muted">Corpus clássico: '+cl.out.length+'/'+cl.total+' obras consultadas. '+(cl.failed.length?'Indisponíveis: '+esc(cl.failed.join('; ')):'')+'</p>'+'<button type="button" data-ai-page="1">Traduzir os trechos desta página</button>'+paginate(classicalRows(m),r=>'<div class="entry"><strong>'+esc(r.author)+' — '+esc(r.work)+'</strong><p>'+esc(r.date)+' · '+esc(r.reference)+'</p><div class="original">'+highlighted(r.excerpt,[r.word])+'</div>'+classicTranslation(m,r)+link(r.url,'Fonte TEI original')+'</div>',geneaSize):note('Corpus clássico grego não consultado para esta entrada.'))+refs(m,['genealog','filos'])+note('Ocorrência textual anterior não demonstra, por si só, transmissão conceitual ou influência direta.');
}
const credits='<p class="muted">Português: Bíblia Livre (BLIVRE), Diego Santos, Mario Sérgio e Marco Teles; '+link('https://creativecommons.org/licenses/by/3.0/br/','CC BY 3.0 BR')+'; '+link('https://github.com/josafams/biblia-interlinear','distribuição digital consultada: Bíblia Interlinear')+'. A versão exata da distribuição não está confirmada; o texto não é alinhado palavra a palavra com a edição original.</p>';
function verse(m,v){return '<div class="entry"><strong>'+esc(m.book.name+' '+m.chapter+':'+v.verse)+'</strong><div class="original" '+(m.book.lang==='he'?'dir="rtl" lang="he"':'lang="grc"')+'>'+v.tokens.map(t=>'<button class="token" title="Investigar '+esc(t.word)+'" data-word="'+esc(m.book.lang==='gr'?t.lemma:t.word)+'">'+esc(t.text)+'</button>').join(' ')+'</div><p>'+esc(v.pt||'Tradução portuguesa não recuperada.')+'</p></div>';}
function renderPassage(m){
 const source='<p class="muted">'+link(m.source,'Edição original: '+(m.book.lang==='gr'?'MorphGNT / SBLGNT':'Open Scriptures / WLC'))+'</p>'+credits;
 if(tab===0)return '<h3>Texto original e tradução</h3><p>Clique em uma palavra original para investigá-la.</p>'+paginate(m.verses,v=>verse(m,v))+source;
 if(tab===1)return '<h3>Contexto narrativo — capítulo completo</h3>'+note('Leia a passagem em conjunto com os versículos anteriores e posteriores. Síntese narrativa acadêmica ainda não validada.')+paginate(m.all,v=>verse(m,v))+source;
 if(tab===4){let rows=m.verses.flatMap(v=>v.tokens.map(t=>({...t,verse:v.verse})));return '<h3>Formas linguísticas da passagem</h3>'+paginate(rows,t=>'<div class="entry"><button data-word="'+esc(m.book.lang==='gr'?t.lemma:t.word)+'">'+esc(t.word)+'</button> · '+esc(t.lemma)+' · '+esc(t.morph)+' · v. '+t.verse+'</div>')+source;}
 return '<h3>'+esc(passageTabs[tab])+'</h3>'+note('Esta dimensão requer bibliografia acadêmica especializada e validação documental. Nenhuma interpretação histórica, sociocultural ou exegética será inventada. A camada textual e lexical já pode ser investigada.')+source;
}
const AI_URL=location.protocol==='file:'?null:location.hostname==='127.0.0.1'||location.hostname==='localhost'?'/api/investigate':'https://lexicon-philo-api.fabrina-filosofia.workers.dev/investigate';
const aiCache=new Map();let pilotToken='',aiBusy=false;
const aiKeys=['etimologia','filologia','filosofia','ocorrencias','mapa','genealogia'];
const passageKeys=[null,'narrativa','historia','sociocultural','lexical','exegese'];
const classKey=r=>[r.url,r.reference,r.word,r.excerpt].join('|');
function classicalRows(m){return (m.result?.classical?.out||[]).flatMap(x=>x.data).sort((a,b)=>a.author.localeCompare(b.author,'pt')||a.work.localeCompare(b.work,'pt')||a.reference.localeCompare(b.reference,'pt',{numeric:true}));}
function collectEvidence(m,targetPage=0){const rows=[];const add=(id,type,label,text,url,key)=>{if(text&&url)rows.push({id,type,label,text:String(text).slice(0,1800),url,key});};
 if(m.kind==='lex'){
  m.lsj.slice(0,3).forEach((r,i)=>add('L'+(i+1),'lexico','LSJ (1940), verbete '+r.head+' · Perseus / Helma Dik–Logeion',r.text,r.url));
  const seen=new Set();const bible=(m.result?.rows||[]).filter(r=>{if(seen.has(r.reference))return false;seen.add(r.reference);return true;}).slice(0,10);
  bible.forEach((r,i)=>add('B'+(i+1),'biblico',r.reference+' · '+(E.hebrew(r.word)?'Open Scriptures Hebrew Bible / WLC':'MorphGNT / SBLGNT'),r.excerpt+'\nForma: '+r.word+'; lema: '+r.lemma+'; código: '+r.morph,r.url));
  const classics=classicalRows(m).slice(targetPage*geneaSize,(targetPage+1)*geneaSize);
  classics.forEach((r,i)=>add('C'+(i+1),'classico',r.author+' — '+r.work+' · '+r.reference+' · '+r.date+' · Perseus',r.excerpt,r.url,classKey(r)));
 }else{m.verses.slice(0,20).forEach((v,i)=>add('B'+(i+1),'biblico',m.book.name+' '+m.chapter+':'+v.verse+' · '+(m.book.lang==='he'?'Open Scriptures Hebrew Bible / WLC':'MorphGNT / SBLGNT'),v.tokens.map(t=>t.text).join(' ')+'\n'+v.tokens.slice(0,45).map(t=>t.word+' ['+t.lemma+'; '+t.morph+']').join(' '),m.source));}
 return rows;
}
function aiSupplement(m){if(!m.ai)return '';const k=m.kind==='lex'?aiKeys[tab]:passageKeys[tab];if(!k)return '';const items=m.ai.sections?.[k]||[];const evidence=new Map(m.aiEvidence.map(e=>[e.id,e]));let out='<section class="help"><h3>Síntese experimental em português</h3><p class="muted">Gemini Helium · análise das evidências abertas selecionadas, sem validação acadêmica. Referências indicam as evidências fornecidas, não confirmam a interpretação.</p>';
 if(!items.length)out+=note('Evidência insuficiente para produzir uma síntese fundamentada nesta dimensão.');
 else out+=items.map(c=>'<div class="entry"><p>'+esc(c.text)+'</p><p class="muted">'+c.ids.filter(id=>evidence.has(id)).map(id=>link(evidence.get(id).url,evidence.get(id).label)).join(' · ')+'</p></div>').join('');
 return out+'</section>';
}
const lexKey=l=>[l.head,l.url,l.text].join('|');
function lexTranslation(m,l){const t=m.lexTranslations?.get(lexKey(l));return t?'<p><strong>Português (tradução de trabalho por IA):</strong> '+esc(t.text)+'</p><p class="muted">LSJ digital · excerto traduzido, sem revisão acadêmica.</p>':'<p class="muted">Tradução portuguesa ainda não recuperada para este excerto.</p>';}
function classicTranslation(m,r){const t=m.classTranslations?.get(classKey(r));return t?'<p><strong>Português (tradução de trabalho por IA):</strong> '+esc(t.text)+'</p><p class="muted">Perseus Digital Library · tradução não revisada; verificar edição original e licença aplicável.</p>':'<p class="muted">Tradução ainda não recuperada para este trecho.</p>';}
$('aiform').addEventListener('submit',e=>{e.preventDefault();const input=$('ai-token');pilotToken=input.value||pilotToken;input.value='';if(!pilotToken){$('ai-status').textContent='Informe o código privado definido no servidor.';return;}if(model?.kind==='lex'&&!model.term){resolveWithAI(model.q,++seq,$('language').value);return;}if(model?.kind==='lex'&&tab===1)requestTranslation(model,'lexico');else if(model?.kind==='lex'&&tab===5)requestTranslation(model,'classico');else analyze(model);});
function autoAnalyze(m){if(pilotToken&&AI_URL&&m&&!m.ai&&(m.kind!=='lex'||m.term)){$('ai-controls').open=true;analyze(m);}}
function applyAI(m,d,evidence,pageOnly){if(!pageOnly){m.ai=d;m.aiEvidence=evidence;}m.classTranslations??=new Map();for(const t of d.translations||[]){const ev=evidence.find(x=>x.id===t.id&&x.type==='classico');if(ev?.key)m.classTranslations.set(ev.key,t);}}

const attemptedTranslations=new Set();
async function requestTranslation(m,type,manual=true){
 if(!m||m.kind!=='lex'||m.pending||aiBusy)return;
 $('ai-controls').open=true;
 if(!AI_URL){$('ai-status').textContent='Use a versão publicada para consultar a API.';return;}
 if(!pilotToken){$('ai-status').textContent='Informe o código piloto e clique em Analisar fontes para traduzir.';$('ai-token').focus();return;}
 const lexical=type==='lexico';
 const rows=lexical?m.lsj.filter(l=>!m.lexTranslations?.has(lexKey(l))).slice(0,3):classicalRows(m).slice(page*geneaSize,(page+1)*geneaSize).filter(r=>!m.classTranslations?.has(classKey(r)));
 if(!rows.length){$('ai-status').textContent='Não há novos trechos nesta seleção para traduzir.';return;}
 const evidence=rows.map((r,i)=>({id:(lexical?'L':'C')+(i+1),type,label:lexical?'LSJ (1940), '+r.head+' · Perseus / Helma Dik–Logeion':r.author+' — '+r.work+' · '+r.reference+' · Perseus',text:lexical?r.text:r.excerpt,url:r.url,key:lexical?lexKey(r):classKey(r)}));
 const payload={q:m.q,term:m.term||'',mode:'lex',task:lexical?'translate-lexicon':'translate-classical',evidence:evidence.map(({key,...e})=>e)};
 const id=JSON.stringify(payload);
 if(!manual&&attemptedTranslations.has(id))return;
 attemptedTranslations.add(id);
 aiBusy=true;$('ai-submit').disabled=true;$('ai-status').textContent='Traduzindo '+rows.length+' excerto(s) para português…';
 try{
  const res=await fetch(AI_URL,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+pilotToken},body:JSON.stringify(payload)});const d=await res.json();if(!res.ok)throw Error(d.error||'Falha na tradução.');
  if(d.task!==payload.task)throw Error('O Worker ainda não oferece tradução dedicada. Atualize-o para a versão 0.7.');
  const dest=lexical?(m.lexTranslations??=new Map()):(m.classTranslations??=new Map());let count=0;
  for(const t of d.translations||[]){const e=evidence.find(x=>x.id===t.id);if(e&&typeof t.text==='string'&&t.text.trim()){dest.set(e.key,t);count++;}}
  if(model===m){$('ai-status').textContent=count+' trecho(s) traduzido(s). '+(count<rows.length?'Alguns trechos não foram traduzidos; tente novamente.':'Tradução de trabalho, sem revisão acadêmica.');render();}
 }catch(err){if(model===m)$('ai-status').textContent=err.message||'Não foi possível traduzir.';}
 finally{aiBusy=false;$('ai-submit').disabled=!!model?.pending;if(model!==m&&pilotToken)autoAnalyze(model);}
}
function maybeTranslate(){if(!pilotToken||!model||model.kind!=='lex'||model.pending||aiBusy)return;if(tab===1)requestTranslation(model,'lexico',false);else if(tab===5)requestTranslation(model,'classico',false);}
async function analyze(m,pageOnly=false){if(!m||m.pending||aiBusy)return;if(!AI_URL){$('ai-status').textContent='O acervo funciona neste arquivo local. Para usar a IA, inicie ABRIR_LEXICON.bat ou use a edição pública.';return;}
 const evidence=collectEvidence(m,pageOnly?page:0);if(!evidence.length){$('ai-status').textContent='Nenhuma evidência aberta foi recuperada para enviar à IA. A pesquisa documental continua disponível.';return;}
 const q=m.kind==='lex'?m.q:m.book.name+' '+m.chapter+':'+m.verses[0].verse+'–'+m.verses.at(-1).verse;const payload={q,term:m.term||'',mode:m.kind,evidence:evidence.map(({key,...x})=>x)}; const cacheKey=JSON.stringify(payload); if(aiCache.has(cacheKey)){applyAI(m,aiCache.get(cacheKey),evidence,pageOnly);$('ai-status').textContent='Resultado reutilizado nesta sessão.';render();return;}
 const btn=$('ai-submit');aiBusy=true;btn.disabled=true;$('ai-status').textContent='Analisando '+evidence.length+' evidências abertas…';try{const r=await fetch(AI_URL,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+pilotToken},body:JSON.stringify(payload)});const d=await r.json();if(!r.ok)throw Error(d.error||'Falha no servidor.');aiCache.set(cacheKey,d);if(model!==m)return;applyAI(m,d,evidence,pageOnly);$('ai-status').textContent='Síntese disponível nas abas. '+evidence.length+' evidências selecionadas; não é análise exaustiva.';render();}catch(err){if(model===m)$('ai-status').textContent=err.message||'Não foi possível consultar a IA.';}finally{aiBusy=false;btn.disabled=!!model?.pending;if(model&&model!==m&&pilotToken&&!model.ai)autoAnalyze(model);else if(model===m)maybeTranslate();}}
function render(){if(!model)return;for(const [i,b] of [...$('tabs').children].entries())b.setAttribute('aria-pressed',i===tab);$('panel').innerHTML=aiSupplement(model)+(model.kind==='lex'?renderLex(model):renderPassage(model));$('ai-submit').disabled=!!model.pending||aiBusy;if(model.kind==='lex'&&(tab===3||tab===4))hydrate((model.result?.rows||[]).slice(page*size,(page+1)*size));}
$('panel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.page){page+=Number(b.dataset.page);render();$('tabs').scrollIntoView({block:'nearest'});maybeTranslate();}if(b.dataset.aiPage)requestTranslation(model,'classico');if(b.dataset.aiLex)requestTranslation(model,'lexico');if(b.dataset.word){setMode('biblical');$('language').value='auto';$('query').value=b.dataset.word;start(b.dataset.word);}if(b.dataset.ref){setMode('passage');$('query').value=b.dataset.ref;start(b.dataset.ref);}});
$('searchform').addEventListener('submit',e=>{e.preventDefault();const q=$('query').value.trim();if(q)start(q);});setMode('concept');
})();
