// Browser and build both use Web Crypto. No secret or private layout in the client bundle.
async function keyFor(pass,salt,usage){
 const input=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass.trim()),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},input,{name:'AES-GCM',length:256},false,[usage])
}
async function openPack(pass,bytes){
 const key=await keyFor(pass,bytes.slice(0,16),'decrypt')
 const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(16,28)},key,bytes.slice(28))
 const length=new DataView(raw).getUint32(0,true)
 const {racks,files}=JSON.parse(new TextDecoder().decode(raw.slice(4,4+length)))
 let off=length+4
 const data={}
 for(const [name,len] of files){
  data[name]=raw.slice(off,off+len)
  off+=len
 }
 return {racks,data}
}
module.exports={openPack,keyFor}
