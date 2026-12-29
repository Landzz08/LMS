// Session per tab. Only the temporary session identifier is retained on reload.
let session="", loaded=false, activeId=""
const key="orbit.lms.tab"
function current(){
 if(!loaded){
  loaded=true
  try{session=sessionStorage.getItem(key)||""}catch{}
 }
 return session
}
function remember(value){
 session=value
 activeId=""
 try{
  if(value)sessionStorage.setItem(key,value)
  else sessionStorage.removeItem(key)
 }catch{} // The in-memory session still works if tab storage is unavailable.
}
export async function api(act,body={},keepalive=false){
 const previous=current()
 const file=body instanceof FormData
 if(file)body.set("session",previous)
 const r=await fetch("/api",{
  method:"POST",keepalive,cache:"no-store",redirect:"error",
  headers:{"x-orbit":"1","x-siswa":activeId,...file?{}:{"Content-Type":"application/json"}},
  body:file?body:JSON.stringify({...body,act,session:previous})
 })
 if(r.status===401){
  if(previous===current()){remember("");location.reload()}
  throw Error("Sesi habis. Silakan masuk kembali.")
 }
 if(r.ok&&act==="file")return await r.blob()
 const ret=await r.json()
 if(!r.ok||ret.error)throw Error(ret.error||"Coba lagi.")
 if(act==="login"||act==="setup"){
  if(!ret.session)throw Error("Muat ulang dengan Ctrl + Shift + R, lalu masuk kembali.")
  remember(ret.session)
  return {ok:true}
 }
 if(act==="logout"&&previous===current())remember("")
 if(act==="state"&&previous===current()){
  if(ret.me)activeId=ret.me.id
  else remember("")
 }
 return ret
}
