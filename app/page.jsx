"use client"
import {useState as state,useEffect as effect,useRef} from "react"
import {GraduationCap,Presentation,Eye,EyeOff,BookOpen,Sparkles,CirclePlay,Rocket,ClipboardCheck,ChartColumn,BookImage,Gamepad2,ListChecks,UserRound,Hash,Video,NotebookPen,MessagesSquare,House,LogOut,Settings,FileSpreadsheet,UsersRound,Check,Download,LockKeyhole,Globe,Info,School,Star,RefreshCw,ExternalLink,FolderUp,Clock3,Sun,Send,Menu,X} from "lucide-react"
import {media,tests,names,columns,row,date,nilai} from "./data"
import BookReader from "./BookReader"
import goals from "./goals"
const icons={buku:BookOpen,poster:BookImage,video:CirclePlay,game1:Gamepad2,game2:Rocket,kuis:ListChecks,pg:ClipboardCheck,uraian:NotebookPen,diskusi:MessagesSquare,proyek:FolderUp,zoom:Video,lab:Globe}
const sections={beranda:["Beranda",House],materi:["Materi",BookOpen],aktivitas:["Aktivitas",Rocket],evaluasi:["Evaluasi",ClipboardCheck],hasil:["Hasilku",ChartColumn],kelas:["Dashboard",ChartColumn],siswa:["Data siswa",UsersRound],diskusi:["Diskusi",MessagesSquare],atur:["Pengaturan",Settings],sheets:["Google Sheets",FileSpreadsheet],pratinjau:["Video",CirclePlay]}
const titles={...names,zoom:"Zoom Meeting",lab:"Percobaan globe",...Object.fromEntries(Object.entries(sections).map(([k,v])=>[k,v[0]])),video:"Misteri Siang dan Malam",game1:media.game1[0],game2:media.game2[0]}
const groups={materi:["buku","poster","video","lab"],aktivitas:["diskusi","zoom","kuis","game1","game2","proyek"],evaluasi:["pg","uraian"]}
const fields=f=>Object.fromEntries(new FormData(f))
const duration=n=>Math.floor((n||0)/60)+' m '+Math.floor((n||0)%60)+' d'
function Logo(){return <div className="logo"><svg width="43" height="42" viewBox="0 0 44 42" fill="none" aria-hidden><circle cx="21" cy="22" r="15" fill="#6948ef"/><path d="M6 23C-7 42 35 25 40 14Q42 9 34 11" stroke="white" strokeWidth="6" strokeLinecap="round"/><path d="M6 23C-7 42 35 25 40 14Q42 9 34 11" stroke="#6546e7" strokeWidth="3" strokeLinecap="round"/><path d="M34 0l2.3 5.5L42 8l-5.7 2.4L34 16l-2-5.6L26 8l6-2.5Z" fill="#ffb42e"/></svg>Orbit <span>IPAS</span></div>}
import {api} from "./client.js"
let activeUser=""
function Input({label,name,icon:I,type="text",...props}){
 const [show,toggle]=state(false)
 return <label>{label}<span className="field">{I&&<I size={20}/>}<input name={name} type={show?"text":type} required {...props}/>{type==="password"&&<button type="button" className="bare" aria-label={show?"Sembunyikan kata sandi":"Lihat kata sandi"} onClick={()=>toggle(!show)}>{show?<EyeOff/>:<Eye/>}</button>}</span></label>
}
function Identity({teacher,create}){
 return <><Input label={teacher?"Nama guru":"Nama lengkap"} name="name" placeholder={teacher?"Masukkan nama guru":"Masukkan nama lengkap"} icon={UserRound} maxLength={70} autoComplete="username"/>
 {!teacher&&<div className="pair"><Input label="No. absen" name="absen" icon={Hash} type="number" min={1} max={999} placeholder="Contoh 12"/><Input label="Kelas" name="kelas" icon={School} maxLength={15} placeholder="Contoh VI A"/></div>}
 <Input label="Kata sandi" name="password" type="password" icon={LockKeyhole} placeholder={create?"Minimal 8 karakter":"Masukkan kata sandi"} minLength={create?8:1} maxLength={128} autoComplete={create?"new-password":"current-password"}/></>
}
function Login({data,load}){
 const [role,setRole]=state("siswa"),[error,setError]=state(""),[busy,setBusy]=state(false)
 const teacher=role==="guru",create=teacher&&data?.setup
 async function submit(e){
 e.preventDefault();setBusy(true)
 try{await api(create?"setup":"login",{...fields(e.target),role});const next=await load();if(!next?.me)setError("Akun dikenali, tetapi sesi belum tersambung. Muat ulang halaman lalu coba lagi.")}catch(e){setError(e.message)}finally{setBusy(false)}
 }
 return <main className="login"><div className="art">
 <div className="intro"><div className="pill"><BookOpen size={17}/> IPAS <i/> Kelas VI SD</div>
 <h1>Siang <span>dan</span> <em>Malam</em></h1><p>Mengenal dampak rotasi Bumi</p></div>
 </div><div className="panel"><div className="inner"><Logo/>
 <h2>{create?"Buat akun guru":"Selamat datang!"} <Sparkles fill="#ffbf35" color="#ffbf35"/></h2>
 <p>{create?"Daftarkan akun guru pertama untuk mengelola kelas.":"Masuk untuk memulai petualangan belajarmu."}</p>
 <div className="tabs">{[["siswa",GraduationCap,"Siswa"],["guru",Presentation,"Guru"]].map(([r,I,t])=><button key={r} aria-pressed={role===r} className={role===r?"active":""} onClick={()=>{setRole(r);setError('')}}><I/>{t}</button>)}</div>
 <form key={role} onSubmit={submit}><Identity teacher={teacher} create={create}/>{create&&<Input label="Kunci pendaftaran guru (ORBIT_SETUP_KEY)" name="setupKey" type="password" minLength={20}/>}
 {(error||data?.error)&&<div className="error" role="alert">{error||data.error}</div>}
 <button className="primary large" disabled={busy||!data||!!data.error}><Rocket/>{busy?"Memeriksa…":create?"Buat akun guru":teacher?"Masuk sebagai guru":"Masuk ke kelas"}</button></form>
 <div className="hint"><Info size={17}/>{teacher?(create?"Simpan kata sandi ini untuk masuk kembali.":"Gunakan akun guru yang sudah terdaftar."):"Gunakan akun yang diberikan oleh gurumu."}</div>
 {data?.error&&<button onClick={()=>location.reload()}>Coba lagi</button>}</div></div></main>
}
function Progress({value}){return <div className="track"><div style={{width:value+'%'}}/></div>}
function Tile({k,go,r,desc}){const I=icons[k];return <button className={"tile "+k} onClick={()=>go(k)}><span className="icon"><I size={27}/></span><strong>{titles[k]}</strong><span>{desc||media[k]?.[1]}</span>{r?.done[k]&&<small><Check/> Selesai</small>}</button>}
function Timer({page,notify}){
 const [elapsed,show]=state(0)
 effect(()=>{
 let start=Date.now(),total=0,pending=0,visible=!document.hidden
 function tick(){const now=Date.now();if(visible){let add=Math.min(2,(now-start)/1000);total+=add;pending+=add;show(Math.floor(total))}start=now}
 function flush(final=true){tick();if(pending>=0.05){let sec=Math.min(pending,22);pending=0;api("waktu",{key:page,sec,final},true).catch(()=>notify("Waktu gagal dicatat. Periksa jaringan."))}}
 function change(){flush();visible=!document.hidden}
 const interval=setInterval(()=>{tick();if(pending>=15)flush(false)},1000)
 const open=setTimeout(()=>api("akses",{key:page}).catch(e=>notify(e.message)),20)
 document.addEventListener("visibilitychange",change);window.addEventListener("pagehide",flush);window.addEventListener("orbit-flush",flush)
 return ()=>{clearTimeout(open);clearInterval(interval);flush();document.removeEventListener("visibilitychange",change);window.removeEventListener("pagehide",flush);window.removeEventListener("orbit-flush",flush)}
 },[page])
 return <div className="badge"><Clock3 size={17}/>Waktu akses sesi ini · {duration(elapsed)}</div>
}
function Resource({page,config,r,action}){
 const [,desc,src,link]=media[page],url=page==="buku"?config.book:src,game=page.startsWith("game")
 return <article><p>{desc}</p>
 {page==="buku"?<BookReader source={url}/>:<><iframe className={"frame "+page} title={titles[page]} src={url} allow="fullscreen; autoplay; allow-top-navigation-by-user-activation" allowFullScreen/>
 <div className="line"><a href={link||url} target="_blank" rel="noopener noreferrer"><ExternalLink size={18}/>{page==="video"?"Buka di Educaplay":"Buka di tab baru"}</a><span>Gunakan jika materi tidak tampil.</span></div></>}
 {page==="video"&&<p>Waktu akses dicatat saat halaman ini terlihat. Setelah menjawab pertanyaan di video, konfirmasikan bahwa kamu sudah menontonnya. Nilai kuis kelas terpisah.</p>}
 {r.done[page]?<small><Check/> Selesai {game&&" · "+r.last[page].note}</small>:<form onSubmit={async e=>{e.preventDefault();await action(page,fields(e.target),"Kegiatan tercatat!")}}>{game&&<label>Hasil tantangan<textarea name="note" required maxLength={800} placeholder="Tulis hasil permainan dan satu hal yang kamu pelajari."/></label>}<button className="primary">{game?"Kirim hasil game":page==="video"?"Saya sudah menonton":"Selesai membaca"}</button></form>}</article>
}
function Lab(){
 const [h,set]=state(0)
 return <article><h2>Dari siang ke malam</h2><p>Bayangkan kamu melihat Bumi dari atas Kutub Utara. Matahari berada di kiri. Titik merah menandai rumahmu di khatulistiwa.</p>
 <div className="lab"><Sun fill="#ffca46" size={76} color="#ffca46"/><div className="planet"><div style={{transform:'rotate('+(-15*h)+'deg)'}}><i/></div></div></div>
 <h3>{h} jam · {h===6?"Matahari terbenam":h===18?"Matahari terbit":h>6&&h<18?"Malam":"Siang"}</h3>
 <input aria-label="Jam setelah tengah hari" type="range" max="24" value={h} onChange={e=>set(+e.target.value)}/>
 <p>Geser dari 0 sampai 24 jam. Kapan rumahmu membelakangi Matahari? Coba ulangi dengan globe dan senter. Bumi berotasi dari barat ke timur. Satu putaran memerlukan sekitar 24 jam.</p></article>
}
function Exam({page,r,action}){
 const q=tests[page],result=r.last[page]
 if(result)return <article><small><Check/> Jawaban terkirim</small><h2>{r.scores[page]!==undefined?"Nilaimu "+r.scores[page]+"/100":"Menunggu penilaian guru"}</h2><p>{r.feedback[page]}</p>{q.map(([title,...opts],i)=><p key={i}><b>{i+1}. {title}</b><br/>{opts.length?opts[result.answers[i]]:result.answers[i]}</p>)}</article>
 return <article><p>Periksa semua jawaban sebelum mengirim. Kamu hanya bisa mengirim satu kali.</p><form onSubmit={e=>{e.preventDefault();let f=fields(e.target);if(confirm("Kirim semua jawaban sekarang? Jawaban tidak bisa diubah."))action("kirim",{key:page,answers:q.map((_,i)=>page==="uraian"?f[i]:+f[i])},"Jawaban tersimpan!")}}>
 {q.map(([title,...opts],i)=><fieldset key={i}><legend>{i+1}. {title}</legend>{opts.length?opts.map((opt,j)=><label className="option" key={j}><input type="radio" name={i} value={j} required/>{opt}</label>):<textarea aria-label={title} name={i} required maxLength={3000}/>}</fieldset>)}<button className="primary">Kirim jawaban</button></form></article>
}
function Forum({data,action}){
 const [reply,set]=state(""),posts=data.events.filter(e=>e.kind==="diskusi")
 return <article><h2>{data.config.topic}</h2>
 <form id="reply" onSubmit={async e=>{e.preventDefault();const f=e.target;if(await action("diskusi",{reply,...fields(f)},"Pesan terkirim")){set("");f.reset()}}}>
 {reply&&<button type="button" onClick={()=>set("")}>Membalas {posts.find(p=>p.id===reply)?.val.name} · Batal</button>}
 <textarea aria-label="Pesan diskusi" name="text" required maxLength={1800} placeholder="Bagikan pendapatmu dengan sopan…"/><button className="primary"><Send/> Kirim</button></form>
 {posts.slice().reverse().map(p=><div className="post" key={p.id}><b>{p.val.name} {p.uid==="guru"?"· Guru":""}</b> <span>{date(p.at)}</span>{p.val.topic!==data.config.topic&&<p>{p.val.topic}</p>}{p.val.reply&&<blockquote>{posts.find(a=>a.id===p.val.reply)?.val.text}</blockquote>}<p>{p.val.text}</p><button onClick={()=>{set(p.id);document.querySelector('#reply textarea').focus()}}>Balas</button></div>)}</article>
}
function download(data,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function csv(rows,name){
 const text=rows.map(line=>line.map(x=>'"'+String(x??'').replace(/^([=+@\-\t\r])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n')
 download(new Blob(['\uFEFF'+text],{type:"text/csv"}),name+'.csv')
}
function Dashboard({data,select}){
 const [search,set]=state("")
 const {students:s,events}=data,n=s.length,mean=Math.round(s.reduce((t,r)=>t+r.percent,0)/(n||1)),shown=s.filter(r=>(r.name+" "+r.kelas+" "+r.absen).toLowerCase().includes(search.toLowerCase()))
 return <><div className="line"><button onClick={()=>csv([columns,...s.map(row)],'Rekap-IPAS')}><Download/>Rekap CSV</button><button onClick={()=>csv([['ID','Waktu','Kegiatan','Detail'],...events.map(e=>[e.uid,date(e.at),e.kind,JSON.stringify(e.val)])],'Aktivitas-IPAS')}><Download/>Aktivitas CSV</button></div>
 <div className="grid"><article><p>Siswa terdaftar</p><h2>{n}</h2></article><article><p>Progres rata-rata</p><h2>{mean}%</h2><Progress value={mean}/></article><article><p>Menunggu penilaian</p><h2>{s.reduce((t,r)=>t+nilai.filter(k=>r.done[k]&&r.scores[k]==null).length,0)}</h2></article></div>
 <article><h2>Perkembangan siswa</h2><p>Pilih nama siswa untuk melihat riwayat, memeriksa tugas, dan memberi nilai.</p>
 {!n?<p>Daftarkan siswa pertama melalui menu Data siswa.</p>:<><input aria-label="Cari siswa" placeholder="Cari nama, kelas, atau nomor absen" value={search} onChange={e=>set(e.target.value)}/><div className="scroll"><table><thead><tr>{["Siswa","Kelas","Progres","Login","Buku","Poster","Video","Zoom",...nilai.map(k=>names[k])].map(k=><th key={k}>{k}</th>)}</tr></thead><tbody>
 {shown.map(r=><tr key={r.id}><td><button onClick={()=>select(r.id)}>{r.name}</button></td><td>{r.kelas} · {r.absen}</td><td>{r.percent}%</td><td>{r.logins}</td>{["buku","poster","video"].map(k=><td key={k}>{r.opens[k]||0}×</td>)}<td>{r.last.hadir?.status||(r.last.zoom?"Dibuka":"—")}</td>{nilai.map(k=><td key={k}>{r.scores[k]??(r.done[k]?"Periksa":"—")}</td>)}</tr>)}</tbody></table></div></>}</article>
 <article><h2>Penyelesaian kegiatan</h2>{Object.entries(names).map(([k,t])=>{let count=s.filter(r=>r.done[k]).length;return <div key={k} className="chart"><b>{t}</b><Progress value={100*count/(n||1)}/><span>{count}/{n}</span></div>})}</article></>
}
function Student({r,teacher,action,events,notify}){
 const {id,last:l}=r
 return <><article><div className="line"><h2>{r.name} · {r.kelas} · {r.absen}</h2><strong>{r.percent}% selesai</strong></div><Progress value={r.percent}/>
 <p>{r.logins} kali masuk · {r.topics} topik diskusi · {r.posts} kontribusi termasuk {r.replies} balasan</p>
 <div className="scroll"><table><thead><tr>{["Kegiatan","Status","Akses","Durasi akses","Nilai","Umpan balik"].map(k=><th key={k}>{k}</th>)}</tr></thead><tbody>{Object.keys(names).map(k=><tr key={k}><td>{names[k]}</td><td>{r.done[k]?"Selesai":"Belum"}</td><td>{r.opens[k]||"—"}</td><td>{r.seconds[k]?duration(r.seconds[k]):"—"}</td><td>{r.scores[k]??"—"}</td><td>{r.feedback[k]}</td></tr>)}</tbody></table></div>
 <p>Buku dan poster tercatat selesai setelah 60 dan 30 detik akses atau saat siswa mengonfirmasi telah membaca. Kedua game dinyatakan selesai saat hasil dikirim.</p><p>Video · {l.video?"Sudah dikonfirmasi siswa":"Belum dikonfirmasi siswa"} · {l.verifikasi?l.verifikasi.percent+"% terverifikasi":"Persentase belum tersedia"} {l.verifikasi?.seconds!=null?" · "+duration(l.verifikasi.seconds):""}</p>
 <p>Zoom · {l.hadir?.status||(l.zoom?"Tautan dibuka":"Belum diakses")}</p></article>
 {teacher&&<><article><h2>Verifikasi guru</h2><p>Durasi akses hanya menunjukkan waktu halaman terlihat. Isi data tonton jika ada bukti dari Educaplay.</p>
 <form onSubmit={e=>{e.preventDefault();let f=fields(e.target);action("verifikasi",{id,percent:+f.percent,seconds:f.seconds?+f.seconds:null})}}><div className="pair"><Input label="Ditonton (%)" name="percent" min={0} max={100} type="number" defaultValue={l.verifikasi?.percent}/><Input label="Durasi tonton (detik)" name="seconds" min={0} max={86400} required={false} type="number" defaultValue={l.verifikasi?.seconds}/></div><button>Simpan data video</button></form>
 <h3>Kehadiran Zoom</h3><div className="line">{["Hadir","Tidak hadir"].map(status=><button key={status} onClick={()=>action("hadir",{id,status})}>{status}</button>)}</div></article>
 {["diskusi","proyek","uraian"].map(k=><article key={k}><h2>{names[k]}</h2>
 {!l[k]?<p>Belum dikumpulkan.</p>:<>
 {k==="diskusi"&&events.filter(a=>a.uid===id&&a.kind===k).map(a=><p key={a.id}>{date(a.at)} · {a.val.text}</p>)}
 {k==="proyek"&&<button onClick={async()=>{try{download(await api("file",{id}),l.proyek.name)}catch(e){notify(e.message)}}}><Download/>{l.proyek.name}</button>}
 {k==="uraian"&&l.uraian.answers.map((a,i)=><p key={i}><b>{tests.uraian[i][0]}</b><br/>{a}</p>)}
 <form onSubmit={e=>{e.preventDefault();const f=fields(e.target);action("nilai",{id,key:k,score:+f.score,note:f.note})}}><Input label="Nilai (0–100)" name="score" type="number" min={0} max={100} defaultValue={r.scores[k]}/><label>Umpan balik<textarea name="note" maxLength={1800} defaultValue={r.feedback[k]}/></label><button className="primary">Simpan nilai</button></form></>}</article>)}
 <article><h2>Riwayat aktivitas</h2>{events.filter(e=>e.uid===id).reverse().map(e=><p key={e.id}>{date(e.at)} · <b>{titles[e.kind]||e.kind}</b> {names[e.val.key]} {e.val.note||e.val.status} {e.val.score}</p>)}</article></>}</>
}
function SettingsForm({config:c,action}){
 return <article><form onSubmit={e=>{e.preventDefault();action("config",fields(e.target))}}>
 <h2>Zoom Meeting</h2><Input label="Tautan Zoom" type="url" name="zoom" required={false} defaultValue={c.zoom}/><Input label="Jadwal (WITA)" name="when" type="datetime-local" required={false} defaultValue={c.when}/>
 <h2>Materi dan aktivitas</h2><Input label="Tautan lengkap buku Canva" name="book" type="url" defaultValue={c.book}/><span>Buku interaktif tersedia langsung di LMS. Tautan ini dipakai untuk pilihan Canva.</span>
 {Object.entries({topic:"Pertanyaan diskusi",project:"Deskripsi proyek",steps:"Petunjuk LKPD",rubric:"Kriteria penilaian"}).map(([k,t])=><label key={k}>{t}<textarea required name={k} defaultValue={c[k]} maxLength={3000}/></label>)}
 <button className="primary">Simpan pengaturan</button></form><h2 style={{marginTop:32}}>Pratinjau buku digital</h2><BookReader key={c.book} source={c.book}/></article>
}
function Sheets({s,action}){
 return <article><h2>{!s.connected?"Hubungkan Google Sheets":s.status?.ok?"Sinkronisasi berhasil":"Periksa sambungan"}</h2>
 <p>{s.pending} catatan menunggu pengiriman. {s.status&&"Percobaan terakhir "+date(s.status.at)}</p>
 {s.connected&&<button onClick={()=>action("sync",{},"Status diperbarui")}>Sinkronkan sekarang</button>}
 <ol><li>Buat spreadsheet kosong khusus kelas ini. Buka Ekstensi, lalu Apps Script.</li><li>Salin isi <a href="/Orbit.gs" download>Orbit.gs</a> ke editor, simpan, jalankan siapkan, dan beri izin. Salin kunci dari log eksekusi.</li><li>Deploy sebagai aplikasi web yang berjalan sebagai Anda dengan akses Siapa saja. Jaga kunci dan spreadsheet tetap privat.</li><li>Masukkan URL berakhiran /exec dan kunci di bawah. Periksa hasil sinkronisasi sebelum memakai data siswa.</li></ol>
 <form onSubmit={async e=>{e.preventDefault();let f=e.target;if(await action("sheets",fields(f),"Periksa status sinkronisasi di atas"))f.reset()}}>
 <Input label="URL aplikasi web" name="url" type="url" placeholder="https://script.google.com/macros/s/…/exec"/><Input label="Kunci integrasi" name="secret" type="password" minLength={24}/><button className="primary">Hubungkan dan uji</button></form></article>
}
export default function App(){
 const [data,set]=state(null),[page,open]=state(""),[chosen,choose]=state(""),[msg,tell]=state(""),[working,work]=state(false),timer=useRef()
 const notify=t=>{clearTimeout(timer.current);tell(t);timer.current=setTimeout(()=>tell(""),3800)}
 const requests=useRef(0)
 async function load(){
  const n=++requests.current
  const d=await api("state")
  if(n!==requests.current)return d
  if(!d.me||activeUser&&activeUser!==d.me.id){open("");choose("")}
  activeUser=d.me?.id||""
  set(d)
  return d
 }
 effect(()=>{load().catch(()=>set({error:"Koneksi kelas gagal. Coba lagi."}))},[])
 effect(()=>{if(data?.me){const id=setInterval(()=>{if(!document.hidden)load().catch(()=>{})},page==="diskusi"?8000:30000);return()=>clearInterval(id)}},[page,data?.me?.id])
 function go(k,id=""){choose(id);open(k);window.scrollTo(0,0);load().catch(()=>notify("Tidak bisa memuat data."))}
 async function action(act,b={},message="Tersimpan"){
 if(working)return false
 work(true)
 try{window.dispatchEvent(new Event("orbit-flush"));await api(act,b);await load();notify(message);return true}catch(e){notify(e.message);return false}finally{work(false)}
 }
 if(!data?.me)return <Login data={data} load={load}/>
 const {me,students,config:c,events}=data,g=me.id==="guru",r=g?students.find(p=>p.id===chosen):students[0],p=page||(g?"kelas":"beranda"),group=Object.keys(groups).find(k=>groups[k].includes(p))
 const select=id=>go("detail",id)
 const nav=g?["kelas","siswa","pratinjau","diskusi","atur","sheets"]:["beranda","materi","aktivitas","evaluasi","hasil"]
 return <main className="app"><header><div className="wrap"><Logo/><div className="profile"><b>{me.name}</b><button onClick={async()=>{if(await action('logout')){open("");choose("")}}}><LogOut/>Keluar</button></div></div></header>
 <nav><div className="wrap">{nav.map(k=>{const [t,I]=sections[k];return <button key={k} className={(p===k||!g&&group===k||p==="detail"&&k==="siswa")?"selected":""} onClick={()=>go(k)}><I/>{t}</button>})}</div></nav>
 <div className="wrap content" key={p+chosen}>{p!=="beranda"&&<div className="line"><h1>{p==="detail"?"Laporan siswa":titles[p]}</h1>{group&&!g?<button onClick={()=>go(group)}>Kembali ke {titles[group]}</button>:<button onClick={()=>load().then(()=>notify("Data terbaru dimuat")).catch(()=>notify("Coba lagi"))}><RefreshCw/>Perbarui</button>}</div>}
 {p==="beranda"&&<><div className="hero"><div><b>IPAS · Kelas {me.kelas}</b><h1>Halo, {me.name.split(" ")[0]}!</h1><p>Mengapa siang berganti malam? Yuk, amati Bumi berputar!</p><button onClick={()=>go("materi")}><Rocket/>Mulai belajar</button></div></div>
 <article><div className="line"><h2>Perjalanan belajarmu</h2><strong>{r.percent}% selesai</strong></div><Progress value={r.percent}/></article>
 <div className="grid">{["video","lab","kuis"].map(k=><Tile key={k} k={k} r={r} go={go} desc={{lab:"Putar Bumi dan amati rumahmu.",kuis:"Uji pemahamanmu dalam lima soal."}[k]}/>)}</div>
 <article><h2>Tujuan pembelajaran</h2><ol>{goals.map(t=><li key={t}>{t}</li>)}</ol></article>
 <article><h2>Petunjuk belajar</h2><ol><li>Buka Materi. Baca buku dan poster, lalu jawab pertanyaan dalam video Educaplay.</li><li>Putar globe digital. Siapkan globe atau bola dan senter untuk percobaan.</li><li>Buka Aktivitas. Ikuti Zoom sesuai jadwal dan diskusikan hasil pengamatanmu.</li><li>Kerjakan kuis, selesaikan kedua game, lalu unggah laporan proyek.</li><li>Jawab pilihan ganda dan uraian di Evaluasi. Cek nilai dan masukan guru di Hasilku.</li></ol></article></>}
 {groups[p]&&<div className="grid">{groups[p].map(k=><Tile k={k} key={k} go={go} r={r} desc={{lab:"Geser waktu dan amati sisi terang Bumi.",diskusi:"Bagikan pendapat dan tanggapi teman.",zoom:c.when?date(c.when+"+08:00"):"Lihat jadwal pertemuan.",kuis:"5 soal · Satu kali pengiriman",proyek:"Percobaan globe dan senter",pg:"10 soal · Dinilai otomatis",uraian:"3 soal · Dinilai guru"}[k]}/>)}</div>}
 {(media[p]||tests[p]&&!r.last[p])&&<Timer page={p} notify={notify}/>}
 {media[p]&&<Resource page={p} r={r} config={c} action={action}/>}
 {p==="lab"&&<Lab/>}
 {tests[p]&&<Exam page={p} r={r} action={action}/>}
 {p==="diskusi"&&<Forum data={data} action={action}/>}
 {p==="zoom"&&<article><h2>{c.when?date(c.when+"+08:00"):"Jadwal belum ditentukan"}</h2><p>{r.last.hadir?.status||(r.last.zoom?"Tautan sudah dibuka. Kehadiran diperiksa guru.":"Belum bergabung")}</p>{c.zoom?<a className="primary" href={c.zoom} target="_blank" rel="noreferrer" onClick={()=>action("zoom",{},"Akses Zoom tercatat")}>Gabung Zoom</a>:<p>Tautan akan dibagikan oleh guru.</p>}</article>}
 {p==="proyek"&&<article><h2>{c.project}</h2><p>{c.steps}</p><h3>Kriteria penilaian</h3><p>{c.rubric}</p>{r.last.proyek?<small><Check/>Terkirim · {r.last.proyek.name}</small>:<form onSubmit={e=>{e.preventDefault();action("proyek",new FormData(e.target),"Proyek terkirim!")}}><label>Hasil proyek · PDF, JPG, PNG, WebP atau MP4, maksimal 4 MB<input type="file" required name="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.mp4"/></label><button className="primary">Kirim proyek</button></form>}</article>}
 {p==="pratinjau"&&<article><h2>{titles.video}</h2><p>Pratinjau guru · Aktivitas di sini tidak masuk ke laporan siswa.</p><iframe className="frame video" title={titles.video} src={media.video[2]} allow="fullscreen; autoplay; allow-top-navigation-by-user-activation" allowFullScreen/><a href={media.video[3]} target="_blank" rel="noopener noreferrer"><ExternalLink/>Buka di Educaplay</a></article>}
 {p==="kelas"&&<Dashboard data={data} select={select}/>}
 {p==="siswa"&&<><article><h2>Daftarkan siswa</h2><form onSubmit={async e=>{e.preventDefault();const f=e.target;if(await action("add",fields(f),"Akun siswa dibuat"))f.reset()}}><Identity create/><button className="primary">Tambah siswa</button></form></article><article><h2>Daftar siswa</h2>{students.map(s=><p key={s.id}><button onClick={()=>select(s.id)}>{s.name} · {s.kelas} · {s.absen}</button></p>)}</article></>}
 {(p==="hasil"||p==="detail")&&r&&<Student r={r} teacher={g} action={action} events={events} notify={notify}/>}
 {p==="atur"&&<SettingsForm config={c} action={action}/>}
 {p==="sheets"&&<Sheets s={data.sheets} action={action}/>}
 </div>{(working||msg)&&<div className="toast" role="status">{working?"Menyimpan…":msg}</div>}</main>
}
