const fs=require('node:fs'),sharp=require('sharp')
const {keyFor,openPack}=require('./unlock.cjs')
const {racks}=require('./layout.cjs')
const input=process.env.STORE_BUILD
const keyFile=process.env.STORE_KEY_FILE
if(!input||!keyFile||!keyFile.startsWith('/workspace/shared/'))throw Error('Provide a private key file path outside the site')
async function seal(){
 if(!fs.existsSync(keyFile))fs.writeFileSync(keyFile,require('node:crypto').randomBytes(15).toString('base64url')+'\n',{mode:0o600,flag:'wx'})
 const pass=fs.readFileSync(keyFile,'utf8').trim()
 if(pass.length<16)throw Error('Use a long, unique password')
 const files={'model':fs.readFileSync(input+'/storage.glb')}
 for(const name of ['store1-plan','store2-plan','store1-angle','store2-angle','stores-plan']){
  files[name]=await sharp(input+'/'+name+'.webp').resize(960,960,{fit:'inside'}).webp({quality:82}).toBuffer()
 }
 const header=Buffer.from(JSON.stringify({racks,files:Object.entries(files).map(([name,b])=>[name,b.length])}))
 const len=Buffer.alloc(4);len.writeUInt32LE(header.length)
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
 const key=await keyFor(pass,salt,'encrypt')
 const enc=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,Buffer.concat([len,header,...Object.values(files)]))
 const packed=Buffer.concat([salt,iv,new Uint8Array(enc)])
 const test=await openPack(pass,packed)
 for(const [name,b] of Object.entries(files))require('node:assert')(b.equals(Buffer.from(test.data[name])))
 fs.writeFileSync('dist/stock-580.bin',packed)
}
seal()
