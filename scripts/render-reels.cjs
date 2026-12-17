// Run with Node 22 and FFmpeg on PATH, from the application root.
const sharp = require("sharp");
const { spawnSync } = require("node:child_process");
const { mkdtempSync, mkdirSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const archive = require("../lib/archive-reels.json");
const current = require("../lib/edition.json");
const folder = mkdtempSync(join(tmpdir(), "kutniti-"));
const escape = s => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
const svg = body => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="540" height="960">${body}</svg>`);
const text = (line,y,size,font="Arial",color="#fff") =>
  `<text x="36" y="${y}" font-family="${font}" font-size="${size}" font-weight="bold" fill="${color}">${escape(line)}</text>`;

async function render(item) {
  const background = join(folder,"photo.png");
  const overlay = svg(`<defs><linearGradient id="shade" x2="0" y2="1">
    <stop stop-color="#090510" stop-opacity=".65"/><stop offset=".27" stop-color="#080614" stop-opacity=".03"/>
    <stop offset=".66" stop-color="#0b0713" stop-opacity=".90"/><stop offset="1" stop-color="#0b0713"/>
    </linearGradient></defs><rect width="540" height="960" fill="url(#shade)"/>
    ${text("KUTNITI",75,40,"Georgia")}${text("VIDEO BRIEF    /    10 SEC",108,16)}
    <rect x="36" y="830" width="468" height="1" fill="#aaa"/>
    ${text(item.source,878,23)}${text(item.id<=-600?"17 DEC 2026   /   KUTNITI.COM":"ARCHIVE   /   KUTNITI.COM",915,17,"Arial","#dbccdf")}`);
  await sharp("public/desk/"+item.photo+".webp").resize(540,960).composite([{input:overlay}]).png().toFile(background);
  const cards=[];
  for(const [index,line] of [item.first,item.second].entries()){
    const lines=[""];
    for(const word of line.split(" ")){
      const next=(lines.at(-1)+" "+word).trim();
      if(next.length>19) lines.push(word);
      else lines[lines.length-1]=next;
    }
    const top=785-54*(lines.length-1);
    const card=join(folder,index+".png");
    await sharp(svg(text("0"+(index+1)+"   /   02",top-67,21,"Arial","#efc772")+
       lines.map((s,i)=>text(s,top+i*54,43,"Georgia")).join(""))).png().toFile(card);
    cards.push(card);
  }
  const ff=spawnSync(process.env.FFMPEG||"ffmpeg",["-loglevel","error","-y","-loop","1","-i",background,
    "-i",cards[0],"-i",cards[1],"-filter_complex",
    "[0][1]overlay=x='-540*max(0,(t-4.72)/0.28)':y='24*max(0,1-t*4)':enable='lt(t,5)'[a];"+
    "[a][2]overlay=x='540*max(0,(5-t)/0.28)':enable='gte(t,4.72)'[b];"+
    "color=c=0xf1bc54:s=540x6:r=25[bar];[b][bar]overlay=x='540*(t/10-1)':y=0,format=yuv420p",
    "-frames:v","250","-an","-c:v","libx264","-threads","3","-preset","fast","-crf","22","-movflags","+faststart",
    "public/reels/"+Math.abs(item.id)+".mp4"],{encoding:"utf8"});
  if(ff.status!==0) throw Error(ff.stderr||ff.error);
  console.log(item.short);
}
(async()=>{
  mkdirSync("public/reels",{recursive:true});
  try { for(const item of [...current,...archive]) await render(item); }
  finally { rmSync(folder,{recursive:true,force:true}); }
})();
