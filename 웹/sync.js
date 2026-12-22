/* 계정 저장: data/users/<id>/ 아래에 빌드는 하나당 문서 하나, 체크·담기는 문서 하나씩 */
window.poeSync=(()=>{
  const ls=(k,d)=>{try{return JSON.parse(localStorage['poe2_'+k])??d}catch(e){return d}},put=(k,v)=>{try{localStorage['poe2_'+k]=JSON.stringify(v)}catch(e){}};
  let col=null,ready=false,known=new Map(),dirty=new Set(ls('dirty',[])),busy=false,tm;
  const store=window.poeStore;           // app.js가 넣어 주는 {get,set}
  const local=()=>{const m=new Map();for(const b of window.poeStore.get('builds',[]))m.set('b-'+b.id,JSON.stringify(b));for(const k of['ck','fav'])m.set(k,JSON.stringify(window.poeStore.get(k,[])));return m};
  const note=t=>{const e=document.getElementById('sy');if(e)e.textContent=t};
  const mark=()=>{put('dirty',[...dirty]);put('known',[...known.keys()])};
  function changed(k){if(!['builds','ck','fav'].includes(k))return;const m=local();
    if(k=='builds'){for(const [i,j] of m)if(i.startsWith('b-')&&known.get(i)!==j)dirty.add(i);for(const i of known.keys())if(i.startsWith('b-')&&!m.has(i))dirty.add(i)}else dirty.add(k);
    mark();clearTimeout(tm);tm=setTimeout(flush,700)}
  async function flush(){if(!ready||busy||!dirty.size)return;busy=true;note('저장 중');
    for(const i of [...dirty]){const j=local().get(i);dirty.delete(i);try{if(j===undefined){await col.doc(i).delete();known.delete(i)}else if(known.get(i)!==j){await col.doc(i).set({j});known.set(i,j)}}catch(e){dirty.add(i);busy=false;mark();note('저장하지 못했습니다. 이 기기에는 남아 있습니다.');clearTimeout(tm);tm=setTimeout(flush,15000);return}}
    busy=false;mark();note('저장됨');if(dirty.size)flush()}
  function take(snap){const r=new Map();for(const d of snap.docs){const j=d.data()?.j;if(typeof j=='string'&&/^(b-|ck$|fav$)/.test(d.id))try{JSON.parse(j);r.set(d.id,j)}catch(e){}}
    const was=new Set([...known.keys(),...ls('known',[])]),L=local();let ch=false;
    for(const [i,j] of r){if(!dirty.has(i)&&L.get(i)!==j){L.set(i,j);ch=true}known.set(i,j)}
    for(const i of [...L.keys()])if(!r.has(i)&&!dirty.has(i)){if(i.startsWith('b-')&&was.has(i)){L.delete(i);ch=true}else if(i.startsWith('b-')||L.get(i)!='[]')dirty.add(i)}
    for(const i of [...known.keys()])if(!r.has(i)&&!dirty.has(i))known.delete(i);
    if(ch){const b=[...L].filter(([i])=>i.startsWith('b-')).map(([,j])=>JSON.parse(j)).sort((a,c)=>a.id<c.id?1:-1);window.poeStore.set('builds',b,true);for(const k of['ck','fav'])if(L.has(k))window.poeStore.set(k,JSON.parse(L.get(k)),true);window.poeRefresh?.()}
    ready=true;mark();note('저장됨');flush()}
  async function start(){note('저장 연결 중');let db=null,id=null;try{db=await window.claude?.use?.('db');const u=db&&await window.claude.use('user');id=u&&await u.id()}catch(e){}
    if(!db||!id){note('이 기기에만 저장됩니다.');return}
    col=db.collection('data/users/'+id);col.onSnapshot(s=>{if(s.metadata?.fromCache)return;take(s)},()=>{ready=false;note('계정 저장에 연결하지 못했습니다. 이 기기에는 저장됩니다.')})}
  addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
  return {changed,start}})();
