import { BlogSection, type BlogPost } from "@/components/sections/blog-section"

const posts: BlogPost[] = [
  {
    id: "long",
    title: "A field guide to reading traces from agents that call other agents, with the seven shapes a stuck run takes and how to tell them apart before the budget runs out",
    excerpt: "Long titles wrap and stay readable.",
    category: "Engineering",
    date: "2026-10-05",
    minutes: 24,
    href: "#long",
    author: { name: "Oluwaseun Adebayo-Featherstonehaugh", role: "Platform engineering and reliability" },
  },
  { id: "short", title: "On logs", excerpt: "Keep them.", category: "Engineering", date: "2026-09-22", minutes: 1, href: "#short" },
  { id: "word", title: "pneumonoultramicroscopicsilicovolcanoconiosis_tokenizer_test.py", excerpt: "One file name with no spaces in it, and what it did to our tokenizer.", category: "Research", date: "2026-09-02", minutes: 6, href: "#word" },
]

export default function BlogSectionExtremes() {
  return (
    <div className="mx-auto w-full max-w-[480px]">
      <BlogSection eyebrow={null} title="Every length of title." description={null} posts={posts} />
    </div>
  )
}
