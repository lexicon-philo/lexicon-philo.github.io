/* Base autoral de investigação: não contém páginas extraídas nem verbetes integrais.
   As sínteses abaixo são provisórias; ampliar por verbete, mediante leitura e curadoria. */
(()=>{
const sources={
 cambridge:{author:'James Diggle (ed.)',title:'The Cambridge Greek Lexicon',edition:'Cambridge University Press, 2021'},
 peters:{author:'F. E. Peters',title:'Termos filosóficos gregos: um léxico histórico',edition:'Tradução portuguesa; edição a confirmar'},
 abb:{author:'Nicola Abbagnano',title:'Dicionário de Filosofia',edition:'Martins Fontes, 1998'},
 lalande:{author:'André Lalande',title:'Vocabulário técnico e crítico da filosofia',edition:'Martins Fontes, 1993'},
 cassin:{author:'Barbara Cassin (dir.)',title:'Vocabulaire européen des philosophies',edition:'2004'},
 japiassu:{author:'Hilton Japiassú e Danilo Marcondes',title:'Dicionário básico de filosofia',edition:'3ª ed. revista e ampliada'}
};
const entries=[
 {lemma:'λόγος',aliases:['logos','lógos'],sections:{
 etimologia:[['cambridge','λόγος','p. 878 (PDF 918)','O vínculo lexical com λέγω (légō) está registrado no léxico; a informação não basta para estabelecer uma reconstrução da raiz mais antiga.']],
 filologia:[['cambridge','λόγος','p. 878 (PDF 918)','A variedade semântica inclui operações de cálculo, justificação racional e enunciação. O contexto, e não apenas a forma do substantivo, decide a tradução.']],
 filosofia:[
 ['peters','lógos','pp. 134–137 (PDF 80–81)','A análise distingue o emprego cotidiano do termo de seus sentidos teóricos. O princípio de ordem em Heráclito não é idêntico à exigência platônica de justificar o conhecimento ou à racionalidade prática aristotélica.'],
 ['cassin','LOGOS','pp. 730 e 732 (PDF 750 e 752)','O problema tradutório é também filosófico: em Platão, o discurso argumentativo é constitutivo do método dialético; em Aristóteles, a escolha entre traduções distintas evidencia diferentes redes conceituais.'],
 ['japiassu','logos','PDF 121','A exposição acompanha a pluralidade de sentidos do termo e distingue a formulação estoica da linguagem cristã do Verbo e do papel mediador no neoplatonismo.']],
 genealogia:[['peters','lógos','pp. 134–137 (PDF 80–81)','Percurso de investigação: Heráclito, fragmentos B1 e B50; Platão, Teeteto 201c–210b; Aristóteles, Ética a Nicômaco 1144b. São usos distintos, não etapas de um significado invariável.']]
 },comparison:'As fontes permitem distinguir vocabulário comum, argumento filosófico e formulações cosmológicas. Traduzir sempre por “palavra” elimina distinções relevantes para a leitura dos textos.'},
 {lemma:'δίκη',aliases:['dike','díkē','dique','dikê'],sections:{
 etimologia:[['cambridge','δίκη','p. 379 (PDF 405)','O léxico registra uma relação com δείκνυμι (deíknumi). Trata-se de indicação de parentesco lexical, não de demonstração de uma origem semântica única.']],
 filologia:[['cambridge','δίκη','p. 379 (PDF 405)','Substantivo feminino; nominativo δίκη (díkē), genitivo δίκης (díkēs). Pode nomear uma prática habitual, decisão judicial, reparação ou justiça personificada, conforme o texto.']],
 filosofia:[
 ['peters','dike','pp. 52–55 (PDF 39–40)','Peters acompanha a passagem do vocabulário da reparação e dos limites sociais à reflexão sobre a ordem natural em Anaximandro e Heráclito, e posteriormente às disputas sobre lei e natureza.'],
 ['cassin','THEMIS','pp. 1291–1293 (PDF 1311–1313)','A justiça não se confunde indistintamente com lei ou prescrição: a discussão distingue aquilo que se estabelece pela decisão de um conflito da regra que a decisão aplica.'],
 ['abb','JUSTIÇA (conceito relacionado)','pp. 594–596 (PDF 606–608)','O exame do conceito português separa a avaliação das ações segundo normas da avaliação da legitimidade das próprias normas. É referência temática, não um verbete grego.'],
 ['lalande','JUSTIÇA (conceito relacionado)','pp. 601–602 (PDF 620–621)','A discussão mostra que legalidade e equidade nem sempre coincidem, e permite investigar a justiça tanto como critério de avaliação quanto como disposição moral.'],
 ['japiassu','justiça (conceito relacionado)','PDF 111','A distinção entre distribuição de bens e obrigações, relações entre indivíduos e atividade institucional de julgamento dá dimensões diferentes à palavra portuguesa.']],
 genealogia:[['peters','dike','pp. 52–55 (PDF 39–40)','Referências para pesquisa histórica: Anaximandro B1, Heráclito B80, Platão, República 338c e 433e. O termo também deve ser confrontado com δικαιοσύνη (dikaiosýnē), sem tratar os dois lemas como idênticos.'],['cassin','THEMIS','pp. 1291–1293 (PDF 1311–1313)','Homero e Hesíodo fornecem um contexto poético anterior aos debates filosóficos; a história dos usos jurídicos não deve ser reduzida à atual ideia abstrata de justiça.']]
 },comparison:'Díkē não designa somente uma virtude: pode referir-se a uma ação ou decisão jurídica. A reflexão filosófica amplia esse campo. A tradução “justiça” exige atenção à época, ao gênero textual e aos termos associados.'},
 {lemma:'μωρός',aliases:['moros','mōrós','morós','morai','μωραί','μωραι','μωρόν','μωρον'],sections:{
 etimologia:[['cambridge','μωρός','p. 954 (PDF 994)','O verbete consultado permite reconhecer a família lexical de μωρός (mōrós), mas não fundamenta uma reconstrução etimológica remota.']],
 filologia:[['cambridge','μωρός','p. 954 (PDF 994)','Adjetivo que pode qualificar a pessoa, a fala ou a conduta como pouco sensata. Em Mateus 25, μωραί (mōraí) é a forma feminina plural; o contraste narrativo é com as prudentes. O termo não implica necessariamente diagnóstico de doença mental.']],
 filosofia:[['cassin','FOLIE (contexto relacionado)','p. 454 (PDF 474)','A discussão de 1 Coríntios situa a inversão de valores entre a sabedoria humana e a insensatez. Isso documenta um contexto histórico de interpretação, sem estabelecer uma equivalência universal entre μωρός (mōrós) e loucura.'],['abb','MUNDO (contexto relacionado)','p. 687 (PDF 701)','Ao examinar um sentido religioso de mundo, a obra relaciona Sabedoria e insensatez no contexto paulino. Essa referência é temática; não constitui um verbete dedicado ao adjetivo grego.']],
 genealogia:[['cambridge','μωρός','p. 954 (PDF 994)','O léxico remete a usos em autores anteriores ao Novo Testamento, entre eles Sófocles, Eurípides, Aristófanes e Platão. As ocorrências exatas devem ser verificadas no corpus original.']]
 },comparison:'A oposição entre sensatez e insensatez é um ponto de partida filológico; o sentido filosófico ou religioso específico depende da passagem. Em Mateus 25, “insensatas” evita importar automaticamente um sentido clínico para as personagens.'}
];
const normalize=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/ς/g,'σ').trim();
const keys=new Map(entries.flatMap(e=>[e.lemma,...e.aliases].map(k=>[normalize(k),e])));
const lookup=(term,q)=>keys.get(normalize(term))||(!term?keys.get(normalize(q)):null);
window.LexiconBibliografia={sources,entries,lookup};
})();
