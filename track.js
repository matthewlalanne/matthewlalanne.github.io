// Visit tracking (Google Analytics). One file for every page, locked ones included.
// Counts visits, time on page (Google does that itself) and how far down people scroll.
(function(){
  if(window.mlTrack)return;window.mlTrack=1;
  var ID='GTM-5NTLTMSV',KEY='ml-cookies';
  window.dataLayer=window.dataLayer||[];
  function gtag(){dataLayer.push(arguments);}
  window.gtag=window.gtag||gtag;

  // Cookies: visitors whose clock is set to Europe are asked first (the law there asks for it). On elsewhere.
  // The check is the device's time zone, so it is a good guess and not a guarantee.
  function europe(){try{var z=Intl.DateTimeFormat().resolvedOptions().timeZone||'';
    return /^Europe\/|^Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)|^Asia\/Nicosia/.test(z)}catch(e){return false}}
  var saved=null;try{saved=localStorage.getItem(KEY)}catch(e){}
  var ok=saved==='yes'||(saved!=='no'&&!europe());
  gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:ok?'granted':'denied'});

  // Google's tag, as given on the Analytics setup screen.
  var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id='+ID;
  document.head.appendChild(s);
  gtag('js',new Date());

  // Scroll marks. Google only records 90% on its own, so 25, 50 and 75 are sent here.
  var marks=[25,50,75],hit={},view=0;
  function depth(){
    var d=document.documentElement,b=document.body;if(!b)return;
    var h=Math.max(d.scrollHeight,b.scrollHeight),pct=(window.scrollY+window.innerHeight)/h*100;
    marks.forEach(function(m){if(pct>=m&&!hit[view+':'+m]){hit[view+':'+m]=1;gtag('event','scroll',{percent_scrolled:m})}});
  }
  function watch(){addEventListener('scroll',depth,{passive:true});addEventListener('resize',depth);setTimeout(depth,1500)}

  // Cookie question, shown only where it is needed and only until answered.
  function ask(){
    if(saved||!europe()||!document.body||document.getElementById('ml-cookies'))return;
    var box=document.createElement('section');box.id='ml-cookies';box.setAttribute('aria-label','Cookies');
    box.style.cssText='position:fixed;left:16px;right:16px;bottom:16px;z-index:9998;max-width:560px;margin:0 auto;background:#14244F;color:#fff;font:400 16px/1.5 Figtree,system-ui,sans-serif;padding:16px 20px;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.25)';
    var p=document.createElement('p');p.style.cssText='margin:0 0 12px;color:#fff';
    p.textContent='I use Google Analytics cookies to count visits to this site. Is that OK?';
    var row=document.createElement('div');row.style.cssText='display:flex;gap:12px;flex-wrap:wrap';
    function btn(label,val){var b=document.createElement('button');b.type='button';b.textContent=label;
      b.style.cssText='font:600 16px/1 Figtree,system-ui,sans-serif;min-height:44px;padding:0 20px;border-radius:999px;border:2px solid #fff;background:#fff;color:#14244F;cursor:pointer';
      b.onfocus=function(){b.style.outline='3px solid #9DBBFF';b.style.outlineOffset='2px'};b.onblur=function(){b.style.outline='none'};
      b.onclick=function(){saved=val;try{localStorage.setItem(KEY,val)}catch(e){}
        gtag('consent','update',{analytics_storage:val==='yes'?'granted':'denied'});box.remove()};
      return b}
    row.appendChild(btn('Allow','yes'));row.appendChild(btn('No thanks','no'));
    box.appendChild(p);box.appendChild(row);document.body.insertBefore(box,document.body.firstChild);
  }

  // Locked case studies: the password screen is one view, the opened case study is a second one.
  var locked=/staticrypt-html/.test(document.documentElement.className);
  if(!locked){
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){ask();watch()});else{ask();watch()}
  }else{
    document.addEventListener('DOMContentLoaded',ask);
    var t=setInterval(function(){
      if(!document.body||document.getElementById('staticrypt-form'))return;
      clearInterval(t);view=1;marks=[25,50,75,90];
      gtag('event','case_study_opened',{page_title:document.title});
      gtag('event','page_view',{page_title:document.title+' (opened)',page_location:location.origin+location.pathname+'?opened=1'});
      ask();watch();
    },500);
  }
})();
