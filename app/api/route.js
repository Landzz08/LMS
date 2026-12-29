import {bookHTML} from "./book.js"
import {bookLinks} from "../book-links.js"
import {after} from "next/server"
import {init,db,batch,bucket} from "./storage.js"
export const runtime="nodejs"
export const maxDuration=60
const waitUntil=job=>after(async()=>{await job})
import {report,columns,row,tests,defaults,media} from "../data.js"

const enc=new TextEncoder()
const key={kuis:[1,0,2,0,1],pg:[0,1,2,1,3,0,2,1,3,0]}
const uid=()=>crypto.randomUUID()

const all=async(s,...a)=>(await db(s,...a).all()).results
const first=(s,...a)=>db(s,...a).first()
const setting=async k=>JSON.parse((await first('SELECT val FROM settings WHERE key=?',k))?.val||'null')
const save=(k,v)=>db('INSERT INTO settings VALUES(?,?) ON CONFLICT(key) DO UPDATE SET val=EXCLUDED.val',k,JSON.stringify(v)).run()
const parse=r=>({...r,val:JSON.parse(r.val)})
const select='SELECT id,name,kelas,absen FROM users'
function check(ok,msg="Data tidak sesuai."){if(!ok)throw new Error(msg,{cause:"validasi"})}
function str(x,max=3000,min=1){check(typeof x==="string"&&x.trim().length>=min&&x.trim().length<=max,"Periksa panjang isian.");return x.trim()}
function number(x,max=100){check(Number.isInteger(x)&&x>=0&&x<=max);return x}
async function password(p,salt=uid()){
 const base=await crypto.subtle.importKey("raw",enc.encode(p),"PBKDF2",false,["deriveBits"])
 const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:enc.encode(salt),iterations:100000,hash:"SHA-256"},base,256)
 return salt+":"+btoa(String.fromCharCode(...new Uint8Array(bits)))
}
function info(b,guru){
 const name=str(b.name,70),kelas=guru?'':str(b.kelas,15).toUpperCase(),absen=guru?'':String(number(+b.absen,999))
 if(!guru)check(+absen>0)
 return {name,kelas,absen,login:guru?'guru':kelas+'#'+absen}
}
async function accounts(b,guru){
 const {name,kelas,absen,login}=info(b,guru)
 const hash=await password(str(b.password,128,8))
 const id=guru?"guru":uid()
 const result=await db("INSERT INTO users(id,name,kelas,absen,login,password) VALUES(?,?,?,?,?,?) ON CONFLICT DO NOTHING",id,name,kelas,absen,login,hash).run()
 check(result.meta.changes,"Akun guru atau nomor absen kelas ini sudah terdaftar.")
 return id
}
async function sync(){
 const cfg=await setting("sheets")
 if(!cfg)return
 try{
 const pending=await all("SELECT * FROM events WHERE sent=0 ORDER BY seq LIMIT 200")
 const people=await all(select+" WHERE id!='guru'")
 const entries=(await all("SELECT * FROM events ORDER BY seq")).map(parse)
 const version=entries.at(-1)?.seq||0
 const res=await fetch(cfg.url,{method:"POST",body:JSON.stringify({secret:cfg.secret,version,columns,rows:people.map(p=>row(report(p,entries))),events:pending.map(r=>[r.id,r.uid,new Date(r.at).toISOString(),r.kind,r.val])}),headers:{"Content-Type":"application/json"},signal:AbortSignal.timeout(18000)})
 check(res.ok&&(await res.json()).ok===true)
 if(pending.length)await db("UPDATE events SET sent=1 WHERE seq<=?",pending.at(-1).seq).run()
 await save("sync",{at:Date.now(),ok:true})
 }catch{await save("sync",{at:Date.now(),ok:false})}
}
const json=data=>Response.json(data,{headers:{"Cache-Control":"private, no-store"}})
export async function POST(req){
 try{
 await init()
 const url=new URL(req.url)
 check(req.headers.get("x-orbit")==="1"&&(!req.headers.get("origin")||req.headers.get("origin")===url.origin),"Muat ulang halaman untuk melanjutkan.")
 const owner='orbit'
 const upload=req.headers.get("content-type")?.startsWith("multipart/")
 const form=upload?await req.formData():null
 const b=form?{act:'proyek'}:await req.json(),{act,key:k}=b
 // The hosting proxy may omit application cookies. The session stays bound
 // to the authenticated platform identity and is checked on every request.
 const session=form?form.get("session"):b.session
 const token=typeof session==="string"&&session.length===72?session:"-"
 const time=Date.now()
 const event=(id,kind,val={},unique=false)=>db("INSERT INTO events(id,uid,kind,val,at) VALUES(?,?,?,?,?) ON CONFLICT DO NOTHING",unique?id+":"+kind:uid(),id,kind,JSON.stringify(val),time)
 if(act==="setup"||act==="login"){
 const guru=b.role==="guru"
 const {name,login}=info(b,guru)
 const lid=(req.headers.get("x-nf-client-connection-ip")||req.headers.get("x-real-ip")||owner)+login+Math.floor(time/300000)
 const tries=await first("INSERT INTO limits VALUES(?,1) ON CONFLICT(id) DO UPDATE SET total=limits.total+1 RETURNING total",lid)
 check(tries.total<=20,"Terlalu banyak percobaan. Coba lagi dalam 5 menit.")
 if(act==="setup"){
 check(guru&&!await first("SELECT id FROM users WHERE id='guru'"),"Guru sudah terdaftar. Silakan masuk.")
 check(process.env.ORBIT_SETUP_KEY?.length>=20&&b.setupKey===process.env.ORBIT_SETUP_KEY,"Kunci pendaftaran guru tidak cocok. Periksa ORBIT_SETUP_KEY di Vercel.")
 await accounts(b,true)
 }
 const u=await first("SELECT * FROM users WHERE login=?",login)
 const hash=await password(str(b.password,128),u?.password.split(":")[0])
 check(u&&u.name.toLowerCase()===name.toLowerCase()&&u.password===hash,"Identitas atau kata sandi belum cocok. Periksa kembali atau hubungi guru.")
 const t=uid()+uid()
 await batch([db("DELETE FROM sessions WHERE token=? OR expires<=?",token,time),db("INSERT INTO sessions VALUES(?,?,?,?)",t,u.id,owner,time+28800000),event(u.id,"masuk"),db("DELETE FROM limits WHERE id=?",lid)])
 waitUntil(sync())
 return json({ok:true,session:t})
 }
 const me=await first("SELECT users.id,name,kelas,absen FROM users JOIN sessions ON users.id=sessions.uid WHERE token=? AND owner=? AND expires>?",token,owner,time)
 if(!me&&act==='state')return json({setup:!await first("SELECT id FROM users WHERE id='guru'")})
 if(!me||req.headers.get("x-siswa")&&me.id!==req.headers.get("x-siswa"))return Response.json({error:"Silakan masuk kembali."},{status:401})
 const id=me.id,g=id==="guru",target=g?b.id:id
 if(act==="readBook")return json({html:bookHTML})
 const config={...defaults,...await setting("config")}
 const book=bookLinks(config.book)
 config.book=book?.embed||defaults.book
 if(act==='state'){
 const people=g?await all(select+" WHERE id!='guru' ORDER BY kelas, CAST(absen AS INTEGER)"):[me]
 const data=g?await all("SELECT * FROM events ORDER BY seq"):await all("SELECT * FROM events WHERE uid=? OR kind='diskusi' ORDER BY seq",id)
 const history=data.map(parse)
 const events=history.filter(r=>r.kind!=="waktu")
 const students=people.map(p=>report(p,history))
 const sheets=g?{connected:!!await setting('sheets'),status:await setting("sync"),pending:(await first("SELECT count(*) AS n FROM events WHERE sent=0")).n}:undefined
 return json({me,config,students,events,sheets})
 }
 if(act==='logout'){
 await batch([db("DELETE FROM sessions WHERE token=?",token),event(id,"keluar")])
 waitUntil(sync());return json({ok:true})
 }
 if(act==="diskusi"){
 if(b.reply)check(await first("SELECT id FROM events WHERE kind='diskusi' AND id=?",b.reply))
 await event(id,"diskusi",{name:me.name,topic:config.topic,text:str(b.text,1800),reply:b.reply||""}).run()
 }else if(act==="file"){
 const r=await first("SELECT val FROM events WHERE uid=? AND kind='proyek'",target)
 check(r,"Proyek belum tersedia.")
 const {path,name}=JSON.parse(r.val),file=await bucket.get(path)
 check(file,"Berkas tidak ditemukan.")
 return new Response(file.body,{headers:{"Content-Type":"application/octet-stream","Content-Disposition":"attachment; filename*=UTF-8''"+encodeURIComponent(name),"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}})
 }else if(g){
 if(act==="add"){
 const student=await accounts(b,false)
 await event(student,"daftar").run()
 }else if(act==="config"){
 const c={}
 for(const field of Object.keys(defaults))c[field]=str(b[field],3000,["when","zoom"].includes(field)?0:1)
 check(!c.zoom||/^https:\/\/(?:[a-z0-9-]+\.)*zoom\.(?:us|com)\//i.test(c.zoom),"Gunakan tautan resmi Zoom.")
 const link=bookLinks(c.book);check(link,"Salin tautan lengkap dari bilah alamat Canva, misalnya https://www.canva.com/design/…/view.");c.book=link.embed
 check(!c.when||Number.isFinite(Date.parse(c.when)))
 await save("config",c)
 }else if(act==="sheets"){
 check(/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(b.url),"Periksa URL aplikasi web Google.")
 await save("sheets",{url:b.url,secret:str(b.secret,150,24)})
 await db("UPDATE events SET sent=0").run()
 await sync();return json({ok:true})
 }else if(act==="sync"){await sync();return json({ok:true})}
 else{
 check(await first("SELECT id FROM users WHERE id=? AND id!='guru'",target))
 if(act==="nilai"){
 check(["proyek","diskusi","uraian"].includes(k)&&await first("SELECT id FROM events WHERE uid=? AND kind=?",target,k),"Belum ada hasil yang bisa dinilai.")
 await event(target,act,{key:k,score:number(b.score),note:str(b.note,1800,0)}).run()
 }else if(act==="hadir"){check(['Hadir','Tidak hadir'].includes(b.status));await event(target,act,{status:b.status}).run()}
 else if(act==="verifikasi")await event(target,act,{percent:number(b.percent),seconds:b.seconds===null?null:number(b.seconds,86400)}).run()
 else throw Error()
 }
 }else if(act==="akses"||act==="waktu"){
 check(Object.hasOwn(media,k)||Object.hasOwn(tests,k))
 if(act==="waktu"){
 check(b.sec>0&&b.sec<=22&&typeof b.sec==="number")
 await event(id,act,{key:k,sec:b.sec}).run()
 }else await event(id,act,{key:k}).run()
 }else if(act==="kirim"){
 check(Object.hasOwn(tests,k)&&Array.isArray(b.answers)&&b.answers.length===tests[k].length)
 const answers=tests[k].map((q,i)=>k==="uraian"?str(b.answers[i]):number(b.answers[i],q.length-2))
 const score=k==="uraian"?null:Math.round(100*answers.filter((a,i)=>key[k][i]===a).length/answers.length)
 const r=await event(id,k,{answers,score},true).run()
 check(r.meta.changes,"Jawaban sudah pernah dikirim.")
 }else if(Object.hasOwn(media,act)){
 check(await first("SELECT id FROM events WHERE uid=? AND kind='akses' AND (val::jsonb->>'key')=?",id,act))
 await event(id,act,{note:act.startsWith('game')?str(b.note,800):"Konfirmasi siswa"},true).run()
 }else if(act==="zoom"){
 check(config.zoom);await event(id,act,{when:config.when}).run()
 }else if(form){
 const f=form.get('file')
 check(f?.size&&f.size<=4000000&&/\.(pdf|jpg|jpeg|png|webp|mp4)$/i.test(f.name),"Pilih PDF, gambar, atau MP4 hingga 4 MB.")
 const path=id+"/"+uid()
 const name=str(f.name,180)
 await bucket.put(path,await f.arrayBuffer())
 const r=await event(id,"proyek",{path,name},true).run()
 if(!r.meta.changes){await bucket.delete(path);check(false,"Proyek sudah terkirim.")}
 }else check(false,"Akses ditolak.")
 if(act!=="waktu"||b.final||Math.floor(time/15000)%4===0)waitUntil(sync())
 return json({ok:true})
 }catch(e){
 if(e.cause!=="validasi")console.error(e.message)
 return Response.json({error:e.cause==="validasi"?e.message:"Permintaan gagal. Muat ulang dan coba lagi."},{status:400})
 }
}
