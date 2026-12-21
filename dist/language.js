// Choose the reading direction before the first paint. Shared links override the saved setting.
(()=>{
 const params=new URLSearchParams(location.search),key='human-atlas-language';
 let active=params.get('lang');
 if(!['ar','en'].includes(active))try{active=localStorage.getItem(key)}catch{}
 function set(code){
  active=code==='ar'?'ar':'en';
  document.documentElement.lang=active;document.documentElement.dir=active==='ar'?'rtl':'ltr';
  try{localStorage.setItem(key,active)}catch{}
 }
 function flip(){
  set(active==='ar'?'en':'ar');
  const url=new URL(location.href);url.searchParams.set('lang',active);
  history.replaceState(history.state,'',url);
 }
 set(active);
 const text=(en,ar)=>active==='ar'?ar:en;
 function switches(){
  document.querySelectorAll('.language').forEach(el=>{
   el.textContent=text('العربية','English');el.lang=text('ar','en');
   el.title=text('التبديل إلى العربية','Switch to English');
  });
 }
 window.atlasLanguage={
  get code(){return active},get arabic(){return active==='ar'},text,set,flip,switches,
  path:(ref,id,lang=active)=>'?lang='+lang+(ref==='female'?'&model=female':'')+'#'+encodeURIComponent(id),
  number:n=>n.toLocaleString(active==='ar'?'ar-JO':'en-US')
 };
})();
