const original="https://www.canva.com/design/DAHbV7KcJGM/VG5oG3ffNIXPOpSZF-vftw/view"
export function bookLinks(input){
 let url
 try{url=new URL(input)}catch{return null}
 if(url.hostname==="canva.link" && url.pathname.replace(/\/$/,"")==="/nlcdjee068n1c3z")url=new URL(original)
 if(url.protocol!=="https:"||!["canva.com","www.canva.com"].includes(url.hostname)||url.port||url.username||url.password)return null
 const match=url.pathname.match(/^\/design\/([\w-]+(?:\/[\w-]+)?)\/(?:edit|view|watch)\/?$/)
 if(!match)return null
 const view="https://www.canva.com/design/"+match[1]+"/view"
 return {view,embed:view+"?embed"}
}
