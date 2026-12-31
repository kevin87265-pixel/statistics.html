/* =========================================================
   📊 試算表模式（2026-12-09）
   - 欄位順序跟老師以前的 Google 試算表一模一樣（A 序號、B 收單人…），
     從舊試算表選一整塊複製，點對應的格子貼上就好
   - 本月已經有的資料也列在上面，可以直接改；下面是空白列給新的
   - 按「儲存」才會寫進資料庫：改過的更新、新的新增
   - 行政在「⚙ 老師填單選項設定」針對個別老師開放
   ========================================================= */
(function(){
  'use strict';
  function H(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  var L='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  /* 每一類的欄位（跟試算表一樣的順序）。k＝資料庫欄位；ro＝唯讀 */
  var LAYOUT={
    '法會':[{t:'序號',ro:1},{t:'收單人',k:'收單人'},{t:'公司行號',k:'公司行號'},{t:'姓名',k:'姓名'},{t:'生日-農曆',k:'生日別',w:56},{t:'年',k:'生日年',w:46},{t:'月',k:'生日月',w:46},{t:'日',k:'生日日',w:40},{t:'時辰',k:'時辰',w:46},{t:'居住地址',k:'居住地址',w:230},{t:'項目',k:'項目',w:120},{t:'份數',k:'份數',w:44},{t:'祈願',k:'祈願',w:230},{t:'筆記',k:'筆記',w:140}],
    '斗燈':[{t:'序號',ro:1},{t:'收單人',k:'收單人'},{t:'加購類型',k:'加購類型',w:96},{t:'姓名',k:'姓名'},{t:'生日-農曆',ro:1,fix:'農',w:56},{t:'年',k:'生日年',w:46},{t:'月',k:'生日月',w:46},{t:'日',k:'生日日',w:40},{t:'時辰',k:'時辰',w:46},{t:'居住地址',k:'居住地址',w:230},{t:'斗種',k:'斗種',w:80},{t:'份數',k:'份數',w:44},{t:'令牌字',k:'令牌字或祈願',w:110},{t:'祈願',k:'祈願',w:200},{t:'筆記',k:'筆記',w:140}],
    '祭改':[{t:'序號',ro:1},{t:'收單人',k:'收單人'},{t:'公司行號',k:'公司行號'},{t:'姓名',k:'姓名'},{t:'生日-農曆',k:'生日別',w:56},{t:'年',k:'生日年',w:46},{t:'月',k:'生日月',w:46},{t:'日',k:'生日日',w:40},{t:'時辰',k:'時辰',w:46},{t:'居住地址',k:'居住地址',w:230},{t:'項目',ro:1,fix:'祭改',w:56},{t:'份數',k:'份數',w:44},{t:'性別',k:'性別',w:50},{t:'衣服',k:'衣服',w:80},{t:'筆記',k:'筆記',w:140}],
    '還陰債':[{t:'序號',ro:1},{t:'收單人',k:'收單人'},{t:'陽世報恩人',k:'陽世報恩人'},{t:'亡者生日-國曆',ro:1,fix:'國',w:60},{t:'年',k:'亡者生日年',w:46},{t:'月',k:'亡者生日月',w:46},{t:'日',k:'亡者生日日',w:40},{t:'時辰',k:'時辰',w:46},{t:'報恩人居住地址',k:'報恩人居住地址',w:230},{t:'項目',ro:1,fix:'拔薦牒文',w:76},{t:'份數',k:'份數',w:44},{t:'祈願',k:'祈願',w:200},{t:'牒文類別',k:'牒文類別',w:96},{t:'卒于年',k:'卒于年',w:50},{t:'卒于月',k:'卒于月',w:50},{t:'卒于日',k:'卒于日',w:50},{t:'歲數',k:'歲數',w:46},{t:'姓',k:'姓',w:46},{t:'公/姑娘/媽',k:'公姑娘媽',w:76},{t:'名',k:'名',w:70},{t:'考/妣',k:'考妣',w:50},{t:'神位地址',k:'神位地址',w:200},{t:'先祖名',k:'先祖名',w:200},{t:'',ro:1,w:20},{t:'筆記',k:'筆記',w:140}],
    '普桌':[{t:'序號',ro:1},{t:'公司行號',k:'公司行號'},{t:'姓名',k:'姓名'},{t:'居住地址',k:'居住地址',w:230},{t:'份數',k:'份數',w:44},{t:'備註',k:'備註',w:160},{t:'捐掉或寄回',k:'捐掉或寄回',w:86},{t:'收單人',k:'收單人'},{t:'筆記',k:'筆記',w:140}],
    '送窮':[{t:'序號',ro:1},{t:'收單人',k:'收單人'},{t:'姓名',k:'姓名'},{t:'生日-農曆',k:'生日別',w:56},{t:'年',k:'生日年',w:46},{t:'月',k:'生日月',w:40},{t:'日',k:'生日日',w:40},{t:'時辰',k:'時辰',w:46},{t:'居住地址',k:'居住地址',w:230},{t:'份數',k:'份數',w:44},{t:'筆記',k:'筆記',w:140}]
  };
  var ITEMS_ALL=['補財','補庫','補運(消災解厄)','夫妻(金姻緣)','貴人(木姻緣)','單身(水姻緣)','和合(火姻緣)','同性(土姻緣)','冤親(解冤釋結)','化小人','招貴人','天赦金'];
  var ALIAS={'補運':'補運(消災解厄)','消災解厄':'補運(消災解厄)','夫妻':'夫妻(金姻緣)','金姻緣':'夫妻(金姻緣)','貴人':'貴人(木姻緣)','木姻緣':'貴人(木姻緣)','單身':'單身(水姻緣)','水姻緣':'單身(水姻緣)','和合':'和合(火姻緣)','火姻緣':'和合(火姻緣)','同性':'同性(土姻緣)','土姻緣':'同性(土姻緣)','冤親':'冤親(解冤釋結)','解冤釋結':'冤親(解冤釋結)','天赦':'天赦金'};
  var YIN_T=['個人正魂','冤親債主','歷代祖先','地基主','嬰靈','獸魂','辭祖'];
  var DOU_T=['單筆加購','季斗加購','令牌加購','五行年斗','五行季斗','VIP贈送年斗'], DOU_K=['月老斗','財神斗','貴人斗','化煞斗','開運斗'];
  var G={cat:'',cols:[],rows:[]};   // rows: {id:'編號'|null, orig:{}, v:[...]}

  function canGrid(){ try{ if(typeof betaUnlocked==='function'&&betaUnlocked()) return true; if(ADMIN_NAMES.indexOf(TEACHER)>=0) return true; return !!cfgFor(TEACHER).grid; }catch(e){ return false; } }
  window.fdGridAllowed=canGrid;

  function sty(){
    if(document.getElementById('fdgSty')) return;
    var s=document.createElement('style'); s.id='fdgSty';
    s.textContent=[
      '#fdg{position:fixed;inset:0;z-index:9000;background:#faf7ef;display:flex;flex-direction:column;color:#3a3226}',
      '#fdg .hd{padding:12px 16px 10px;border-bottom:1px solid #e6dcc4;background:#fffdf7}',
      '#fdg .hd h3{margin:0 0 4px;font-size:18px;color:#7a5a1a}',
      '#fdg .hd .back{border:1px solid #c9b48a;background:#fff;color:#7a5a1a;border-radius:9px;padding:6px 12px;font-family:inherit;font-size:14px;font-weight:700;cursor:pointer;margin-bottom:8px}',
      '#fdg .bar button:disabled{opacity:.4;cursor:default}',
      '#fdg .hd p{margin:0;font-size:13px;color:#8a7a5a;line-height:1.6}',
      '#fdg .bar{display:flex;gap:8px;flex-wrap:wrap;padding:10px 16px;border-bottom:1px solid #eee3cc;background:#fffdf7}',
      '#fdg .bar button{border:1px solid #c9b48a;background:#fff;color:#7a5a1a;border-radius:9px;padding:8px 14px;font-family:inherit;font-size:14px;font-weight:700;cursor:pointer}',
      '#fdg .bar button.go{background:#9c7e3a;color:#fff;border-color:#9c7e3a}',
      '#fdg .bar .msg{flex:1 1 100%;font-size:13px;color:#8a7a5a}',
      '#fdg .fdg-wrap{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;max-width:none;margin:0;padding:0 0 40px}',
      '#fdg table{border-collapse:collapse;font-size:13px;background:#fff;width:auto;max-width:none;margin:0;table-layout:auto}',
      '#fdg th,#fdg td{border:1px solid #e3d9c2;padding:0;height:28px}',
      '#fdg thead th{position:sticky;top:0;z-index:2;background:#f3ecdc;color:#6a5426;font-weight:700;padding:2px 4px;white-space:nowrap}',
      '#fdg thead tr:first-child th{top:0;font-weight:400;color:#a08c60;font-size:11px}',
      '#fdg thead tr:nth-child(2) th{top:21px}',
      '#fdg td input{border:0;outline:0;width:100%;height:28px;padding:0 5px;font-family:inherit;font-size:13px;background:transparent;color:#3a3226}',
      '#fdg td input:focus{box-shadow:inset 0 0 0 2px #4a8af4;background:#fff}',
      '#fdg td.ro{background:#f6f2e8;color:#a09070;text-align:center;font-size:12px;padding:0 4px}',
      '#fdg tr.old td{background:#fbfaf6}',
      '#fdg td.chg,#fdg td.chg input{background:#fff6cc}',
      '#fdg tr.bad td{background:#fdecea!important}',
      '#fdg tr.warn td.ro{background:#fdf1d8}',
      '#fdg .sep td{background:#efe6d2;color:#7a5a1a;font-size:12px;font-weight:700;padding:3px 8px;height:auto}',
      '#fdg .tag{display:inline-block;font-size:10px;border-radius:4px;padding:0 3px;margin-left:2px;background:#e8f1e3;color:#3d6b2a}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function rowFromRec(e){ return G.cols.map(function(c){ if(c.fix) return c.fix; if(!c.k) return ''; var v=e[c.k]; return v==null?'':String(v); }); }
  function blank(){ return G.cols.map(function(c){ return c.fix||''; }); }

  window.fdGridOpen=function(){
    var cat=CURCAT||'法會';
    if(!LAYOUT[cat]){ toast('試算表模式支援 法會、斗燈、還陰債、祭改、普桌、送窮；「'+cat+'」請用一般填單'); return; }
    sty();
    G={cat:cat,cols:LAYOUT[cat],rows:[]};
    (DATA[cat]||[]).forEach(function(e){ var v=rowFromRec(e); G.rows.push({id:String(e['編號']||''),orig:e,v:v,o:v.slice(),shu:(''+(e['疏文狀態']||'')).indexOf('已出')>=0}); });
    for(var i=0;i<20;i++){ var b=blank(); G.rows.push({id:null,v:b,o:b.slice()}); }
    var m=document.createElement('div'); m.id='fdg';
    m.innerHTML='<div class="hd"><button class="back" id="fdgBack">← 返回填單</button><h3>📊 試算表模式・'+H(cat)+'・'+H(MONTH)+'</h3><p>在舊試算表選好一整塊<b>複製</b>，回來按<b>「📋 整塊貼上」</b>就會自動填到下面的空白列（也可以點格子直接貼）。貼錯了按<b>「↩ 復原」</b>。上面灰色是本月已有的，可以直接改；改過的會變黃色。<b>按「💾 儲存」才會存進資料庫。</b></p></div>'+
      '<div class="bar"><button class="go" id="fdgPasteBtn">📋 整塊貼上</button><button id="fdgUndo" disabled>↩ 復原</button><button class="go" id="fdgSave">💾 儲存</button><button id="fdgMore">＋再加 20 列</button><span class="msg" id="fdgMsg"></span></div>'+
      '<div class="fdg-wrap" id="fdgWrap"></div>';
    document.body.appendChild(m);
    document.getElementById('fdgBack').onclick=close;
    document.getElementById('fdgUndo').onclick=undo;
    document.getElementById('fdgPasteBtn').onclick=pasteBtn;
    G.undo=[]; G.closing=false;
    try{ history.pushState({fdg:1},''); }catch(e){}
    document.getElementById('fdgMore').onclick=function(){ for(var i=0;i<20;i++){ var b=blank(); G.rows.push({id:null,v:b,o:b.slice()}); } render(); };
    document.getElementById('fdgSave').onclick=save;
    render();
  };
  function dirty(){ return G.rows.some(function(r){ return r.v.some(function(x,i){ return x!==r.o[i]; }); }); }
  function removeOverlay(){ var m=document.getElementById('fdg'); if(m) m.remove(); var pb=document.getElementById('fdgPb'); if(pb) pb.remove(); }
  /* 返回：按畫面上的「← 返回填單」或手機的返回鍵都會回到填單頁 */
  function close(){ if(dirty()&&!confirm('還有沒儲存的內容，確定要返回嗎？（沒存的會不見）')) return; G.closing=true; try{ if(history.state&&history.state.fdg){ history.back(); return; } }catch(e){} removeOverlay(); }
  window.addEventListener('popstate',function(){
    if(!document.getElementById('fdg')) return;
    if(G.closing||!dirty()||confirm('還有沒儲存的內容，確定要返回嗎？（沒存的會不見）')){ removeOverlay(); G.closing=false; return; }
    try{ history.pushState({fdg:1},''); }catch(e){}
  });
  /* 復原：貼上或修改前先記一份 */
  function snap(){ G.undo.push(G.rows.map(function(r){ return {id:r.id,orig:r.orig,shu:r.shu,o:r.o,v:r.v.slice()}; })); if(G.undo.length>30) G.undo.shift(); var u=document.getElementById('fdgUndo'); if(u) u.disabled=false; }
  function undo(){ if(!G.undo.length) return; G.rows=G.undo.pop(); render(); var u=document.getElementById('fdgUndo'); if(u) u.disabled=!G.undo.length; var msg=document.getElementById('fdgMsg'); if(msg) msg.textContent='已復原上一步'; }
  /* 整塊貼上：自動放到第一個空白列，不用點格子 */
  function firstEmpty(){ for(var i=0;i<G.rows.length;i++){ var r=G.rows[i]; if(!r.id&&!r.v.some(function(x,ci){ return x&&!G.cols[ci].fix; })) return i; } var b=blank(); G.rows.push({id:null,v:b,o:b.slice()}); return G.rows.length-1; }
  function pasteBlock(t){
    var lines=t.replace(/\r/g,'').replace(/\n+$/,'').split('\n').filter(function(x){return x.trim();}).map(function(x){ return x.split('\t'); });
    if(!lines.length) return false;
    var w=0; lines.forEach(function(a){ w=Math.max(w,a.length); });
    var numFirst=lines.every(function(a){ return /^\d*$/.test((a[0]||'').trim()); })&&lines.some(function(a){ return (a[0]||'').trim(); });
    var c0=(w>=G.cols.length||numFirst)?0:1;
    fill(firstEmpty(),c0,lines); return true;
  }
  function fill(r0,c0,lines){
    snap();
    var need=r0+lines.length-G.rows.length; for(var i=0;i<need+3;i++){ var b=blank(); G.rows.push({id:null,v:b,o:b.slice()}); }
    lines.forEach(function(a,li){ var row=G.rows[r0+li];
      a.forEach(function(val,ai){ var c=c0+ai; if(c>=G.cols.length) return; if(G.cols[c].ro) return; row.v[c]=String(val).trim(); }); });
    render();
    var msg=document.getElementById('fdgMsg'); if(msg) msg.textContent='已貼上 '+lines.length+' 列（黃色），確認後按「💾 儲存」；貼錯按「↩ 復原」';
    var el=document.querySelector('#fdg tr[data-r="'+r0+'"]'); if(el) el.scrollIntoView({block:'center'});
  }
  function pasteBtn(){
    var done=false;
    try{ if(navigator.clipboard&&navigator.clipboard.readText){ navigator.clipboard.readText().then(function(t){ if(t&&(t.indexOf('\t')>=0||t.indexOf('\n')>=0)){ done=true; pasteBlock(t); } else pasteBox(); }).catch(pasteBox); return; } }catch(e){}
    pasteBox();
  }
  /* 讀不到剪貼簿（手機常見）→ 開一個框讓他長按貼上 */
  function pasteBox(){
    if(document.getElementById('fdgPb')) return;
    var d=document.createElement('div'); d.id='fdgPb';
    d.style.cssText='position:fixed;inset:0;z-index:9100;background:rgba(40,30,10,.45);display:flex;align-items:flex-start;justify-content:center;padding:60px 16px 16px';
    d.innerHTML='<div style="background:#fffdf7;border-radius:14px;padding:16px;width:100%;max-width:560px;box-shadow:0 8px 30px rgba(0,0,0,.2)">'+
      '<div style="font-size:17px;font-weight:800;color:#7a5a1a;margin-bottom:4px">📋 整塊貼上</div>'+
      '<div style="font-size:13px;color:#8a7a5a;margin-bottom:10px">在下面框框<b>長按 → 貼上</b>（電腦按 Ctrl+V），再按「放進表格」。</div>'+
      '<textarea id="fdgPbT" style="width:100%;height:160px;border:1px solid #d8cca8;border-radius:9px;padding:8px;font-size:14px;font-family:inherit;box-sizing:border-box" placeholder="貼在這裡"></textarea>'+
      '<div style="display:flex;gap:8px;margin-top:10px"><button id="fdgPbGo" style="flex:1;background:#9c7e3a;color:#fff;border:0;border-radius:9px;padding:11px;font-size:15px;font-weight:700;font-family:inherit">放進表格</button>'+
      '<button id="fdgPbX" style="background:#f0ece0;color:#5a4a2a;border:0;border-radius:9px;padding:11px 18px;font-size:15px;font-family:inherit">取消</button></div></div>';
    document.body.appendChild(d);
    var ta=document.getElementById('fdgPbT'); setTimeout(function(){ ta.focus(); },50);
    document.getElementById('fdgPbX').onclick=function(){ d.remove(); };
    document.getElementById('fdgPbGo').onclick=function(){ var t=ta.value; if(!t.trim()){ ta.focus(); return; } d.remove(); pasteBlock(t); };
  }

  function render(){
    var w=document.getElementById('fdgWrap'); if(!w) return;
    var h='<table><thead><tr><th></th>'+G.cols.map(function(c,i){ return '<th>'+L[i]+'</th>'; }).join('')+'</tr><tr><th></th>'+G.cols.map(function(c){ return '<th>'+H(c.t)+'</th>'; }).join('')+'</tr></thead><tbody>';
    var nOld=G.rows.filter(function(r){return r.id;}).length, seq=0;
    G.rows.forEach(function(r,ri){
      if(ri===0&&nOld) h+='<tr class="sep"><td colspan="'+(G.cols.length+1)+'">本月已有 '+nOld+' 筆（可以直接改）</td></tr>';
      if(ri===nOld) h+='<tr class="sep"><td colspan="'+(G.cols.length+1)+'">⬇ 新的貼在這裡</td></tr>';
      seq++;
      h+='<tr class="'+(r.id?'old':'')+(r.bad?' bad':'')+(r.warn?' warn':'')+'" data-r="'+ri+'"><td class="ro" title="'+H(r.bad||r.warn||'')+'">'+(r.bad?'⚠':(r.warn?'！':(r.shu?'疏':'')))+'</td>';
      G.cols.forEach(function(c,ci){
        var v=r.v[ci];
        if(c.ro){ h+='<td class="ro">'+(ci===0?seq:H(v))+'</td>'; return; }
        var chg=v!==r.o[ci];
        h+='<td'+(chg?' class="chg"':'')+'><input data-r="'+ri+'" data-c="'+ci+'" value="'+H(v)+'" style="min-width:'+(c.w||70)+'px" autocomplete="off"></td>';
      });
      h+='</tr>';
    });
    h+='</tbody></table>';
    w.innerHTML=h;
    w.querySelectorAll('input').forEach(function(inp){
      inp.addEventListener('focus',function(){ inp._snapped=false; });
      inp.addEventListener('input',function(){ var r=+inp.dataset.r,c=+inp.dataset.c; if(!inp._snapped){ inp._snapped=true; snap(); } G.rows[r].v[c]=inp.value; inp.parentNode.classList.toggle('chg',inp.value!==G.rows[r].o[c]); });
      inp.addEventListener('paste',onPaste);
      inp.addEventListener('keydown',onKey);
    });
    var msg=document.getElementById('fdgMsg'); if(msg&&!msg.dataset.keep) msg.textContent='';
  }
  function focusCell(r,c){ var el=document.querySelector('#fdg input[data-r="'+r+'"][data-c="'+c+'"]'); if(el){ el.focus(); el.select&&el.select(); } }
  function onKey(ev){
    var r=+this.dataset.r,c=+this.dataset.c;
    if((ev.ctrlKey||ev.metaKey)&&(ev.key==='z'||ev.key==='Z')){ ev.preventDefault(); undo(); return; }
    if(ev.key==='Enter'||ev.key==='ArrowDown'){ ev.preventDefault(); focusCell(r+1,c); }
    else if(ev.key==='ArrowUp'){ ev.preventDefault(); focusCell(r-1,c); }
  }
  function onPaste(ev){
    var t=(ev.clipboardData||window.clipboardData).getData('text')||'';
    if(t.indexOf('\t')<0&&t.indexOf('\n')<0) return;   // 單一格照一般貼上
    ev.preventDefault();
    var lines=t.replace(/\r/g,'').replace(/\n+$/,'').split('\n').map(function(x){ return x.split('\t'); });
    var r0=+this.dataset.r, c0=+this.dataset.c;
    /* 連序號一起複製、卻點在 B 欄 → 自動往左對齊到 A 欄 */
    if(c0===1&&lines.length&&lines.every(function(a){ return /^\d*$/.test((a[0]||'').trim()); })&&lines.some(function(a){return (a[0]||'').trim();})&&lines[0].length>=G.cols.length-1) c0=0;
    fill(r0,c0,lines);
  }

  function rocY(y){ y=String(y).trim(); if(!/^\d+$/.test(y)) return y; var n=parseInt(y,10); if(n>=1911) n-=1911; return String(n); }
  function norm(cat,o){
    if(o['生日別']!==undefined){ var b=o['生日別']; o['生日別']=/國|陽|西/.test(b)?'國':'農'; }
    if(o['生日年']) o['生日年']=rocY(o['生日年']);
    if(o['生日月']) o['生日月']=o['生日月'].replace(/月$/,'');
    if(o['生日日']) o['生日日']=o['生日日'].replace(/日$/,'');
    if(o['時辰']) o['時辰']=o['時辰'].replace(/時$/,'');
    if(o['份數']!==undefined){ var q=parseInt(o['份數'],10); o['份數']=String(q>0?q:1); }
    if(cat==='法會'&&o['項目']){ var it=o['項目'].trim(); o['項目']=ITEMS_ALL.indexOf(it)>=0?it:(ALIAS[it]||it); }
    if(cat==='還陰債'){
      if(o['牒文類別']) o['牒文類別']=o['牒文類別'].replace('拔薦牒文','').trim();
      ['亡者生日年','卒于年'].forEach(function(k){ if(o[k]) o[k]=rocY(o[k]); });
      if(o['時辰']) o['時辰']=o['時辰'].replace(/時$/,'');
      /* 先祖名：跟一般填單一樣自動組 */
      var t=o['牒文類別'], SUF={'歷代祖先':'氏九玄七祖歷代祖先','嬰靈':'氏嬰靈','辭祖':'氏歷代祖先'};
      if(SUF[t]){ var sx=(o['先祖名']||'').trim(); if(sx&&sx.indexOf(SUF[t].slice(1))<0) o['先祖名']=sx+SUF[t]; }
      if(t==='個人正魂'&&!(o['先祖名']||'').trim()) o['先祖名']=(o['姓']||'')+(o['公姑娘媽']||'')+(o['名']||'');
      if(t==='冤親債主'){ var nn=(o['陽世報恩人']||'').trim(); if(nn) o['先祖名']=nn.charAt(0)+'氏前世今生之冤親債主'; }
    }
    /* 收單人留空，跟一般填單一樣；不自動填老師名字，免得同步時蓋掉試算表B欄自己寫的備註（2026-12-12） */
    return o;
  }
  function check(cat,o){
    if(cat==='還陰債'){
      if(!o['陽世報恩人']) return {bad:'沒有陽世報恩人'};
      if(YIN_T.indexOf(o['牒文類別'])<0) return {bad:'牒文類別要填：'+YIN_T.join('／')};
      var yw=[]; if(!o['報恩人居住地址']) yw.push('沒有地址'); if(!o['先祖名']) yw.push('沒有先祖名');
      return {warn:yw.join('、')};
    }
    if(!o['姓名']) return {bad:'沒有姓名'};
    if(cat==='法會'&&ITEMS_ALL.indexOf(o['項目'])<0) return {bad:o['項目']?'項目「'+o['項目']+'」不認得':'沒有項目'};
    if(cat==='法會'){ try{ if(typeof itemOpen==='function'&&!itemOpen(o['項目'])) return {bad:'「'+o['項目']+'」目前沒有開放，請換項目'}; }catch(e){} }
    if(cat==='斗燈'&&DOU_T.indexOf(o['加購類型'])<0) return {bad:'加購類型要填：'+DOU_T.join('／')};
    if(cat==='斗燈'&&DOU_K.indexOf(o['斗種'])<0) return {bad:'斗種要填：'+DOU_K.join('／')};
    var w=[];
    if(cat!=='普桌'&&!(o['生日年']&&o['生日月']&&o['生日日'])) w.push('生日不完整');
    if(!o['居住地址']) w.push('沒有地址');
    /* 祈願權限關著：有公版的換公版 */
    if(cat==='法會'){ try{ if(typeof wishLockedFor==='function'&&wishLockedFor(o['項目'])){ var md=wishMode(o['項目']);
      if(md==='simple') o['祈願']=WISH_SIMPLE[o['項目']];
      else if(o['祈願']&&!(md==='water'&&WISH_WATER.some(function(x){return x[1]===o['祈願'];}))) w.push('祈願不是公版（之後到「編輯」用情境按鈕重帶）'); } }catch(e){} }
    return {warn:w.join('、')};
  }
  function recOf(r){ var o={}; G.cols.forEach(function(c,i){ if(c.k) o[c.k]=String(r.v[i]==null?'':r.v[i]).trim(); }); return o; }

  function save(){
    var cat=G.cat, adds=[], upds=[], bad=0, warn=0;
    G.rows.forEach(function(r){ r.bad=''; r.warn='';
      var changed=r.v.some(function(x,i){ return x!==r.o[i]; });
      if(!r.id){ if(!r.v.some(function(x,i){ return x&&!G.cols[i].fix; })) return; }
      else if(!changed) return;
      var o=norm(cat,recOf(r)), k=check(cat,o);
      if(k.bad){ r.bad=k.bad; bad++; return; }
      if(k.warn){ r.warn=k.warn; warn++; }
      if(r.id){ var full=Object.assign({},r.orig,o,{'編號':r.id}); Object.keys(full).forEach(function(x){ if(x.indexOf('__')===0) delete full[x]; }); upds.push(full); }
      else adds.push(o);
    });
    var msg=document.getElementById('fdgMsg');
    if(bad){ render(); if(msg) msg.innerHTML='<b style="color:#b3453a">有 '+bad+' 列標 ⚠ 沒辦法存</b>（把手指放在 ⚠ 上可以看原因，或看下面）。<br>'+G.rows.filter(function(r){return r.bad;}).slice(0,5).map(function(r){ return H((r.v[G.cols.findIndex(function(c){return c.k==='姓名'||c.k==='陽世報恩人';})]||'（沒姓名）')+'：'+r.bad); }).join('<br>'); return; }
    if(!adds.length&&!upds.length){ if(msg) msg.textContent='沒有新的或改過的資料'; return; }
    if(!confirm('要儲存嗎？\n新增 '+adds.length+' 筆、修改 '+upds.length+' 筆'+(warn?'\n（其中 '+warn+' 筆有提醒：缺生日或地址等，存了之後可以再補）':''))) { render(); return; }
    var btn=document.getElementById('fdgSave'); btn.disabled=true; btn.textContent='儲存中…';
    var jobs=[];
    if(adds.length) jobs.push(fetch(API_URL,{method:'POST',body:JSON.stringify({action:'addBatch',category:cat,teacher:TEACHER,month:MONTH,rows:adds,_cid:'G'+Date.now()+Math.random().toString(36).slice(2,7)})}).then(function(x){return x.json();}));
    if(upds.length) jobs.push(fetch(API_URL,{method:'POST',body:JSON.stringify({action:'updateMany',category:cat,teacher:TEACHER,month:MONTH,items:upds})}).then(function(x){return x.json();}));
    Promise.all(jobs).then(function(rs){
      var fail=rs.filter(function(d){ return !d||!d.ok; });
      if(fail.length){ btn.disabled=false; btn.textContent='💾 再存一次'; if(msg) msg.innerHTML='<b style="color:#b3453a">沒有存成功：'+H((fail[0]&&fail[0].error)||'請再按一次')+'</b>'; return; }
      var last=rs[rs.length-1]; if(last&&last.data) DATA=last.data;
      toast('已儲存：新增 '+adds.length+' 筆、修改 '+upds.length+' 筆');
      try{ loadList(); }catch(e){}
      G.rows.forEach(function(r){ r.o=r.v.slice(); }); G.closing=true; try{ if(history.state&&history.state.fdg){ history.back(); } else removeOverlay(); }catch(e){ removeOverlay(); }
    }).catch(function(){ btn.disabled=false; btn.textContent='💾 再存一次'; if(msg) msg.innerHTML='<b style="color:#b3453a">連線失敗，請再按一次（不會重複新增）</b>'; });
  }

  /* 按鈕掛在「☑️ 一次改很多筆／📋 貼上名單」那排 */
  function addBtn(){
    var bar=document.getElementById('fdtTools'); if(!bar) return;
    var b=document.getElementById('fdgBtn');
    if(!canGrid()){ if(b) b.remove(); return; }
    if(!b){ b=document.createElement('button'); b.id='fdgBtn'; b.textContent='📊 試算表模式'; b.onclick=window.fdGridOpen; bar.insertBefore(b,bar.firstChild); }
  }
  setInterval(addBtn,1500);
})();
