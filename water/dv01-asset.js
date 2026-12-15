// A module executes once per document. The entrance and world share this same
// request, including on browsers that do not reuse a preload of type "fetch".
async function requestCamera() {
  const compressed=typeof window.DecompressionStream==='function';
  const abort=new AbortController();
  const timeout=setTimeout(()=>abort.abort(),5500);
  try{
    const res=await fetch(new URL(compressed?'./dv01.glb.gz':'./dv01.glb',import.meta.url),{signal:abort.signal});
    if(!res.ok)return null;
    let data=await res.arrayBuffer();
    // A .gz asset may be served as a file or with Content-Encoding: gzip.
    if(new Uint8Array(data)[0]===31){
      const decoded=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
      data=await new Response(decoded).arrayBuffer();
    }
    return data;
  }catch{return null}
  finally{clearTimeout(timeout);}
}
let request=requestCamera();
export async function takeCamera(){
  const file=await request;
  request=null;
  return file;
}
