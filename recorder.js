(()=>{
if(window.__newOfferListCollector)return;
const ids=new Set(),items=new Map();
function image(o,d=0){if(!o||d>5)return "";if(typeof o==="string"){if(/(?:O1CN|img\/ibank|alicdn\.com)/.test(o))return o;return ""}if(typeof o!=="object")return "";for(const v of Object.values(o)){const r=image(v,d+1);if(r)return r}return ""}
function inventory(o){for(const source of [o,o.stockInfo,o.inventoryInfo]){if(!source||typeof source!=="object")continue;for(const k of ["stockQuantity","availableQuantity","inventoryQuantity","stock"])if(Object.hasOwn(source,k)&&typeof source[k]!=="boolean"&&/^\d+(?:\.\d+)?$/.test(String(source[k])))return Number(source[k])>0?"in":"out";}return "unknown";}
function ordering(o){const raw=o.quantityBegin??o.minOrderQuantity;const min=/^\d+(?:\.\d+)?$/.test(String(raw))?Number(raw):null;const drop=[o.supportOnePieceDelivery,o.isSupportOnePieceDelivery,o.supportDropshipping].some(v=>v===true||v==='true');return {min,drop,orderable:drop||min===1?'yes':min!==null&&min>1?'no':'unknown'};}
function remember(o){const id=String(o.id||o.offerId||"");if(!/^\d{8,16}$/.test(id))return;const img=image(o.offerImages)||image(o.image)||image(o.picUrl)||image(o.imageUrl)||image(o.imgUrl)||image(o.picture)||image(o.imageURI);const prev=items.get(id);items.set(id,{id,image:img||prev?.image||"",stock:inventory(o)!=="unknown"?inventory(o):(prev?.stock||"unknown"),...ordering(o)});}
Object.defineProperty(window,"__newOfferImageItems",{value:items});
function add(x){if(/^\d{8,16}$/.test(String(x)))ids.add(String(x))}
function rows(o,d=0,seen=new WeakSet()){if(!o||typeof o!=='object'||d>12||seen.has(o))return;seen.add(o);if((o.subject||o.offerDetailUrl||o.offerImages)&&(o.id||o.offerId)){add(o.id||o.offerId);remember(o);}for(const [k,v]of Object.entries(o)){if(k==='offerDetailUrl'&&typeof v==='string'){let m=v.match(/\/offer\/(\d+)\.html/);if(m)add(m[1])}else if(v&&typeof v==='object')rows(v,d+1,seen)}}
function collect(){
const seen=new WeakSet();let budget=100000;
function find(o,d=0){if(!o||typeof o!=='object'||d>8||budget--<=0||seen.has(o)||o instanceof Node||o===window)return;seen.add(o);try{
// Only the calendar-based new-product component owns this state shape.
if(Array.isArray(o.offerList)&&Array.isArray(o.calendarItem)&&('currentTab' in o))rows(o.offerList);
for(const k of Object.keys(o)){if(['return','child','sibling','alternate','_owner','stateNode'].includes(k))continue;const v=o[k];if(v&&typeof v==='object')find(v,d+1)}
}catch{}}
for(const el of document.querySelectorAll('*'))for(const k of Object.keys(el)){if(k.startsWith('__reactProps$'))find(el[k]);else if(k.startsWith('__reactFiber$')||k.startsWith('__reactInternalInstance')||k.startsWith('__rax')){let f=el[k];for(let n=0;f&&n<30;n++,f=f.return){find(f);find(f._instance?.state);find(f._currentElement?.props);find(f.memoizedState);find(f.memoizedProps);if(f.stateNode&&!(f.stateNode instanceof Node))find(f.stateNode.state)}}}
// Read each product link's own image as a fallback.
for(const a of document.querySelectorAll('a[href]')){const m=a.href.match(/(?:detail|m)\.1688\.com\/offer\/(\d+)\.html/);if(!m)continue;const img=a.querySelector('img');if(!img)continue;const src=img.currentSrc||img.getAttribute('data-src')||img.src;if(!src||src.startsWith('data:'))continue;ids.add(m[1]);items.set(m[1],{...items.get(m[1]),id:m[1],image:src});}
return [...ids];}
Object.defineProperty(window,'__newOfferListCollector',{value:collect});
let pending=false;function schedule(){if(pending)return;pending=true;setTimeout(()=>{pending=false;collect()},300)}
new MutationObserver(schedule).observe(document,{childList:true,subtree:true});window.addEventListener('scroll',schedule,{passive:true,capture:true});schedule();
})();
