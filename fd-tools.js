/* =====================================================================
   填單小工具（2026-11-29）：取代以前在試算表上複製、修正的重複動作
   1. 行政代改模式：行政登入後可以選任何一位老師，直接幫他新增／修改／刪除（異動記錄會記是誰改的）
   2. 複製這筆：同一位客人要報別的項目，一鍵帶入客人資料
   3. 一次改很多筆：勾選多筆，一次改收單人、地址、份數…
   4. 貼上名單：把 LINE 訊息或 Excel 表格整段貼上，自動拆成一筆一筆，確認後一次送出
   ===================================================================== */
(function(){
  var MS=false, MS_CAT='', MS_SEL={};
  function isAdm(){ try{ return sessionStorage.getItem('sec_admin')==='1'; }catch(e){ return false; } }
  function H(s){ return (''+(s==null?'':s)).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function sty(){
    if(document.getElementById('fdtSty')) return;
    var st=document.createElement('style'); st.id='fdtSty';
    st.textContent=[
      '#admBar{display:none;background:#fff8e6;border:1px solid #e8d49a;border-radius:12px;padding:10px 12px;margin:0 0 12px}',
      '#admBar .t{font-weight:700;color:#7a5a1a;font-size:.92em;margin-bottom:6px}',
      '#admBar select{width:100%;border:1px solid #d9c38a;border-radius:9px;padding:9px 10px;font-family:inherit;font-size:1em;background:#fff;color:#3a2f1e}',
      '#admBar .s{font-size:.82em;color:#8a6d2f;margin-top:6px;line-height:1.5}',
      '.fdt-tools{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px}',
      '.fdt-tools button{flex:1;min-width:130px;background:#fff;border:1px solid var(--line);color:var(--gold2);border-radius:11px;padding:10px 12px;font-family:inherit;font-weight:700;font-size:.88em;cursor:pointer}',
      '.fdt-tools button.on{background:var(--gold2);color:#fff;border-color:var(--gold2)}',
      '.entry .rowbtn.c{color:#2f6b5a;border-color:#bcd9cf}',
      '.entry .mschk{width:22px;height:22px;margin-right:10px;flex:none;accent-color:#9c7e3a}',
      '.entry.msoff{opacity:.4}',
      '@media(max-width:560px){#listArea .entry{flex-wrap:wrap}#listArea .entry .info{flex:1 1 0;min-width:0}#listArea .entry>div:last-child{flex:0 0 100%;display:flex;justify-content:flex-end;margin-top:6px}}',
      '#msBar{position:fixed;left:0;right:0;bottom:0;z-index:60;background:#fffdf7;border-top:2px solid #d9c38a;box-shadow:0 -6px 20px rgba(0,0,0,.08);padding:12px 16px calc(12px + env(safe-area-inset-bottom))}',
      '#msBar .row{max-width:760px;margin:0 auto}',
      '#msBar .h{font-weight:700;color:#5a4416;margin-bottom:8px;font-size:.95em}',
      '#msBar select,#msBar input{width:100%;border:1px solid #d9c38a;border-radius:9px;padding:9px 10px;font-family:inherit;font-size:1em;background:#fff;margin-bottom:8px;box-sizing:border-box}',
      '#msBar .bt{display:flex;gap:8px}#msBar .bt button{flex:1;border-radius:10px;padding:11px;font-family:inherit;font-weight:700;font-size:.95em;border:1px solid #9c7e3a;cursor:pointer}',
      '#msBar .go{background:#9c7e3a;color:#fff}#msBar .no{background:#fff;color:#9c7e3a}',
      '.fdt-mask{position:fixed;inset:0;background:rgba(40,30,10,.45);z-index:80;display:flex;align-items:flex-end;justify-content:center}',
      '.fdt-pan{background:#fffdf7;width:100%;max-width:640px;max-height:92vh;overflow-y:auto;border-radius:16px 16px 0 0;padding:18px 16px 24px;box-sizing:border-box}',
      '@media(min-width:700px){.fdt-mask{align-items:center}.fdt-pan{border-radius:16px}}',
      '.fdt-pan h3{margin:0 0 4px;font-size:1.1em;color:#3a2f1e}.fdt-pan .sub{font-size:.85em;color:#8a7a5a;margin:0 0 12px;line-height:1.6}',
      '.fdt-pan textarea{width:100%;min-height:170px;border:1px solid #d9c38a;border-radius:10px;padding:10px;font-family:inherit;font-size:.95em;box-sizing:border-box}',
      '.fdt-pan label.l{display:block;font-size:.85em;color:#6b5a2a;font-weight:700;margin:10px 0 4px}',
      '.fdt-pan select,.fdt-pan input[type=text]{width:100%;border:1px solid #d9c38a;border-radius:9px;padding:9px 10px;font-family:inherit;font-size:1em;background:#fff;box-sizing:border-box}',
      '.fdt-card{border:1px solid #eadfc4;border-radius:11px;padding:10px 12px;margin:8px 0;background:#fff}',
      '.fdt-card.off{opacity:.45}.fdt-card .nm{font-weight:700;color:#3a2f1e;display:flex;align-items:center;gap:8px}',
      '.fdt-card .nm input{width:20px;height:20px;accent-color:#9c7e3a}',
      '.fdt-card .kv{font-size:.86em;color:#5a4a2a;line-height:1.7;margin-top:4px;word-break:break-all}',
      '.fdt-card .warn{font-size:.82em;color:#b3453a;margin-top:4px}',
      '.fdt-btns{display:flex;gap:8px;margin-top:14px}.fdt-btns button{flex:1;border-radius:10px;padding:12px;font-family:inherit;font-weight:700;font-size:.95em;border:1px solid #9c7e3a;cursor:pointer}',
      '.fdt-btns .go{background:#9c7e3a;color:#fff}.fdt-btns .no{background:#fff;color:#9c7e3a}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ---------- 1. 行政代改模式 ---------- */
  function admBar(){
    sty();
    var app=document.getElementById('app'); if(!app) return;
    var b=document.getElementById('admBar');
    if(!b){ b=document.createElement('div'); b.id='admBar'; var bar=app.querySelector('.bar'); app.insertBefore(b,bar); }
    if(!isAdm()||typeof TEACHERS==='undefined'||!TEACHERS.length){ b.style.display='none'; return; }
    var cur=(typeof TEACHER!=='undefined')?TEACHER:'';
    var me=''; try{ me=sessionStorage.getItem('sec_who')||''; }catch(e){}
    b.style.display='block';
    b.innerHTML='<div class="t">🛠 行政代改模式</div><select id="admWhoSel">'+TEACHERS.map(function(t){return '<option value="'+H(t.name)+'"'+(t.name===cur?' selected':'')+'>'+t.no+'　'+H(t.name)+'</option>';}).join('')+'</select>'+
      '<button id="admChgBtn" style="margin-top:8px;width:100%;background:#fff;border:1px solid #d9c38a;color:#7a5a1a;border-radius:9px;padding:9px;font-family:inherit;font-weight:700;font-size:.92em;cursor:pointer">📝 看異動記錄（誰改了什麼）</button>'+
      '<div class="s">'+(cur&&cur!==me?'現在新增、修改、刪除的都會寫進「<b>'+H(cur)+'</b>」的資料，異動記錄會記下是你改的。':'選一位老師，就可以直接幫他新增、修改或刪除。')+'</div>';
    document.getElementById('admWhoSel').onchange=function(){ admSwitch(this.value); };
    document.getElementById('admChgBtn').onclick=function(){ chgOpen(); };
  }
  function admSwitch(name){
    if(!name||name===TEACHER) return;
    if(typeof EDIT!=='undefined'&&EDIT.id) cancelEdit(true);
    msOff();
    TEACHER=name;
    try{ rankEnter(name); }catch(e){}
    try{ var ab=document.getElementById('adminOpenBtn'); if(ab) ab.style.display=(ADMIN_NAMES.indexOf(name)>=0)?'':'none'; }catch(e){}
    try{ renderForm(); }catch(e){}
    loadList();
    admBar();
    toast('已切換到「'+name+'」');
  }

  /* ---------- 2. 複製這筆 ---------- */
  var CUST_KEYS=['收單人','公司行號','姓名','生日別','生日年','生日月','生日日','時辰','居住地址'];
  window.fdtCopy=function(cat,id){
    var e=(DATA[cat]||[]).find(function(x){return String(x['編號'])===String(id);}); if(!e) return;
    if(EDIT.id) cancelEdit(true);
    selectCat(cat); renderForm();
    var keys = (cat==='法會') ? CUST_KEYS : COLS[cat].filter(function(c){ return c!=='份數'; });
    if(cat==='還陰債'){ try{renderYinDetail();}catch(x){} }
    if(cat==='斗燈'){ try{renderDouDetail();}catch(x){} }
    keys.forEach(function(c){ setv(c,e[c]); });
    var lpwrap=document.getElementById('leapwrap_生日年'); if(lpwrap){ var mv=''+(e['生日月']||''); var lp=document.getElementById('leap_生日年'); if(mv.indexOf('閏')===0){ if(lp)lp.checked=true; setv('生日月',mv.replace('閏','')); } lpwrap.style.display='flex'; }
    document.getElementById('formTitle').textContent='複製：'+(e['姓名']||e['陽世報恩人']||'')+'（改好再按加入清單）';
    try{ focusForm(); }catch(x){}
    toast(cat==='法會'?'已帶入客人資料，選好項目和份數再送出':'已帶入資料，改好不同的地方再送出');
  };

  /* ---------- 3. 一次改很多筆 ---------- */
  var MS_FIELDS={
    '法會':['收單人','公司行號','居住地址','項目','份數','祈願'],
    '斗燈':['收單人','居住地址','加購類型','斗種','份數','祈願'],
    '還陰債':['收單人','報恩人居住地址','牒文類別','份數','祈願'],
    '祭改':['收單人','公司行號','居住地址','份數'],
    '普桌':['收單人','公司行號','居住地址','份數','捐掉或寄回','備註'],
    '送窮':['收單人','居住地址','份數']
  };
  function msToggle(){ if(MS){ msOff(); } else { MS=true; MS_CAT=''; MS_SEL={}; renderList(); msBar(); } }
  function msOff(){ MS=false; MS_CAT=''; MS_SEL={}; var b=document.getElementById('msBar'); if(b) b.remove(); try{renderList();}catch(e){} }
  window.fdtPick=function(cat,id,on){
    if(on){ if(MS_CAT&&MS_CAT!==cat){ toast('一次只能改同一類（'+MS_CAT+'）'); renderList(); return; } MS_CAT=cat; MS_SEL[id]=1; }
    else { delete MS_SEL[id]; if(!Object.keys(MS_SEL).length) MS_CAT=''; }
    renderList(); msBar();
  };
  function msBar(){
    var b=document.getElementById('msBar'); if(!MS){ if(b) b.remove(); return; }
    if(!b){ b=document.createElement('div'); b.id='msBar'; document.body.appendChild(b); }
    var n=Object.keys(MS_SEL).length;
    if(!n){ b.innerHTML='<div class="row"><div class="h">勾選要一起修改的資料（同一類）</div><div class="bt"><button class="no" onclick="fdtMsOff()">結束多選</button></div></div>'; return; }
    var fs=MS_FIELDS[MS_CAT]||[];
    b.innerHTML='<div class="row"><div class="h">已選 '+n+' 筆（'+H(MS_CAT)+'）— 要改哪一欄？</div>'+
      '<select id="msF">'+fs.map(function(f){return '<option>'+f+'</option>';}).join('')+'</select>'+
      '<input type="text" id="msV" placeholder="改成什麼（留空＝清空這一欄）">'+
      '<div class="bt"><button class="no" onclick="fdtMsOff()">取消</button><button class="go" id="msGo" onclick="fdtMsApply()">套用到 '+n+' 筆</button></div></div>';
  }
  window.fdtMsOff=msOff;
  window.fdtMsApply=function(){
    var f=document.getElementById('msF').value, v=(document.getElementById('msV').value||'').trim();
    var ids=Object.keys(MS_SEL); if(!ids.length) return;
    if(!confirm('確定把 '+ids.length+' 筆的「'+f+'」都改成「'+(v||'（空白）')+'」？')) return;
    var items=(DATA[MS_CAT]||[]).filter(function(x){return MS_SEL[String(x['編號'])];}).map(function(x){ var o=Object.assign({},x); o[f]=v; return o; });
    var btn=document.getElementById('msGo'); if(btn){ btn.disabled=true; btn.textContent='修改中…'; }
    fetch(API_URL,{method:'POST',body:JSON.stringify({action:'updateMany',category:MS_CAT,month:MONTH,teacher:TEACHER,items:items})}).then(function(r){return r.json();}).then(function(d){
      if(d&&d.ok){ var cat=MS_CAT; if(d.data){ DATA[cat]=d.data[cat]||DATA[cat]; } if(d.totals) TOTALS=d.totals; toast('已修改 '+(d.updated||items.length)+' 筆'); msOff(); loadList(); }
      else { toast('修改失敗：'+((d&&d.error)||'')); if(btn){ btn.disabled=false; btn.textContent='再試一次'; } }
    }).catch(function(){ toast('連線失敗，請再按一次'); if(btn){ btn.disabled=false; btn.textContent='再試一次'; } });
  };

  /* ---------- 4. 貼上名單（LINE／Excel） ---------- */
  var ITEMS_ALL=['補財','補庫','補運(消災解厄)','夫妻(金姻緣)','貴人(木姻緣)','單身(水姻緣)','和合(火姻緣)','同性(土姻緣)','冤親(解冤釋結)','化小人','招貴人','天赦金'];
  var ITEM_ALIAS={'補運':'補運(消災解厄)','消災解厄':'補運(消災解厄)','夫妻':'夫妻(金姻緣)','金姻緣':'夫妻(金姻緣)','貴人':'貴人(木姻緣)','木姻緣':'貴人(木姻緣)','單身':'單身(水姻緣)','水姻緣':'單身(水姻緣)','和合':'和合(火姻緣)','火姻緣':'和合(火姻緣)','同性':'同性(土姻緣)','土姻緣':'同性(土姻緣)','冤親':'冤親(解冤釋結)','解冤釋結':'冤親(解冤釋結)','天赦':'天赦金'};
  var HOURS='子丑寅卯辰巳午未申酉戌亥';
  function rocY(y){ y=parseInt(y,10); if(isNaN(y)) return ''; if(y>=1911) y-=1911; return String(y); }
  function findItems(t){ var out=[]; ITEMS_ALL.forEach(function(i){ if(t.indexOf(i)>=0) out.push(i); });
    Object.keys(ITEM_ALIAS).forEach(function(a){ var full=ITEM_ALIAS[a]; if(out.indexOf(full)<0&&t.indexOf(a)>=0&&t.indexOf(full)<0) out.push(full); }); return out; }
  function parseBlock(t){
    var o={}; var s=t.replace(/\r/g,'');
    var m=s.match(/(?:姓名|名字|信眾|報名者|陽世報恩人)[ \t]*[:：]?[ \t]*([^\s:：，,、0-9（(]{2,8})/); if(m) o['姓名']=m[1];
    if(!o['姓名']){ var first=s.split('\n').map(function(x){return x.trim();}).filter(Boolean)[0]||''; var fm=first.replace(/^\d+[\.、)]\s*/,'').match(/^([一-鿿]{2,6})(?:\s|$|[，,、])/); if(fm) o['姓名']=fm[1]; }
    if(/國曆|陽曆|西元/.test(s)) o['生日別']='國'; else o['生日別']='農';
    var b=s.match(/(\d{2,4})\s*[年\/\.\-]\s*(閏?\d{1,2})\s*[月\/\.\-]\s*(\d{1,2})/);
    if(b){ o['生日年']=rocY(b[1]); o['生日月']=b[2]; o['生日日']=b[3]; }
    var h=s.match(new RegExp('(['+HOURS+'])\\s*時')) || s.match(new RegExp('時辰\\s*[:：]?\\s*(['+HOURS+'])')); if(h) o['時辰']=h[1];
    if(!o['時辰']&&/吉時|不知道|不詳/.test(s)) o['時辰']='吉';
    var a=s.match(/(?:居住地址|地址|住址)[^\n:：]{0,10}[:：]?[ \t]*([^\n:：\s][^\n]*)/); if(a) o['居住地址']=a[1].trim();
    if(!o['居住地址']){ s.split('\n').forEach(function(line){ var L=line.trim(); if(!o['居住地址']&&/(市|縣).*(路|街|道|巷|里|村|號)/.test(L)) o['居住地址']=L.replace(/^(地址|住址)\s*[:：]?\s*/,''); }); }
    var c=s.match(/(?:公司行號|公司)[^\n:：]{0,10}[:：][ \t]*([^\n:：\s][^\n]*)/); if(c) o['公司行號']=c[1].trim();
    var w=s.match(/(?:祈願|願望|心願|祈求)[^\n:：]{0,10}[:：]?[ \t]*([^\n:：\s][^\n]*)/); if(w) o['祈願']=w[1].trim();
    var q=s.match(/(\d+)\s*份/); if(q) o['份數']=q[1];
    var itl=s.match(/項目[^\n:：]{0,10}[:：]?[ \t]*([^\n]+)/);   /* 有「項目」那行就只看那行；沒有就排除祈願那行，避免「貴人相助」被當成貴人 */
    o.__items=findItems(itl?itl[1]:s.replace(/(?:祈願|願望|心願|祈求)[^\n]*/g,''));
    return o;
  }
  function splitBlocks(text){
    var t=text.replace(/\r/g,'').trim(); if(!t) return [];
    var parts=t.split(/\n\s*\n+/);
    if(parts.length===1){ var byName=t.split(/\n(?=\s*(?:\d+[\.、)]\s*)?(?:姓名|名字)\s*[:：])/); if(byName.length>1) parts=byName; }
    if(parts.length===1){ var lines=t.split('\n').filter(function(x){return x.trim();}); if(lines.length>1&&lines.every(function(L){ return /\d{2,4}\s*[年\/\.\-]\s*\d{1,2}/.test(L); })) parts=lines; }
    return parts.map(function(x){return x.trim();}).filter(Boolean);
  }
  var HDR={'姓名':['姓名','名字','信眾','報名者','陽世報恩人'],'生日年':['生日-年','生日年','年','出生年'],'生日月':['生日-月','生日月','月'],'生日日':['生日-日','生日日','日'],'時辰':['時辰'],'居住地址':['居住地址','地址','住址'],'項目':['項目'],'份數':['份數','數量'],'祈願':['祈願','願望','心願'],'備註':['備註','備註(若無則免填)'],'公司行號':['公司行號','公司'],'收單人':['收單人'],'生日別':['生日-農曆','生日別','農國曆']};
  /* 沒有標題列（老師直接從舊試算表選幾列複製）→ 看每一欄的內容猜是什麼欄位（2026-12-09） */
  function guessCols(rows){
    var nc=0; rows.forEach(function(r){ nc=Math.max(nc,r.length); });
    var vals=[]; for(var c=0;c<nc;c++){ vals.push(rows.map(function(r){return (r[c]||'').trim();}).filter(Boolean)); }
    function share(c,re){ var v=vals[c]; if(!v.length) return 0; return v.filter(function(x){return re.test(x);}).length/v.length; }
    function allNum(c,lo,hi){ var v=vals[c]; return v.length>0&&v.every(function(x){ var n=parseInt((''+x).replace('閏',''),10); return /^閏?\d{1,4}$/.test(x)&&n>=lo&&n<=hi; }); }
    var used={}, idx={};
    function take(k,c){ idx[k]=c; used[c]=1; }
    var teachers={}; try{ Object.keys(TBYNAME||{}).forEach(function(n){ teachers[n]=1; }); }catch(e){}
    try{ if(typeof TEACHER!=='undefined') teachers[TEACHER]=1; }catch(e){}
    var itemRe=new RegExp('^('+ITEMS_ALL.concat(Object.keys(ITEM_ALIAS)).map(function(s){return s.replace(/[()]/g,'\\$&');}).join('|')+')$');
    for(c=0;c<nc;c++){
      if(!vals[c].length) continue;
      if(idx['項目']===undefined&&share(c,itemRe)>=.6){ take('項目',c); continue; }
      if(idx['時辰']===undefined&&share(c,new RegExp('^(['+HOURS+'])時?$|^吉'))>=.6){ take('時辰',c); continue; }
      if(idx['生日別']===undefined&&share(c,/^(農|國|陽)曆?$/)>=.6){ take('生日別',c); continue; }
      if(idx['居住地址']===undefined&&share(c,/(市|縣).*(路|街|道|巷|里|村|號|區|鄉|鎮)/)>=.5){ take('居住地址',c); continue; }
    }
    /* 生日：連續三欄數字（年 月 日）；或一欄寫成 70/5/3 */
    for(c=0;c+2<nc;c++){
      if(used[c]||used[c+1]||used[c+2]) continue;
      if(allNum(c,1,2100)&&allNum(c+1,1,12)&&allNum(c+2,1,31)){ take('生日年',c); take('生日月',c+1); take('生日日',c+2); break; }
    }
    if(idx['生日年']===undefined){ for(c=0;c<nc;c++){ if(!used[c]&&share(c,/^\d{2,4}\s*[\/\.\-年]\s*閏?\d{1,2}\s*[\/\.\-月]\s*\d{1,2}日?$/)>=.6){ take('__ymd',c); break; } } }
    /* 序號（第一欄、一路往上加的數字）先排除 */
    if(!used[0]&&allNum(0,1,99999)){ var v0=vals[0].map(function(x){return parseInt(x,10);}), inc=true; for(var i=1;i<v0.length;i++) if(v0[i]<=v0[i-1]) inc=false; if(inc&&v0.length>1) used[0]=1; }
    /* 份數：剩下的小數字欄 */
    for(c=0;c<nc;c++){ if(!used[c]&&allNum(c,1,50)){ take('份數',c); break; } }
    /* 收單人：內容都是老師名字的那欄 */
    for(c=0;c<nc;c++){ if(!used[c]&&vals[c].length&&vals[c].every(function(x){return teachers[x];})){ take('收單人',c); break; } }
    /* 姓名：2–4 個中文字的欄，選最靠近生日左邊的那欄 */
    var anchor=idx['生日年']!==undefined?idx['生日年']:(idx['__ymd']!==undefined?idx['__ymd']:nc), best=-1;
    for(c=0;c<nc;c++){ if(!used[c]&&share(c,/^[一-鿿]{2,4}$/)>=.6){ if(best<0||(c<anchor&&(best>anchor||c>best))) best=c; } }
    if(best>=0) take('姓名',best);
    /* 祈願：地址後面、字比較多的文字欄 */
    for(c=(idx['居住地址']!==undefined?idx['居住地址']+1:0);c<nc;c++){ if(!used[c]&&vals[c].length&&share(c,/^[^\d]{3,}/)>=.5){ take('祈願',c); break; } }
    return idx;
  }
  function parseTable(text){
    var lines=text.replace(/\r/g,'').split('\n').filter(function(x){return x.trim();}).map(function(L){return L.split('\t');});
    if(!lines.length) return [];
    var head=lines[0].map(function(x){return x.trim();}), idx={}, hasHead=false;
    Object.keys(HDR).forEach(function(k){ head.forEach(function(h,i){ if(idx[k]===undefined&&HDR[k].indexOf(h)>=0){ idx[k]=i; hasHead=true; } }); });
    var body=hasHead?lines.slice(1):lines;
    if(!hasHead){ idx=guessCols(body); }
    return body.map(function(r){ var o={};
      Object.keys(idx).forEach(function(k){ var v=(r[idx[k]]||'').trim(); if(v) o[k]=v; });
      if(o['__ymd']){ var bm=o['__ymd'].match(/(\d{2,4})\s*[\/\.\-年]\s*(閏?\d{1,2})\s*[\/\.\-月]\s*(\d{1,2})/); if(bm){ o['生日年']=bm[1]; o['生日月']=bm[2]; o['生日日']=bm[3]; } delete o['__ymd']; }
      if(o['生日年']) o['生日年']=rocY(o['生日年']);
      if(o['時辰']) o['時辰']=o['時辰'].replace('時','');
      if(o['生日別']) o['生日別']=/國|陽/.test(o['生日別'])?'國':'農'; else o['生日別']='農';
      if(o['項目']){ var it=o['項目']; o.__items=ITEMS_ALL.indexOf(it)>=0?[it]:(ITEM_ALIAS[it]?[ITEM_ALIAS[it]]:findItems(it)); delete o['項目']; } else o.__items=[];
      return o; }).filter(function(o){ return o['姓名']; });
  }
  var PASTE=[];
  window.fdtPasteOpen=function(){
    sty();
    var cat=CURCAT||'法會';
    if(['法會','普桌','祭改','斗燈','送窮'].indexOf(cat)<0){ toast('「'+cat+'」請用一般填單；貼上名單支援 法會、斗燈、祭改、普桌、送窮'); return; }
    var m=document.createElement('div'); m.className='fdt-mask'; m.id='fdtPaste';
    m.innerHTML='<div class="fdt-pan"><h3>📋 貼上名單（'+H(cat)+'）</h3><p class="sub">把客人在 LINE 傳的資料，或<b>舊試算表／Excel 直接選幾列複製</b>（不用連標題），整段貼在下面。一位客人一段（中間空一行），系統會自動拆好，你確認後再送出。</p>'+
      '<textarea id="fdtTxt" placeholder="例如：\n王小明\n農曆 70年5月3日 午時\n台中市南屯區大墩四街263號\n補財 1份、補庫 1份\n\n陳美麗 國曆1985/8/12 子時\n台北市信義區…"></textarea>'+
      (cat==='法會'?'<label class="l">沒寫項目的，預設報</label><select id="fdtDefItem"><option value="">（不預設，沒寫項目就跳過）</option>'+ITEMS_ALL.map(function(i){return '<option>'+i+'</option>';}).join('')+'</select>':'')+
      (cat==='斗燈'?'<label class="l">斗種</label><select id="fdtDou">'+['月老斗','財神斗','貴人斗','化煞斗','開運斗'].map(function(i){return '<option>'+i+'</option>';}).join('')+'</select><label class="l">加購類型</label><select id="fdtDouT">'+['單筆加購','季斗加購','令牌加購','五行年斗','五行季斗','VIP贈送年斗'].map(function(i){return '<option>'+i+'</option>';}).join('')+'</select>':'')+
      (cat==='普桌'?'<label class="l">捐掉或寄回</label><select id="fdtPz"><option>捐掉</option><option>寄回</option></select>':'')+
      '<div class="fdt-btns"><button class="no" onclick="fdtPasteClose()">取消</button><button class="go" onclick="fdtPasteParse()">拆成一筆一筆</button></div><div id="fdtPrev"></div></div>';
    document.body.appendChild(m);
    m.addEventListener('click',function(ev){ if(ev.target===m) fdtPasteClose(); });
  };
  window.fdtPasteClose=function(){ var m=document.getElementById('fdtPaste'); if(m) m.remove(); PASTE=[]; };
  window.fdtPasteParse=function(){
    var cat=CURCAT||'法會', txt=document.getElementById('fdtTxt').value||'';
    var recs=(txt.indexOf('\t')>=0)?parseTable(txt):splitBlocks(txt).map(parseBlock);
    var defIt=(document.getElementById('fdtDefItem')||{}).value||'';
    var shou=''; try{ var sh=(TBYNAME[TEACHER]||{}).shoudan||[]; shou=''; }catch(e){}
    PASTE=[];
    recs=recs.filter(function(o){ return o['姓名']||o['生日年']||o['居住地址']; });   /* 說明文字那段不要列出來 */
    recs.forEach(function(o){
      var base={}; Object.keys(o).forEach(function(k){ if(k.indexOf('__')!==0) base[k]=o[k]; });
      /* 收單人留空，跟一般填單一樣（2026-12-12） */
      if(cat==='法會'){
        var its=o.__items&&o.__items.length?o.__items:(defIt?[defIt]:[]);
        if(!its.length) PASTE.push({o:Object.assign({},base,{項目:'',份數:base['份數']||'1'}),on:false,warn:'沒有寫項目'});
        its.forEach(function(it){ var oo=Object.assign({},base,{項目:it,份數:base['份數']||'1'}), wn='';
          /* 祈願權限關著：有公版的項目換成公版；姻緣類（要對方資料）保留原文但提醒 */
          try{ if(typeof wishLockedFor==='function'&&wishLockedFor(it)){ var md=wishMode(it);
            if(md==='simple'){ oo['祈願']=WISH_SIMPLE[it]; }
            else if(oo['祈願']&&!(md==='water'&&WISH_WATER.some(function(x){return x[1]===oo['祈願'];}))) wn='祈願不是公版，送出後請到「編輯」用情境按鈕重帶'; } }catch(e){}
          var closed=false; try{ if(typeof itemOpen==='function'&&!itemOpen(it)) closed=true; }catch(e){}
          if(closed){ PASTE.push({o:oo,on:false,closed:true,warn:'「'+it+'」目前沒有開放，請換項目（這筆不會送出）'}); return; }
          PASTE.push({o:oo,on:true,warn:wn||undefined}); });
      } else if(cat==='斗燈'){
        PASTE.push({o:Object.assign({},base,{斗種:document.getElementById('fdtDou').value,加購類型:document.getElementById('fdtDouT').value,份數:base['份數']||'1'}),on:true});
      } else if(cat==='普桌'){
        PASTE.push({o:{'收單人':base['收單人'],'公司行號':base['公司行號']||'','姓名':base['姓名'],'居住地址':base['居住地址']||'','份數':base['份數']||'1','備註':base['祈願']||'','捐掉或寄回':document.getElementById('fdtPz').value},on:true});
      } else if(cat==='送窮'){
        var sq=Object.assign({},base,{份數:base['份數']||'1'}); ['祈願','項目','公司行號','時辰','備註'].forEach(function(k){ delete sq[k]; });
        PASTE.push({o:sq,on:true});
      } else {
        PASTE.push({o:Object.assign({},base,{份數:base['份數']||'1'}),on:true});
      }
    });
    PASTE.forEach(function(p){ var o=p.o, w=[];
      if(!o['姓名']) w.push('沒有姓名');
      if(cat!=='普桌'&&!(o['生日年']&&o['生日月']&&o['生日日'])) w.push('生日不完整');
      if(!o['居住地址']) w.push('沒有地址');
      if(w.length&&!p.warn) p.warn=w.join('、');
      if(!o['姓名']) p.on=false; });
    fdtRenderPrev();
  };
  function fdtRenderPrev(){
    var el=document.getElementById('fdtPrev'); if(!el) return;
    if(!PASTE.length){ el.innerHTML='<p class="sub" style="margin-top:12px">沒有拆出任何一筆，請確認每位客人有寫姓名。</p>'; return; }
    var n=PASTE.filter(function(p){return p.on;}).length;
    el.innerHTML='<p class="sub" style="margin-top:14px">拆出 '+PASTE.length+' 筆，勾選的才會送出。有紅字的請先確認。</p>'+PASTE.map(function(p,i){ var o=p.o;
      var line=[o['項目']||o['斗種']||'', o['份數']?('×'+o['份數']):'', (o['生日年']?(o['生日別']+' '+o['生日年']+'/'+o['生日月']+'/'+o['生日日']):''), o['時辰']?(o['時辰']+'時'):''].filter(Boolean).join('　');
      return '<div class="fdt-card'+(p.on?'':' off')+'"><div class="nm"><input type="checkbox" '+(p.on?'checked':'')+' onchange="fdtPasteTick('+i+',this.checked)">'+H(o['姓名']||'（沒有姓名）')+'</div>'+
        '<div class="kv">'+H(line)+'<br>'+H(o['居住地址']||'')+(o['祈願']?'<br>祈願：'+H(o['祈願']):'')+'</div>'+(p.warn?'<div class="warn">⚠ '+H(p.warn)+'</div>':'')+'</div>'; }).join('')+
      '<div class="fdt-btns"><button class="no" onclick="fdtPasteClose()">取消</button><button class="go" id="fdtSend" onclick="fdtPasteSend()">送出 '+n+' 筆</button></div>';
  }
  window.fdtPasteTick=function(i,on){ if(on&&!PASTE[i].o['姓名']){ toast('這筆沒有姓名，不能送出'); on=false; } if(on&&PASTE[i].closed){ toast('這個項目目前沒有開放，不能送出'); on=false; } PASTE[i].on=on; fdtRenderPrev(); };
  window.fdtPasteSend=function(){
    var cat=CURCAT||'法會'; var rows=PASTE.filter(function(p){return p.on;}).map(function(p){return p.o;});
    if(!rows.length){ toast('沒有勾選任何一筆'); return; }
    if(rows.some(function(r){return !r['姓名'];})){ toast('有勾選的資料沒有姓名'); return; }
    if(cat==='法會'&&rows.some(function(r){return !r['項目'];})){ toast('有勾選的資料沒有項目，請取消勾選或在上面選預設項目'); return; }
    var btn=document.getElementById('fdtSend'); if(btn){ btn.disabled=true; btn.textContent='送出中…'; }
    var cid='P'+Date.now()+Math.random().toString(36).slice(2,7);
    fetch(API_URL,{method:'POST',body:JSON.stringify({action:'addBatch',category:cat,month:MONTH,teacher:TEACHER,rows:rows,_cid:cid})}).then(function(r){return r.json();}).then(function(d){
      if(d&&d.ok){ toast('已送出 '+rows.length+' 筆'); fdtPasteClose(); loadList(); }
      else { toast('送出失敗：'+((d&&d.error)||'')); if(btn){ btn.disabled=false; btn.textContent='再送一次'; } }
    }).catch(function(){ toast('連線失敗，請再按一次（不會重複）'); if(btn){ btn.disabled=false; btn.textContent='再送一次'; } });
  };


  /* ---------- 5. 異動記錄（行政看誰改了什麼） ---------- */
  var CHG=[], CHG_F='all';
  function chgOpen(){
    sty();
    var m=document.createElement('div'); m.className='fdt-mask'; m.id='fdtChg';
    m.innerHTML='<div class="fdt-pan"><h3>📝 異動記錄</h3><p class="sub">老師或行政在填單裡修改、刪除的資料都會記在這裡（最新的在最上面）。紅色＝已經出過疏文又被改，要重印。</p>'+
      '<div class="fdt-tools" style="margin:0 0 6px"><button id="chgA" class="on">全部</button><button id="chgS">只看要重印的</button></div><div id="chgList"><p class="sub">讀取中…</p></div>'+
      '<div class="fdt-btns"><button class="no" onclick="document.getElementById(\'fdtChg\').remove()">關閉</button></div></div>';
    document.body.appendChild(m);
    m.addEventListener('click',function(ev){ if(ev.target===m) m.remove(); });
    document.getElementById('chgA').onclick=function(){ CHG_F='all'; chgRender(); };
    document.getElementById('chgS').onclick=function(){ CHG_F='shu'; chgRender(); };
    fetch(API_URL+'?action=changes&n=200').then(function(r){return r.json();}).then(function(d){
      CHG=(d&&d.changes)||[]; if(!d||!d.ok){ document.getElementById('chgList').innerHTML='<p class="sub">讀取失敗：'+H((d&&d.error)||'')+'</p>'; return; } chgRender();
    }).catch(function(){ document.getElementById('chgList').innerHTML='<p class="sub">連線失敗，請關掉再開一次</p>'; });
  }
  function chgRender(){
    var a=document.getElementById('chgA'), b=document.getElementById('chgS'); if(a){ a.classList.toggle('on',CHG_F==='all'); b.classList.toggle('on',CHG_F==='shu'); }
    var list=CHG.filter(function(c){ return CHG_F==='all' || (''+c['動作']).indexOf('已出疏文')>=0; });
    var el=document.getElementById('chgList'); if(!el) return;
    if(!list.length){ el.innerHTML='<p class="sub">'+(CHG_F==='shu'?'目前沒有出過疏文又被改的資料 👍':'還沒有異動記錄')+'</p>'; return; }
    el.innerHTML=list.map(function(c){
      var act=''+c['動作'], shu=act.indexOf('已出疏文')>=0, del=act.indexOf('刪除')===0;
      var by=(c['操作者']&&c['操作者']!==c['老師'])?('　<span style="color:#9c7e3a">由 '+H(c['操作者'])+' 代改</span>'):'';
      return '<div class="fdt-card" style="'+(shu?'border-color:#e3a9a1;background:#fdf1ef':'')+'"><div class="nm" style="justify-content:space-between;flex-wrap:wrap"><span>'+H(c['老師'])+'　<span style="font-weight:400;color:#8a7a5a;font-size:.85em">'+H(c['類別'])+'・'+H(c['月份'])+'</span></span><span style="font-size:.82em;color:#8a7a5a;font-weight:400">'+H(c['時間'])+'</span></div>'+
        '<div class="kv"><b style="color:'+(shu||del?'#b3453a':'#7a5a1a')+'">'+H(act)+'</b>　'+H(c['摘要'])+by+'</div></div>';
    }).join('');
  }
  /* ---------- 掛到原本的畫面上 ---------- */
  function addTools(){
    sty();
    var lc=document.querySelector('.listcard'); if(!lc||document.getElementById('fdtTools')) return;
    var v=lc.querySelector('.vipbar2');
    var d=document.createElement('div'); d.className='fdt-tools'; d.id='fdtTools';
    d.innerHTML='<button id="fdtMsBtn">☑️ 一次改很多筆</button><button id="fdtPasteBtn">📋 貼上名單</button>';
    if(v&&v.nextSibling) lc.insertBefore(d,v.nextSibling); else lc.appendChild(d);
    document.getElementById('fdtMsBtn').onclick=function(){ msToggle(); this.classList.toggle('on',MS); this.textContent=MS?'✅ 結束多選':'☑️ 一次改很多筆'; };
    document.getElementById('fdtPasteBtn').onclick=function(){ fdtPasteOpen(); };
  }
  var _renderList=renderList;
  renderList=function(){
    _renderList.apply(this,arguments);
    addTools();
    var b=document.getElementById('fdtMsBtn'); if(b){ b.classList.toggle('on',MS); b.textContent=MS?'✅ 結束多選':'☑️ 一次改很多筆'; }
    var area=document.getElementById('listArea'); if(!area) return;
    area.querySelectorAll('.entry').forEach(function(en){
      var eb=en.querySelector('.rowbtn.e'); if(!eb) return;
      var m=(eb.getAttribute('onclick')||'').match(/startEdit\('([^']*)','([^']*)'\)/); if(!m) return;
      var cat=m[1], id=m[2];
      var row=(DATA[cat]||[]).find(function(x){return String(x['編號'])===id;});
      if(row&&(''+(row['異動']||'')).indexOf('出過疏文')>=0&&!en.querySelector('.fdt-reprint')){ var inf=en.querySelector('.info'); if(inf){ var tg=document.createElement('div'); tg.className='fdt-reprint'; tg.style.cssText='color:#b3453a;font-size:.78em;font-weight:700;margin-top:2px'; tg.textContent='⚠ 出過疏文又被改，行政要重印'; inf.appendChild(tg); } }
      if(!en.querySelector('.rowbtn.c')){ var cb=document.createElement('button'); cb.className='rowbtn c'; cb.textContent='複製'; cb.onclick=function(){ fdtCopy(cat,id); }; eb.parentNode.insertBefore(cb,eb); }
      if(MS){
        var on=!!MS_SEL[id];
        if(MS_CAT&&MS_CAT!==cat) en.classList.add('msoff');
        if(!en.querySelector('.mschk')){ var ck=document.createElement('input'); ck.type='checkbox'; ck.className='mschk'; ck.checked=on; ck.onchange=function(){ fdtPick(cat,id,this.checked); }; en.insertBefore(ck,en.firstChild); }
      }
    });
    admBar();
  };
  var _loadList=loadList;
  loadList=function(){ var r=_loadList.apply(this,arguments); admBar(); return r; };
})();
