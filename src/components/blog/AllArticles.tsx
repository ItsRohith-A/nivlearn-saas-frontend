import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { fetchFromBackend } from "@/lib/apiProxy";

interface Article {
    slug: string;
    title?: string;
}

async function getArticles(): Promise<Article[]> {
    try {
        const res = await fetchFromBackend("/sitemap", {
            queryParams: new URLSearchParams({ select: "blog" }),
            next: { revalidate: 3600, tags: ["blogs"] },
        });
        if (!res.ok) return [];
        return (await res.json())?.data ?? [];
    } catch (error) {
        console.error("Error fetching the article list:", error);
        return [];
    }
}

/**
 * A link to every article, in the page's HTML. The listing above loads its cards a few at a
 * time in the browser, so without this list search engines find no link to most articles.
 */
export default async function AllArticles() {
    const articles = (await getArticles())
        .filter((article) => article.slug && article.title)
        .sort((a, b) => a.title!.trim().localeCompare(b.title!.trim(), "en"));
    if (!articles.length) return null;

    return (
        <section className="mt-12">
            <details className="group rounded-2xl border border-slate-200 bg-white text-slate-900">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 md:p-6 [&::-webkit-details-marker]:hidden">
                    <h2 className="text-lg font-bold md:text-xl">All articles ({articles.length})</h2>
                    <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <ul className="gap-x-8 border-t border-slate-200 p-5 text-sm sm:columns-2 md:p-6 lg:columns-3">
                    {articles.map((article) => (
                        <li key={article.slug} className="mb-3 break-inside-avoid">
                            {/* No prefetch: opening the list would otherwise request every page */}
                            <Link href={`/blog/${article.slug}`} prefetch={false} className="text-slate-600 transition-colors hover:text-slate-900 hover:underline">
                                {article.title}
                            </Link>
                        </li>
                    ))}
                </ul>
            </details>
        </section>
    );
}
