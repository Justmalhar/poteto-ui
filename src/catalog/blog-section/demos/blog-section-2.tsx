import { BlogSection, BLOG_POSTS } from "@/components/sections/blog-section"

export default function BlogSectionPlain() {
  return <BlogSection eyebrow="From the blog" title="Read next." description={null} posts={BLOG_POSTS.slice(1, 4)} featured={null} filters={false} />
}
