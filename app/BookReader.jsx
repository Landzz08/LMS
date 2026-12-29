"use client"
import {useEffect,useState} from 'react'
import {BookOpen,ExternalLink,Maximize,Minimize,Presentation} from "lucide-react"
import {api} from "./client"
import {bookLinks} from "./book-links"

export default function BookReader({source}){
 const [mode,setMode]=useState(source?.includes("/DAHbV7KcJGM/")?"local":"canva")
 const [big,expand]=useState(false)
 const [html,setHtml]=useState("")
 const [error,fail]=useState(false)
 const [attempt,retry]=useState(0)
 const links=bookLinks(source)
 const canva=mode==="canva"&&!!links
 useEffect(()=>{
  let live=true
  fail(false)
  api("readBook").then(d=>{if(live)setHtml(d.html)}).catch(()=>{if(live)fail(true)})
  return ()=>{live=false}
 },[attempt])
 useEffect(()=>{
  if(!big)return
  const old=document.body.style.overflow
  document.body.style.overflow="hidden"
  function escape(e){if(e.key==="Escape")expand(false)}
  window.addEventListener("keydown",escape)
  return ()=>{document.body.style.overflow=old;window.removeEventListener("keydown",escape)}
 },[big])
 return <div className={"reader"+(big?" expanded":"")}>
  <div className="bookTools">
   <button aria-pressed={!canva} onClick={()=>setMode("local")}><BookOpen/>Baca di LMS</button>
   {links&&<button aria-pressed={canva} onClick={()=>setMode("canva")}><Presentation/>Canva</button>}
   <button className="sizeBook" aria-label={big?"Perkecil buku":"Perbesar buku"} title={big?"Perkecil buku":"Perbesar buku"} onClick={()=>expand(!big)}>{big?<Minimize/>:<Maximize/>}</button>
  </div>
  {canva&&<div className="bookTip">Jika Canva meminta izin, pilih <b>Baca di LMS</b>. <a href={links.view} rel="noreferrer" target="_blank">Buka Canva <ExternalLink size={16}/></a></div>}
  {!html&&!canva&&(error?<p role="alert">Buku belum termuat. <button onClick={()=>retry(attempt+1)}>Coba lagi</button></p>:<p role="status">Membuka buku…</p>)}
  {html&&<iframe hidden={canva} title="Petualangan Mengenal Rotasi Bumi" sandbox="allow-scripts" srcDoc={html}/>}
  {canva&&<iframe title="Buku digital di Canva" src={links.embed} allowFullScreen/>}
 </div>
}
