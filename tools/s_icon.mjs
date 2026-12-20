import fs from 'fs';
export default async({ev})=>{const d=await ev(`__dr.PORT.bron`);fs.writeFileSync('shots/icon.png',Buffer.from(d.split(',')[1],'base64'))}
