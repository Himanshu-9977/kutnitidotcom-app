import Link from "next/link";
import { CirclePlay } from "lucide-react";
import { getCategories } from "@/lib/strapi";
import { AuthMenu } from "@/components/auth/user-menu";
import { KutnitiLogo } from "@/components/brand/kutniti-logo";
import { Search } from "@/components/shared/search";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { MobileNav } from "./mobile-nav";
import { mergeCategoryList } from "@/lib/category-groups";

const desks = ["Nepal","Politics","Economy","Business","International","Technology","Sports"]
  .map(name=>({name,slug:name.toLowerCase()}));

export async function SiteHeader() {
  const cms = await getCategories().catch(()=>null);
  const sections = mergeCategoryList([...desks,...(cms?.data || []).map(({name,slug})=>({name,slug}))]);
  const date = new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Kathmandu", weekday:"long",month:"long",day:"numeric",year:"numeric"}).format(new Date());
  return <header className="paper mast">
    <div className="mast-row">
      <div className="mast-left">
        <MobileNav categories={sections}/><Search/>
        <div className="edition"><strong>{date}</strong><span>Kathmandu, Nepal</span></div>
      </div>
      <Link href="/" className="nameplate" aria-label="Kutniti home">
        <KutnitiLogo className="brand-seal"/>KUTNITI
      </Link>
      <div className="mast-right">
        <ThemeToggle/><AuthMenu/>
      </div>
    </div>
    <nav aria-label="Primary sections">
      <Link href="/">Home</Link>
      {desks.map(d=><Link prefetch={false} key={d.slug} href={"/category/"+d.slug}>{d.name}</Link>)}
      <Link className="watch-link" href="/#reels"><CirclePlay size={16}/>Reels</Link>
    </nav>
  </header>;
}
