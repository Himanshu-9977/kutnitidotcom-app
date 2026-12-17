"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Clapperboard, Play, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog";
import type { ArticleMeta } from "@/lib/types/strapi";

function Player({ article, next }: { article: ArticleMeta; next?: () => void }) {
  const [second, setSecond] = useState(false);
  const [failed, setFailed] = useState(false);
  const clip = article.reel;
  return <>
    <DialogTitle className="sr-only">{article.title}</DialogTitle>
    <DialogDescription className="sr-only">
      {clip ? clip.first + " " + clip.second : article.title + " " + article.excerpt}
    </DialogDescription>
    <div className="video-screen">
      {!failed && <video key={article.slug} src={clip?.video || "/reels/brief.mp4"}
        autoPlay muted playsInline controls controlsList={clip ? undefined : "nofullscreen nodownload"} disablePictureInPicture={!clip} aria-label={article.title}
        onTimeUpdate={e => { if (!clip) setSecond(e.currentTarget.currentTime >= 5); }}
        onError={() => setFailed(true)} onEnded={next} />}
      {(!clip || failed) && <div className="video-copy">
        <small>{article.categoryName}</small>
        {failed ? <p>{clip ? clip.first+" "+clip.second : article.title}</p> :
          <p>{second && article.excerpt ? article.excerpt.slice(0,145) + (article.excerpt.length > 145 ? "…" : "") : article.title}</p>}
      </div>}
    </div>
    <div className="reel-info">
      <div>Video summary · {new Date(article.publishedAt).toLocaleDateString("en-GB", {day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Kathmandu"})}</div>
      <div className="flex flex-wrap justify-between gap-2">
        {clip?.sourceUrl ? <a href={clip.sourceUrl} target="_blank" rel="noopener noreferrer">{clip.source} <ArrowUpRight size={14}/></a> : article.authorName}
        <DialogClose asChild><Link href={"/"+article.slug} prefetch={false}>Read story <ArrowUpRight size={14}/></Link></DialogClose>
      </div>
      {clip && <div className="photo-line">File image · <a href={clip.credit.link} target="_blank" rel="noreferrer">{clip.credit.name}</a> · <a target="_blank" rel="noreferrer" href={clip.credit.terms}>{clip.credit.license}</a> · cropped</div>}
    </div>
  </>;
}

export function ReelButton({ article, variant = "line", playlist }: {
  article: ArticleMeta; variant?: "line" | "badge" | "tile" | "thumb"; playlist?: ArticleMeta[];
}) {
  const [open, setOpen] = useState(false);
  const [offset, setOffset] = useState(0);
  const touch = useRef(0);
  const count = playlist?.length || 1;
  const current = playlist?.[offset] || article;
  function move(step: number) { setOffset(i => (i+step+count)%count); }
  const image = variant === "thumb" || variant === "tile";
  return <>
    <button type="button" className={"reel-trigger "+variant} aria-label={"Play 10-second summary of "+article.title}
      onClick={() => { setOffset(playlist ? playlist.findIndex(item => item.slug === article.slug) : 0); setOpen(true); }}>
      {image && <Image src={article.coverUrl || "/kutniti-logo-circle.png"} alt="" fill sizes="(max-width:600px) 45vw, 230px" className="object-cover"/>}
      <span className="play-symbol"><Play fill="currentColor" size={variant === "tile" ? 15 : 11}/></span>
      <span className="duration">{variant === "line" ? "Watch 10s" : "0:10"}</span>
      {variant === "tile" && <span className="tile-title"><small>{article.categoryName}</small>{article.reel?.short || article.title}</span>}
    </button>
    <Dialog open={open} onOpenChange={setOpen}>
      {open && <DialogContent className="reel-dialog" showCloseButton={false}
        onKeyDown={e=>{if(count>1 && e.key==="ArrowDown") move(1); if(count>1 && e.key==="ArrowUp") move(-1);}}
        onTouchStart={e=>{touch.current=e.touches[0].clientY;}}
        onTouchEnd={e=>{const dy=touch.current-e.changedTouches[0].clientY;if(count>1 && Math.abs(dy)>60) move(dy>0?1:-1);}}>
        <DialogClose className="video-close" aria-label="Close video"><X size={18}/></DialogClose>
        <Player key={current.slug} article={current} next={count>1 && offset<count-1 ? ()=>move(1) : undefined}/>
        {count>1 && <div className="reel-nav">
          <button aria-label="Previous reel" onClick={()=>move(-1)}><ChevronLeft/></button>
          {offset+1} / {count}
          <button aria-label="Next reel" onClick={()=>move(1)}><ChevronRight/></button>
        </div>}
      </DialogContent>}
    </Dialog>
  </>;
}

export function ReelRail({stories}:{stories:ArticleMeta[]}) {
  const rail = useRef<HTMLDivElement>(null);
  function slide(dir:number) {
    const row = rail.current!;
    const end = row.scrollWidth - row.clientWidth;
    row.scrollTo({left:dir>0 && row.scrollLeft>=end-2 ? 0 : dir<0 && row.scrollLeft<2 ? end : row.scrollLeft+dir*row.clientWidth*.85,behavior:"smooth"});
  }
  return <section className="rail" id="reels" aria-label="Video briefs">
    <div className="strip-title">
      <Clapperboard size={24}/><h2>10-Second Reels</h2>
      <div className="ml-auto flex gap-2">
        <button aria-label="Scroll reels left" onClick={()=>slide(-1)}><ChevronLeft size={18}/></button>
        <button aria-label="Scroll reels right" onClick={()=>slide(1)}><ChevronRight size={18}/></button>
      </div>
    </div>
    <div className="reel-row" ref={rail}>
      {stories.map(story=><ReelButton key={story.slug} article={story} playlist={stories} variant="tile"/>)}
    </div>
  </section>;
}
