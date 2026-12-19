window.LexiconAcervo=(()=>{
 const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
 async function search(terms){if(!local)return {connected:false,rows:[]};try{const r=await fetch('/api/search?'+new URLSearchParams(terms.map(t=>['q',t])));if(!r.ok)throw Error();return {...await r.json(),connected:true};}catch{return {connected:false,rows:[]};}}
 return {search,local};
})();
