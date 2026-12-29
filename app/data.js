export const media={
 buku:["Buku digital","Baca bagaimana Bumi berputar pada porosnya.","https://www.canva.com/design/DAHbV7KcJGM/VG5oG3ffNIXPOpSZF-vftw/view?embed"],
 poster:["Poster rotasi Bumi","Amati perbedaan sisi terang dan gelap.","https://drive.google.com/file/d/1LHiRikjOrq7ybn6HNjauMk4_Wou5ZHRH/preview"],
 video:["Misteri Siang dan Malam","Putar video dan jawab pertanyaan di Educaplay.","https://www.educaplay.com/game/31854213-misteri_siang_dan_malam.html","https://www.educaplay.com/learning-resources/31854213-misteri_siang_dan_malam.html"],
 game1:["Day and Night Challenge","Selesaikan tantangan dan tulis apa yang kamu pelajari.","https://sites.google.com/student.undiksha.ac.id/daynightchallenge-gameedukasik/full-page-embed"],
 game2:["Day-Night Adventure","Jelajahi pergantian siang dan malam. Catat hasilmu.","https://sites.google.com/student.undiksha.ac.id/day-night-adventure-game-ipa-k/full-page-embed"]
}
export const tests={
 kuis:[
 ["Apa yang dimaksud dengan rotasi Bumi?","Bumi mengelilingi Matahari","Bumi berputar pada porosnya","Bulan mengitari Bumi"],
 ["Ke arah mana Bumi berotasi?","Dari barat ke timur","Dari timur ke barat","Dari utara ke selatan"],
 ["Berapa lama satu kali rotasi Bumi secara kasar?","12 jam","7 hari","24 jam"],
 ["Apa yang dialami sisi Bumi yang menghadap Matahari?","Siang","Malam","Gerhana Bulan"],
 ["Dalam percobaan dengan globe, apa peran senter?","Menirukan Bulan","Menirukan Matahari","Menirukan Bumi"]],
 pg:[
 ["Mengapa suatu tempat mengalami siang dan malam secara bergantian?","Bumi berotasi","Matahari berkedip","Bulan menutupi Bumi setiap malam","Bumi berhenti bergerak"],
 ["Sebuah stiker berada di tengah sisi terang globe. Setelah globe diputar setengah putaran, di mana letaknya?","Tetap di sisi terang","Di sisi gelap","Di kutub utara","Di dalam globe"],
 ["Satu putaran penuh Bumi setara dengan kira-kira ...","Satu tahun","Satu minggu","Satu hari","Satu bulan"],
 ["Mengapa Matahari tampak terbit dari timur?","Bumi berotasi ke barat","Bumi berotasi dari barat ke timur","Bulan bergerak ke utara","Matahari mengitari Bumi setiap hari"],
 ["Apa yang harus kamu lakukan untuk memperagakan rotasi?","Matikan senter setiap 5 detik","Putar senter mengelilingi globe","Geser globe menjauhi senter","Putar globe pada porosnya dengan senter tetap"],
 ["Ketika suatu kota membelakangi Matahari, apa yang terjadi di sana?","Malam","Tengah hari","Siang yang terik","Matahari tepat di atas kepala"],
 ["Dua tempat berada di sisi berlawanan di khatulistiwa. Jika di satu tempat tengah hari, di tempat lain kira-kira ...","Pagi","Sore","Tengah malam","Tengah hari juga"],
 ["Jika globe berhenti diputar dan senter tetap menyala di posisi yang sama, apa yang kamu amati?","Semua bagian terang","Sisi terang tetap sama","Terjadi pergantian lebih cepat","Semua bagian gelap"],
 ["Bumi berputar berapa derajat dalam satu putaran penuh?","90°","180°","270°","360°"],
 ["Kesimpulan mana yang sesuai dengan percobaan?","Hanya separuh Bumi menerima sinar Matahari langsung pada satu waktu","Malam terjadi karena Matahari padam","Bumi menerima sinar secara merata setiap saat","Siang hanya terjadi di daerah panas"]],
 uraian:[["Jelaskan pengertian rotasi Bumi, arah, dan perkiraan lama satu putarannya."],["Bagaimana kamu menggunakan globe, stiker, dan senter untuk menunjukkan pergantian siang dan malam? Jelaskan apa yang kamu lihat."],["Temanmu berkata bahwa Matahari padam pada malam hari. Bagaimana kamu menjelaskan apa yang sebenarnya terjadi?"]]
}
export const names={buku:"Buku digital",poster:"Poster",video:"Video Educaplay",game1:"Game 1",game2:"Game 2",diskusi:"Diskusi",proyek:"Proyek",kuis:"Kuis",pg:"Pilihan ganda",uraian:"Uraian"}
export const nilai=["diskusi","kuis","proyek","pg","uraian"]
export const defaults={topic:"Mengapa saat di rumahmu siang, di bagian lain Bumi bisa malam?",project:"Buat model siang dan malam dengan globe atau bola, stiker, dan senter.",steps:"Tandai tempat tinggalmu dengan stiker. Sorot globe dengan senter dari satu arah. Putar globe dari barat ke timur. Catat keadaan stiker pada awal, setengah putaran, dan satu putaran. Kirim foto atau laporan LKPD beserta kesimpulanmu.",rubric:"Ketepatan model 30 poin, pengamatan tiga posisi 40 poin, dan kesimpulan 30 poin.",when:"",zoom:"",book:media.buku[2]}
export function report(person,events){
 let e=events.filter(r=>r.uid===person.id),seconds={},opens={},done={},scores={},feedback={},last={}
 for(let {kind:k,val:v,at} of e){
  last[k]={...v,at}
  if(k==="akses")opens[v.key]=(opens[v.key]||0)+1
  if(k==="waktu")seconds[v.key]=(seconds[v.key]||0)+v.sec
  if(k==="nilai"){scores[v.key]=v.score;feedback[v.key]=v.note}
  if(k in names && k!=="video")done[k]=true
  if(k==='kuis'||k==='pg')scores[k]=v.score
 }
 done.buku=seconds.buku>=60 || !!done.buku
 done.poster=seconds.poster>=30 || !!done.poster
 done.video=last.verifikasi?last.verifikasi.percent===100:!!last.video
 const percent=Math.round(Object.keys(names).filter(k=>done[k]).length*100/Object.keys(names).length)
 const comments=e.filter(r=>r.kind==='diskusi'), jumlah=k=>e.filter(r=>r.kind===k).length
 return {...person,opens,seconds,done,scores,feedback,last,percent,logins:jumlah("masuk"),topics:new Set(comments.map(r=>r.val.topic)).size,posts:comments.length,replies:comments.filter(r=>r.val.reply).length}
}
export const columns=["ID","Nama","Kelas","Absen","Progres %","Login","Login terakhir","Logout terakhir","Buku dibuka","Poster dibuka","Video dibuka","Durasi buku (d)","Durasi poster (d)","Akses video (d)","Tonton terverifikasi %","Tonton terverifikasi (d)","Kuis (d)","PG (d)","Uraian (d)","Kuis terkirim","Topik","Kontribusi","Balasan","Zoom",...Object.values(names).map(k=>"Selesai "+k),...nilai.map(k=>"Nilai "+names[k])]
export const date=t=>t?new Date(t).toLocaleString('id-ID',{timeZone:'Asia/Makassar',dateStyle:'medium',timeStyle:'short'})+' WITA':'—'
export function row(r){
 const {last:l,seconds:s,opens:o}=r
 return [r.id,r.name,r.kelas,r.absen,r.percent,r.logins,date(l.masuk?.at),date(l.keluar?.at),o.buku||0,o.poster||0,o.video||0,...['buku','poster','video'].map(k=>Math.round(s[k]||0)),l.verifikasi?.percent??'',l.verifikasi?.seconds??'',...['kuis','pg','uraian'].map(k=>Math.round(s[k]||0)),+!!l.kuis,r.topics,r.posts,r.replies,l.hadir?.status||(l.zoom?'Tautan dibuka':'—'),...Object.keys(names).map(k=>r.done[k]?'Ya':'Belum'),...nilai.map(k=>r.scores[k]??'')]
}
