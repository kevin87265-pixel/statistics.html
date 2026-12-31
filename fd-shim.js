/* =====================================================================
   香量填單：新後台轉接（2026-11-28）
   把原本打到 Google Apps Script 的請求，改成讀寫 Supabase 資料庫。
   回傳的格式跟原本一模一樣，所以各頁面的程式不用改。
   開關：FD_ON=true 走新資料庫；網址加 ?fd=0 可暫時切回舊後台，?fd=1 強制走新的。
   ===================================================================== */
(function(){
  var FD_ON = true;    // 2026-11-28 正式切換到資料庫（網址加 ?fd=0 可暫時切回舊後台）
  try{ var qs=new URLSearchParams(location.search); if(qs.get('fd')==='0') FD_ON=false; if(qs.get('fd')==='1') FD_ON=true; }catch(e){}
  window.FD_ON = FD_ON;
  if(!FD_ON) return;

  var SB_URL='https://plgrsxtlaznajzqgcuqr.supabase.co/rest/v1/rpc/';
  var SB_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBsZ3JzeHRsYXpuYWp6cWdjdXFyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ5Njg1MDIsImV4cCI6MjA5MDU0NDUwMn0.XyZ0wQbZQ-CInglRpv-MHMuMvkviRovm-o-On_FeyGs';
  var OLD='script.google.com/macros/s/AKfycbwSM81dVKy_ZkFdQneulQKv7m13rfYe8xonhBFPI6T1sASw3A2Q3rBNjJ1oY3MsOPIYZw/exec';
  var origFetch = window.fetch.bind(window);

  var ITEMS=['補財','補庫','補運(消災解厄)','夫妻(金姻緣)','貴人(木姻緣)','單身(水姻緣)','和合(火姻緣)','同性(土姻緣)','冤親(解冤釋結)','化小人','招貴人'];
  var CATS=['法會','斗燈','還陰債','祭改','普桌','送窮'];
  var TPL={
    '法會':{hr:12,ds:13,cells:{B:'收單人',C:'公司行號',D:'姓名',E:'生日-農曆',F:'生日-年',G:'生日-月',H:'生日-日',I:'時辰',J:'居住地址',K:'項目',L:'份數',M:'備註(若無則免填)',N:'祈願'},
      map:{收單人:'B',公司行號:'C',姓名:'D',生日別:'E',生日年:'F',生日月:'G',生日日:'H',時辰:'I',居住地址:'J',項目:'K',份數:'L',備註:'M',祈願:'N'},fixed:{E:'農'}},
    '斗燈':{hr:7,ds:8,cells:{B:'收單人',C:'項目',D:'姓名',E:'生日-農曆',F:'生日-年',G:'生日-月',H:'生日-日',I:'時辰',J:'居住地址',K:'項目',L:'份數',M:'令牌字',N:'祈願'},
      map:{收單人:'B',加購類型:'C',姓名:'D',生日別:'E',生日年:'F',生日月:'G',生日日:'H',時辰:'I',居住地址:'J',斗種:'K',份數:'L',令牌字或祈願:'M',祈願:'N'},fixed:{E:'農'}},
    '還陰債':{hr:9,ds:10,cells:{B:'收單人',C:'陽世報恩人(報名者)',D:'亡者生日-國曆',E:'亡者生日-國曆-年',F:'亡者生日-國曆-月',G:'亡者生日-國曆-日',H:'時辰',I:'陽世報恩人居住地址',J:'項目',K:'份數',L:'祈願',M:'牒文類別',N:'亡者卒于-國曆年',O:'亡者卒于-國曆月',P:'亡者卒于-國曆日',Q:'歲數(國曆計算)',R:'姓',S:'公/姑娘/媽',T:'名',U:'考/妣',V:'神位地址',W:'先祖名'},
      map:{收單人:'B',陽世報恩人:'C',亡者生日年:'E',亡者生日月:'F',亡者生日日:'G',時辰:'H',報恩人居住地址:'I',份數:'K',祈願:'L',牒文類別:'M',卒于年:'N',卒于月:'O',卒于日:'P',歲數:'Q',姓:'R',公姑娘媽:'S',名:'T',考妣:'U',神位地址:'V',先祖名:'W'},fixed:{D:'國',J:'拔薦牒文'}},
    '祭改':{hr:8,ds:9,cells:{B:'下線老師',C:'公司行號',D:'姓名',E:'生日-農曆',F:'生日-年',G:'生日-月',H:'生日-日',I:'時辰',J:'居住地址',K:'項目',L:'份數',M:'性別',N:'衣服'},
      map:{收單人:'B',公司行號:'C',姓名:'D',生日別:'E',生日年:'F',生日月:'G',生日日:'H',時辰:'I',居住地址:'J',份數:'L',性別:'M',衣服:'N'},fixed:{E:'農',K:'祭改'}},
    '普桌':{hr:3,ds:4,cells:{B:'公司行號',C:'姓名',D:'居住地址',E:'份數',F:'備註(若無則免填)',G:'捐掉或寄回',H:'收單人'},
      map:{公司行號:'B',姓名:'C',居住地址:'D',份數:'E',備註:'F',捐掉或寄回:'G',收單人:'H'},fixed:{}},
    '送窮':{hr:3,ds:4,cells:{B:'收單人',C:'姓名',D:'生日-農曆',E:'生日-年',F:'生日-月',G:'生日-日',H:'居住地址',I:'份數',J:'時辰'},
      map:{收單人:'B',姓名:'C',生日別:'D',生日年:'E',生日月:'F',生日日:'G',居住地址:'H',份數:'I',時辰:'J'},fixed:{D:'農'}}
  };
  function colN(L){var n=0;for(var i=0;i<L.length;i++)n=n*26+(L.charCodeAt(i)-64);return n;}
  function num(v){ var n=parseFloat((''+(v==null?'':v)).replace(/[,\s]/g,'')); return isNaN(n)?0:n; }
  function S(v){ return (v==null?'':''+v); }

  async function rpc(fn,args){
    var r=await origFetch(SB_URL+fn,{method:'POST',headers:{'apikey':SB_KEY,'Authorization':'Bearer '+SB_KEY,'Content-Type':'application/json'},body:JSON.stringify(args||{}),cache:'no-store'});
    var t=await r.text(); var j=null; try{ j=t?JSON.parse(t):null; }catch(e){}
    if(!r.ok) return {ok:false,error:(j&&(j.message||j.error))||('資料庫回應錯誤 '+r.status)};
    return j||{ok:false,error:'資料庫沒有回應'};
  }
  /* 跟原本試算表讀出來一樣：純數字的欄位變成數字 */
  function numify(o){ var r={}; Object.keys(o).forEach(function(k){ var v=o[k];
    if(k.indexOf('__')===0) return;
    if(k!=='編號'&&k!=='異動'&&k!=='疏文狀態'&&typeof v==='string'&&/^-?\d+(\.\d+)?$/.test(v)&&!(v.length>1&&v.charAt(0)==='0'&&v.charAt(1)!=='.')) v=Number(v);
    r[k]=v; }); return r; }
  function cleanRow(cat,b){ var T=TPL[cat], o={};
    Object.keys(T.map).forEach(function(f){ var v=b[f]; if(v==null)v=''; if(f==='生日別'&&!v)v='農'; o[f]=S(v); });
    if(cat==='還陰債'&&o['牒文類別']) o['牒文類別']=o['牒文類別'].replace('拔薦牒文','');
    if(b['筆記']!=null&&(''+b['筆記']).trim()!=='') o['筆記']=S(b['筆記']);   // 2026-12-05 自己看的筆記：存資料庫、寫到試算表 Y 欄，不進疏文
    return o; }
  function douType(t){ t=(''+t).trim(); if(t==='VIP贈送年斗')return'贈送年斗'; if(t==='令牌加購')return'令牌'; if(t==='五行年斗')return'五行年斗'; if(t==='五行季斗')return'五行季斗'; if(t==='季斗加購')return'季斗'; return'年斗'; }
  function isProduced(o){ return (''+(o['疏文狀態']||'')).indexOf('已出')>=0; }
  function aggTeacher(data,producedOnly){
    var a={}; ITEMS.forEach(function(i){a[i]=0;}); ['天赦金','還陰債','年斗','季斗','五行年斗','五行季斗','令牌','祭改','普桌','送窮','化煞水','贈送年斗'].forEach(function(k){a[k]=0;});
    var ok=function(r){ return !producedOnly || isProduced(r); };
    (data['法會']||[]).forEach(function(r){ if(!ok(r))return; var it=(''+r['項目']).trim(),q=num(r['份數']); if(it==='天赦金')a['天赦金']+=q; else if(ITEMS.indexOf(it)>=0)a[it]+=q; });
    (data['斗燈']||[]).forEach(function(r){ var isLing=(''+r['加購類型']).trim()==='令牌加購'; if(!isLing&&!ok(r))return; a[douType(r['加購類型'])]+=num(r['份數']); });
    ['還陰債','祭改','普桌','送窮'].forEach(function(c){ (data[c]||[]).forEach(function(r){ if(!ok(r))return; a[c]+=num(r['份數']); }); });
    if(a['送窮']){ a['還陰債']+=a['送窮']; a['化小人']+=a['送窮']; a['天赦金']+=a['送窮']; }   // 一份送窮＝還陰債＋化小人＋天赦金各一
    a['萬寶小計']=ITEMS.reduce(function(s,i){return s+num(a[i]);},0);
    return a;
  }
  function group(rows){ var data={}; CATS.forEach(function(c){data[c]=[];}); (rows||[]).forEach(function(r){ var c=r.__cat; if(data[c]) data[c].push(r); }); return data; }
  async function listAll(tok,teacher,month,onlyCat){
    var d=await rpc('fd_rows_get',{p_token:tok,p_teacher:teacher,p_month:month,p_cat:onlyCat||null});
    if(!d||!d.ok) return d;
    var g=group(d.rows), data={}; CATS.forEach(function(c){ data[c]=g[c].map(numify); });
    return {ok:true,teacher:d.teacher,month:month,data:data,totals:aggTeacher(data),partial:!!onlyCat,cat:onlyCat||''};
  }
  /* 客人通訊錄：從這位老師所有月份的單整理出來 */
  async function contacts(tok,teacher){
    var d=await rpc('fd_rows_get',{p_token:tok,p_teacher:teacher,p_month:null,p_cat:null}); if(!d||!d.ok) return Object.assign({contacts:[]},d);
    var v=await rpc('fd_vip_get',{p_token:tok,p_teacher:teacher}); var vip={}; ((v&&v.vip)||[]).forEach(function(x){ vip[x.name+'|'+x.by]=1; });
    var list=[];
    var norm=function(x){ x=S(x).trim(); if(!x)return''; if(x.indexOf('農')>=0)return'農'; if(x.indexOf('國')>=0||x.indexOf('陽')>=0)return'國'; return x; };
    (d.rows||[]).forEach(function(r){
      var nm=S(r['姓名']||r['陽世報恩人']).trim(); if(!nm) return;
      var by=S(r['生日年']).trim(), hit=null;
      for(var i=0;i<list.length;i++){ if(list[i]['姓名']!==nm) continue; var eby=S(list[i]['生日年']).trim(); if(!by||!eby||by===eby){ hit=list[i]; break; } }
      if(!hit){ hit={'姓名':nm,'生日別':'','生日年':'','生日月':'','生日日':'','時辰':'','居住地址':'','公司行號':'','收單人':'','常客':false,'次數':0,'最近月份':'','月份清單':'',__ms:[]}; list.push(hit); }
      var src={'生日別':norm(r['生日別']),'生日年':r['生日年'],'生日月':r['生日月'],'生日日':r['生日日'],'時辰':r['時辰'],'居住地址':r['居住地址']||r['報恩人居住地址'],'公司行號':r['公司行號'],'收單人':r['收單人']};
      Object.keys(src).forEach(function(k){ var x=S(src[k]).trim(); if(x) hit[k]=x; });
      var mo=r.__month; if(mo&&hit.__ms.indexOf(mo)<0) hit.__ms.push(mo);
    });
    list.forEach(function(o){ var ms=o.__ms.slice().sort(); o['月份清單']=ms.join(','); o['次數']=ms.length; o['最近月份']=ms.length?ms[ms.length-1]:''; o['常客']=!!(vip[o['姓名']+'|'+o['生日年']]||vip[o['姓名']+'|']); });
    list.sort(function(a,b){ return (b['次數']||0)-(a['次數']||0); });
    return {ok:true,teacher:d.teacher,contacts:list};
  }
  /* 疏文產生器用：組成跟老師試算表一樣的表格 */
  function buildGrid(cat,rows,month){
    var T=TPL[cat], W=colN('AD'), grid=[];
    for(var i=0;i<T.hr-1;i++) grid.push(new Array(W).fill(''));
    var h=new Array(W).fill(''); Object.keys(T.cells).forEach(function(c){ h[colN(c)-1]=T.cells[c]; });
    h[colN('AA')-1]='系統編號'; h[colN('AB')-1]='異動'; h[colN('AC')-1]='疏文'; h[colN('AD')-1]='檢核'; grid.push(h);
    rows.forEach(function(r,idx){
      var row=new Array(W).fill(''); row[0]=String(idx+1);
      Object.keys(T.fixed).forEach(function(c){ row[colN(c)-1]=T.fixed[c]; });
      Object.keys(T.map).forEach(function(f){ var v=S(r[f]); if(cat==='還陰債'&&f==='牒文類別'&&v) v=v+'拔薦牒文'; if(v!==''||!T.fixed[T.map[f]]) row[colN(T.map[f])-1]=v; });
      row[colN('AA')-1]=S(r['編號']); row[colN('AB')-1]=S(r['異動']); row[colN('AC')-1]=S(r['疏文狀態']);
      grid.push(row);
    });
    return grid;
  }
  async function raw(tok,month,teacher){
    var d=await rpc('fd_rows_month',{p_token:tok,p_month:month,p_teacher:teacher||null}); if(!d||!d.ok) return d;
    var by={}; (d.rows||[]).forEach(function(r){ var t=r.__teacher, c=r.__cat; (by[t]=by[t]||{}); (by[t][c]=by[t][c]||[]).push(r); });
    var books={}; Object.keys(by).forEach(function(t){ books[t]={}; CATS.forEach(function(c){ if(by[t][c]&&by[t][c].length) books[t][c+'('+month+')']=buildGrid(c,by[t][c],month); }); });
    return {ok:true,month:month,books:books};
  }
  async function summary(tok,month){
    var d=await rpc('fd_rows_month',{p_token:tok,p_month:month,p_teacher:null}); if(!d||!d.ok) return d;
    var by={}; (d.rows||[]).forEach(function(r){ (by[r.__teacher]=by[r.__teacher]||[]).push(r); });
    var t=await rpc('fd_teachers',{}); var out={};
    ((t&&t.teachers)||[]).forEach(function(x){ out[x.name]=aggTeacher(group(by[x.name]||[]),true); });
    return {ok:true,month:month,items:ITEMS,summary:out};
  }
  async function mingpai(tok,month){
    var d=await rpc('fd_rows_month',{p_token:tok,p_month:month,p_teacher:null}); if(!d||!d.ok) return d;
    var rows=(d.rows||[]).filter(function(r){return r.__cat==='還陰債';}).map(function(r){ return {老師:r.__teacher,項目:r['牒文類別']||'',名稱:r['陽世報恩人']||'',地址:r['報恩人居住地址']||'',份數:r['份數']||''}; });
    return {ok:true,month:month,count:rows.length,rows:rows};
  }
  async function sysCfg(){ var d=await rpc('fd_kv_get',{p_key:'sysConfig'}); return (d&&d.ok&&d.val)||{}; }
  async function sysSet(tok,c){ return rpc('fd_kv_set',{p_token:tok,p_key:'sysConfig',p_val:c}); }


  /* ---------- 業績總覽（perf*）：改讀資料庫 ---------- */
  var PERF_CORE=['陳捷容','羅文勳','蕭竣方','陳彩綺'];
  var PERF_PRICE={'天赦金':580,'還陰債':2160,'年斗':5200,'季斗':2160,'五行年斗':5860,'五行季斗':2820,'令牌':660,'祭改':2160,'普桌':1300,'化煞水':200,'壓床組':1250};
  function mShift(m,k){ var a=m.split('.'), d=new Date(+a[0],+a[1]-1+k,1); return d.getFullYear()+'.'+('0'+(d.getMonth()+1)).slice(-2); }
  function nowM(){ var d=new Date(Date.now()+8*3600e3); return d.getUTCFullYear()+'.'+('0'+(d.getUTCMonth()+1)).slice(-2); }
  function perfCalc(P){   // P = fd_perf_counts 結果 → {老師:{月份:{amount,items}}}
    var agg={};
    (P.counts||[]).forEach(function(c){
      var a=((agg[c.t]=agg[c.t]||{})[c.m]=(agg[c.t][c.m]||(function(){ var o={}; ITEMS.forEach(function(i){o[i]=0;}); ['天赦金','還陰債','年斗','季斗','五行年斗','五行季斗','令牌','祭改','普桌','送窮','化煞水','贈送年斗'].forEach(function(k){o[k]=0;}); return o; })()));
      var q=+c.q||0;
      if(c.c==='法會'){ if(c.k==='天赦金') a['天赦金']+=q; else if(ITEMS.indexOf(c.k)>=0) a[c.k]+=q; }
      else if(c.c==='斗燈') a[douType(c.k)]+=q;
      else if(c.c==='送窮'){ a['送窮']+=q; a['還陰債']+=q; a['化小人']+=q; a['天赦金']+=q; }   // 一份送窮＝三項各一
      else a[c.c]+=q;
    });
    return function(name,month){
      var t=(agg[name]||{})[month]; if(!t) return {amount:0,priced:true,items:[]};
      var wb=PERF_CORE.indexOf(name)>=0?1050:1260, items=[], amt=0;
      Object.keys(t).forEach(function(k){ var n=+t[k]||0; if(!n||k==='送窮') return; var price=ITEMS.indexOf(k)>=0?wb:(PERF_PRICE[k]!==undefined?PERF_PRICE[k]:0); items.push({k:k,n:n,a:n*price}); amt+=n*price; });
      items.sort(function(x,y){return y.a-x.a||y.n-x.n;});
      return {amount:amt,priced:true,items:items};
    };
  }
  function downOf(sp,name){ var out=[],grew=true; while(grew){ grew=false; Object.keys(sp).forEach(function(c){ var up=sp[c]; if((up===name||out.indexOf(up)>=0)&&out.indexOf(c)<0&&c!==name){ out.push(c); grew=true; } }); } return out; }
  var OUTSIDE=['公司內部','靈應壇'];
  async function perfHandle(a,p){
    var tok=p.token||'', month=(p.month||'').trim()||nowM();
    if(a==='perfLogin'){
      var nm=(p.name||'').trim(), L=await rpc('fd_login',{p_name:nm,p_pw:p.pw||''});
      if(L&&L.ok&&L.pass) return L;
      if(L&&L.ok===false&&/太多次/.test(L.error||'')) return L;
      return L&&L.ok===false?L:{ok:true,pass:false};
    }
    if(a==='perfMe'){
      var P=await rpc('fd_perf_counts',{p_token:tok,p_months:[month]}); if(!P||!P.ok) return P&&P.needLogin?{ok:false,relogin:true,error:'請重新登入'}:P;
      var f=perfCalc(P), tr=P.tree||{}, sp=tr.sponsor||{}, cum=tr.cum||{};
      var mine=f(P.me,month), down=downOf(sp,P.me).filter(function(n){return (P.teachers||[]).indexOf(n)>=0;}).map(function(n){ return {name:n,rank:'',cum:+cum[n]||0,amount:f(n,month).amount}; });
      return {ok:true,name:P.me,role:P.admin?'管理':'老師',rank:'',cum:+cum[P.me]||0,asof:tr.asof||'',mine:mine,down:down,team:mine.amount+down.reduce(function(x,d){return x+d.amount;},0),serverTime:new Date().toISOString(),alias:((await rpc('fd_perf_alias',{p_token:tok}))||{}).alias||'',dash:!!P.dash};
    }
    if(a==='perfAll'||a==='perfDash'){
      var ms=[month]; if(a==='perfDash'){ ms=[]; for(var i=5;i>=0;i--) ms.push(mShift(month,-i)); }
      var Q=await rpc('fd_perf_counts',{p_token:tok,p_months:ms}); if(!Q||!Q.ok) return Q&&Q.needLogin?{ok:false,relogin:true,error:'請重新登入'}:Q;
      if(a==='perfAll'&&!Q.admin) return {ok:false,error:'沒有權限'};
      if(a==='perfDash'&&!Q.dash) return {ok:false,error:'沒有權限'};
      var g=perfCalc(Q), t2=Q.tree||{}, names=(Q.teachers||[]).filter(function(n){return OUTSIDE.indexOf(n)<0;});
      if(a==='perfAll'){ var rows=names.map(function(n){ return {name:n,rank:'',cum:+(t2.cum||{})[n]||0,amount:g(n,month).amount}; });
        return {ok:true,month:month,rows:rows,total:rows.reduce(function(x,r){return x+r.amount;},0),serverTime:new Date().toISOString()}; }
      var pm=mShift(month,-1);
      var rows2=names.map(function(n){ var cur=g(n,month); return {name:n,cum:+(t2.cum||{})[n]||0,sp:(t2.sponsor||{})[n]||'',goal:+(t2.goal||{})[n]||0,amount:cur.amount,prev:g(n,pm).amount,items:cur.items}; });
      var trend=ms.map(function(mm){ return {m:mm,total:names.reduce(function(x,n){return x+g(n,mm).amount;},0)}; });
      return {ok:true,month:month,rows:rows2,trend:trend,asof:t2.asof||'',serverTime:new Date().toISOString()};
    }
    if(a==='perfCustomers'){
      var cg=await contacts(tok,''); if(!cg||!cg.ok) return cg&&cg.needLogin?{ok:false,relogin:true,error:'請重新登入'}:cg;
      var R=await rpc('fd_rows_get',{p_token:tok,p_teacher:'',p_month:null,p_cat:'斗燈'}); var dou={}, lo=mShift(month,-13);
      ((R&&R.rows)||[]).forEach(function(r){ var m=r.__month; if(m<lo||m>month) return; var nm2=S(r['姓名']).trim(); if(!nm2) return; var tp=douType(r['加購類型']); if(tp==='令牌') return; var base=(tp==='季斗'||tp==='五行季斗')?'季斗':'年斗'; dou[nm2]=dou[nm2]||{}; if(!dou[nm2][base]||dou[nm2][base]<m) dou[nm2][base]=m; });
      var out=(cg.contacts||[]).map(function(o){ var nm3=S(o['姓名']).trim(), msx=S(o['月份清單']).split(/[,，、\s]+/).filter(String); var d=dou[nm3]||{}, dl=[]; if(d['年斗'])dl.push({type:'年斗',month:d['年斗']}); if(d['季斗'])dl.push({type:'季斗',month:d['季斗']});
        return {name:nm3,by:o['生日年']||'',bm:o['生日月']||'',bd:o['生日日']||'',cal:o['生日別']||'',vip:!!o['常客'],times:+o['次數']||msx.length,last:S(o['最近月份']),months:msx,dou:dl}; }).filter(function(x){return x.name;});
      return {ok:true,customers:out};
    }
    if(a==='perfSetPw'){
      var W=await rpc('fd_perf_counts',{p_token:tok,p_months:[]}); if(!W||!W.ok) return {ok:false,relogin:true,error:'請重新登入'};
      var oldp=S(p.old).trim(), np=S(p.pw).trim();
      var C=await rpc('fd_login',{p_name:W.me,p_pw:oldp}); if(!C||C.ok===false) return {ok:false,error:(C&&C.error)||'目前的密碼不對'}; if(!C.pass) return {ok:false,error:'目前的密碼不對'};
      if(np.length<4) return {ok:false,error:'新密碼至少要 4 碼'}; if(/\s/.test(np)) return {ok:false,error:'新密碼不能有空白'}; if(np===oldp) return {ok:false,error:'新密碼跟目前的一樣'};
      var U=await rpc('fd_teacher_admin',{p_token:tok,p_op:'setPw',p_body:{name:W.me,pw:np}}); return U&&U.ok?{ok:true}:{ok:false,error:(U&&U.error)||'修改失敗，請稍後再試'};
    }
    if(a==='perfSetAlias'){ var AL=await rpc('fd_perf_alias',{p_token:tok,p_alias:S(p.alias)}); return AL&&AL.needLogin?{ok:false,relogin:true,error:'請重新登入'}:AL; }
    return null;
  }
  async function handleGet(p){
    var a=p.action||'ping', tok=p.token||'';
    if(a.indexOf('perf')===0) return perfHandle(a,p);
    if(a==='ping') return {ok:true,msg:'香量填單 新資料庫 運作中',cats:CATS};
    if(a==='login') return rpc('fd_login',{p_name:p.name||'',p_pw:p.pw||''});
    if(a==='checkPw'){ var L=await rpc('fd_login',{p_name:p.name||'',p_pw:p.pw||''}); return L&&L.ok?{ok:true,pass:!!L.pass}:L; }
    if(a==='teachers') return rpc('fd_teachers',{});
    if(a==='openItems'){ var o=await rpc('fd_kv_get',{p_key:'openItems'}); return o&&o.ok?{ok:true,config:o.val||null}:o; }
    if(a==='sysConfig'){ var c=await sysCfg(); return {ok:true,admins:c.admins||[],itemLabels:c.itemLabels||{}}; }
    if(a==='bonusCfg'){ var b=await rpc('fd_kv_get',{p_key:'bonusCfg',p_token:tok}); return b&&b.ok?(b.val?{ok:true,cfg:b.val}:{ok:false,error:'還沒有獎金設定'}):b; }
    if(a==='rankData') return rpc('fd_rank',{p_token:tok});
    if(a==='list') return listAll(tok,p.teacher,p.month,p.cat||'');
    if(a==='contacts') return contacts(tok,p.teacher);
    if(a==='summary') return summary(tok,p.month);
    if(a==='changes') return rpc('fd_changes',{p_token:tok,p_n:parseInt(p.n)||50});
    if(a==='mingpai') return mingpai(tok,p.month);
    if(a==='raw') return raw(tok,p.month,p.teacher);
    if(a==='shuSigs') return rpc('fd_shu_sigs',{p_token:tok,p_month:p.month||''});
    if(a==='shuSigClear') return rpc('fd_shu_sig_clear',{p_token:tok,p_month:p.month||''});
    return null;   // 其他（業績總覽 perf*）照舊走原本後台
  }
  async function handlePost(b){
    var a=b.action, tok=b.token||'';
    if(a==='add'||a==='addBatch'){
      var cat=b.category; if(!TPL[cat]) return {ok:false,error:'未知類別'};
      var rows=(a==='add')?[cleanRow(cat,b)]:(b.rows||[]).map(function(o){return cleanRow(cat,o);});
      var r=await rpc('fd_rows_add',{p_token:tok,p_teacher:b.teacher||'',p_month:b.month,p_cat:cat,p_rows:rows,p_cid:b._cid||null});
      if(!r||!r.ok) return r;
      if(r.dedup){ var L=await listAll(tok,b.teacher,b.month,''); if(L) L.dedup=true; return L; }
      return Object.assign({ok:true,id:r.id},await listAll(tok,b.teacher,b.month,cat));
    }
    if(a==='update'){
      var c2=b.category; if(!TPL[c2]) return {ok:false,error:'未知類別'};
      var u=await rpc('fd_rows_update',{p_token:tok,p_teacher:b.teacher||'',p_month:b.month,p_cat:c2,p_sys_id:S(b['編號']||b.id),p_data:cleanRow(c2,b)});
      if(!u||!u.ok) return u; return listAll(tok,b.teacher,b.month,c2);
    }
    if(a==='updateMany'){
      var c4=b.category; if(!TPL[c4]) return {ok:false,error:'未知類別'};
      var items=(b.items||[]).map(function(it){ return {id:S(it['編號']||it.id),data:cleanRow(c4,it)}; });
      var um=await rpc('fd_rows_update_many',{p_token:tok,p_teacher:b.teacher||'',p_month:b.month,p_cat:c4,p_items:items});
      if(!um||!um.ok) return um; return Object.assign({updated:um.updated,missing:um.missing},await listAll(tok,b.teacher,b.month,c4));
    }
    if(a==='delete'){
      var c3=b.category; var dl=await rpc('fd_rows_delete',{p_token:tok,p_teacher:b.teacher||'',p_month:b.month,p_cat:c3,p_sys_id:S(b['編號']||b.id)});
      if(!dl||!dl.ok) return dl; return listAll(tok,b.teacher,b.month,c3);
    }
    if(a==='addShoudan') return rpc('fd_teacher_admin',{p_token:tok,p_op:'addShoudan',p_body:{teacher:b.teacher||'',name:b.name||''}});
    if(a==='shuSigAdd') return rpc('fd_shu_sig_add',{p_token:tok,p_month:b.month||'',p_sigs:b.sigs||[],p_by:b.by||''});
    if(a==='markShu') return rpc('fd_mark_shu',{p_token:tok,p_month:b.month||'',p_marks:b.marks||[],p_by:b.by||''});
    if(a==='setOpenItems'){ if(b.config==null) return {ok:false,error:'no config'}; return rpc('fd_kv_set',{p_token:tok,p_key:'openItems',p_val:b.config}); }
    if(a==='teacherAdd') return rpc('fd_teacher_admin',{p_token:tok,p_op:'add',p_body:{name:b.name||'',no:b.no||''}});
    if(a==='teacherUpdate') return rpc('fd_teacher_admin',{p_token:tok,p_op:'update',p_body:{oldName:b.oldName||'',name:b.name||'',no:b.no||''}});
    if(a==='teacherDelete') return rpc('fd_teacher_admin',{p_token:tok,p_op:'delete',p_body:{name:b.name||''}});
    if(a==='teacherSetPw') return rpc('fd_teacher_admin',{p_token:tok,p_op:'setPw',p_body:{name:b.name||'',pw:b.pw||''}});
    if(a==='shoudanSet') return rpc('fd_teacher_admin',{p_token:tok,p_op:'shoudanSet',p_body:{teacher:b.teacher||'',list:b.list||[]}});
    if(a==='adminAdd'||a==='adminDelete'||a==='itemLabelSet'){
      var g=await rpc('fd_rank',{p_token:tok}); if(g&&g.needLogin) return g;
      var c=await sysCfg(); c.admins=c.admins||[]; var n=S(b.name).trim();
      if(a==='adminAdd'&&n&&c.admins.indexOf(n)<0) c.admins.push(n);
      if(a==='adminDelete') c.admins=c.admins.filter(function(x){return x!==n;});
      if(a==='itemLabelSet') c.itemLabels=b.itemLabels||{};
      var s=await sysSet(tok,c); if(!s||!s.ok) return s; return {ok:true,admins:c.admins};
    }
    if(a==='contactVip'){ var vv=await rpc('fd_vip_set',{p_token:tok,p_teacher:b.teacher||'',p_name:b.name||'',p_by:S(b.birthY),p_vip:!!b.vip}); if(!vv||!vv.ok) return vv; var cc=await contacts(tok,b.teacher); return Object.assign({changed:1},cc); }
    if(a==='contactRebuild'){ var cr=await contacts(tok,b.teacher); return Object.assign({count:(cr.contacts||[]).length},cr); }
    if(a==='bonusCfgSet'){ if(!b.cfg||typeof b.cfg!=='object') return {ok:false,error:'缺設定'}; return rpc('fd_kv_set',{p_token:tok,p_key:'bonusCfg',p_val:b.cfg}); }
    return {ok:false,error:'未知動作'};
  }
  function respond(o){ return new Response(JSON.stringify(o),{status:200,headers:{'Content-Type':'application/json'}}); }

  window.fetch=function(url,opt){
    var u=(typeof url==='string')?url:(url&&url.url)||'';
    if(u.indexOf(OLD)<0) return origFetch(url,opt);
    var isPost=!!(opt&&String(opt.method||'').toUpperCase()==='POST');
    var work;
    if(isPost){ var b={}; try{ b=JSON.parse(opt.body||'{}'); }catch(e){} work=handlePost(b); }
    else { var p={}; try{ new URLSearchParams(u.split('?')[1]||'').forEach(function(v,k){p[k]=v;}); }catch(e){} work=handleGet(p).then(function(r){ return r===null?'__old__':r; }); }
    return work.then(function(r){ if(r==='__old__') return origFetch(url,opt); return respond(r||{ok:false,error:'沒有回應'}); },
                     function(e){ return respond({ok:false,error:'連線資料庫失敗：'+(e&&e.message||e)}); });
  };
  window.__FD_SHIM=1;
  window.FD_RPC=rpc;
})();
