import { permanentRedirect } from "next/navigation";
import { DEV_BLOG_AUTHOR } from "@/lib/editorial";

export default function AuthorIndexPage() {
  permanentRedirect(DEV_BLOG_AUTHOR.slug);
}
