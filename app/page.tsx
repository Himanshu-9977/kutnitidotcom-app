import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { getHomepageArticles, getFeaturedArticles, toArticleMeta } from "@/lib/strapi";
import { rssNews } from "@/lib/rss-news";
import type { ArticleMeta } from "@/lib/types/strapi";
import { ReelButton, ReelRail } from "@/components/reels";

export const revalidate = 120;

function Source({story}:{story:ArticleMeta}) {
  return <span className="byline">
    {story.reel?.sourceUrl ? <a href={story.reel.sourceUrl} target="_blank" rel="noreferrer">{story.reel.source} <ArrowUpRight size={12}/></a> : story.authorName}
    <time dateTime={story.publishedAt}>{new Date(story.publishedAt).toLocaleDateString("en-US",{month:"short",day:"numeric",timeZone:"Asia/Kathmandu"})}</time>
  </span>;
}

function Story({story,compact=false}:{story:ArticleMeta;compact?:boolean}) {
  return <article className={compact?"side-story":"desk-story"}>
    <div>
      <Link className="topic" prefetch={false} href={"/category/"+story.categorySlug}>{story.categoryName}</Link>
      <h3><Link href={"/"+story.slug} prefetch={false}>{story.title}</Link></h3>
      {!compact && <p>{story.excerpt}</p>}
      <Source story={story}/>
    </div>
    <ReelButton article={story} variant="thumb"/>
  </article>;
}

export default async function HomePage(){
  const results = await Promise.allSettled([getHomepageArticles(), getFeaturedArticles()]);
  const cms = results.flatMap(r=>r.status==="fulfilled" ? r.value.data.map(toArticleMeta) : []);
  const front = [...new Map([...cms,...rssNews].map(story=>[story.slug,story])).values()]
    .sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt));
  const [lead,...rest] = front;
  const photo = lead.coverUrl || "/kutniti-logo-circle.png";
  const reels = [...rest.slice(3,4),lead,...rest.slice(2,3),...rest.slice(0,2),...rest.slice(4)];
  return <div className="paper front">
    <section className="front-top">
      <article className="lead">
        <div className="lead-copy">
          <div className="topic lead-topic"><Link href={"/category/"+lead.categorySlug}>{lead.categoryName}</Link> <span/> Top story</div>
          <h1><Link href={"/"+lead.slug} prefetch={false}>{lead.title}</Link></h1>
          <p>{lead.excerpt}</p>
          <Source story={lead}/>
          <Link className="read-link" href={"/"+lead.slug} prefetch={false}>Read full story <ArrowRight size={16}/></Link>
        </div>
        <figure>
          <div className="lead-media">
            <Link href={"/"+lead.slug} aria-label={lead.title} prefetch={false}>
              <Image priority src={photo} alt={lead.coverAlt || ""} fill sizes="(max-width:760px) 100vw, 44vw" className="object-cover"/>
            </Link>
            <ReelButton article={lead} variant="badge"/>
          </div>
          {lead.reel && <figcaption>{lead.coverAlt} · <a href={lead.reel.credit.link} target="_blank" rel="noreferrer">{lead.reel.credit.name}</a> / <a href={lead.reel.credit.terms} target="_blank" rel="noreferrer">{lead.reel.credit.license}</a></figcaption>}
        </figure>
      </article>
      <aside id="latest"><h2><i/>Latest News</h2>
        {rest.slice(0,3).map(story=><Story story={story} key={story.slug} compact/>)}
      </aside>
    </section>
    <ReelRail stories={reels}/>
    <section id="briefing" className="more-news">
      <h2>More from Kutniti</h2>
      <div>{rest.slice(3).map(story=><Story key={story.slug} story={story}/>)}</div>
    </section>
  </div>;
}
