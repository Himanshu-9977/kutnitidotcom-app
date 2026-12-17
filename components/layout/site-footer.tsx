import Link from "next/link";
import { KutnitiLogo } from "@/components/brand/kutniti-logo";

export function SiteFooter(){
  return <footer className="paper colophon">
    <Link href="/" className="flex items-center gap-2 font-serif text-2xl font-bold"><KutnitiLogo className="size-10"/>KUTNITI</Link>
    <Link href="/about">About us</Link>
    <Link href="/contact">Contact & corrections</Link>
    <Link href="/#reels">Video briefs</Link>
    <a href="mailto:newsroom@kutniti.com">newsroom@kutniti.com</a>
    <small>© {new Date().getFullYear()} Kutniti · Kathmandu, Nepal</small>
  </footer>;
}
