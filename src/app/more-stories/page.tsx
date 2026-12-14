import { permanentRedirect } from "next/navigation";

export default function MoreStoriesPage() {
  permanentRedirect("/latest");
}