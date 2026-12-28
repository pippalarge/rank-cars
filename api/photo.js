import {redis} from './_lib.js';
// Serves suggestion photos. Ids are random, so an unapproved photo can't be guessed.
export default async(req,res)=>{
  try{
    const id=String(req.query.id||''),b=/^s-[a-f0-9-]{36}$/.test(id)&&await redis('GET','img:'+id);
    if(!b)return res.status(404).end();
    res.setHeader('Content-Type','image/jpeg');res.setHeader('Cache-Control','public, max-age=86400');
    res.status(200).send(Buffer.from(b,'base64'));
  }catch(e){console.error(e);res.status(500).end()}
};
