import { Metadata } from 'next'
import HomeClient from './HomeClient'
import { getCategories, getToolsCount, getRandomTools, getAllComparisons } from '@/lib/api'
import { getCanonicalUrl, defaultRobots } from '@/lib/seo/canonical'
import { generateHomePageJsonLd } from '@/lib/seo/structured-data'
import { sanitizeJsonLd } from '@/lib/sanitize-jsonld'

export const revalidate = 3600 // Revalidate data every hour

export async function generateMetadata(): Promise<Metadata> {
  try {
    const [categories, toolsCount] = await Promise.all([
      getCategories(),
      getToolsCount()
    ]);

    const brand = 'Aitoonic'
    const cats = categories.length
    const title = `${brand} – ${toolsCount}+ AI tools across ${cats}+ categories`
    const description = `Discover ${toolsCount}+ AI tools in ${cats}+ categories. Compare, filter, and find the best AI tools at ${brand}.`

    const homeJsonLd = generateHomePageJsonLd(categories.length, toolsCount);

    return {
      title,
      description,
      keywords: 'AI tools, artificial intelligence, machine learning, AI platforms, AI directory',
      openGraph: {
        title,
        description,
        type: 'website',
        siteName: brand,
        locale: 'en_US',
      },
      twitter: {
        card: 'summary_large_image',
        site: '@aitoonic',
      },
      robots: defaultRobots,
      alternates: {
        canonical: getCanonicalUrl()
      },
      other: {
        'json-ld': JSON.stringify(homeJsonLd)
      }
    }
  } catch (error) {
    console.error('Error generating homepage metadata:', error);
    const fallbackTitle = 'Aitoonic - Discover the Best AI Tools'
    const fallbackDescription = 'Explore and discover the best AI tools and platforms. Find the perfect AI solution for your needs.'
    return {
      title: fallbackTitle,
      description: fallbackDescription,
    }
  }
}

export default async function HomePage() {
  const [categories, toolsCount, randomTools, comparisons] = await Promise.all([
    getCategories(),
    getToolsCount(),
    getRandomTools(35),
    getAllComparisons(35)
  ])

  const homeJsonLd = generateHomePageJsonLd(categories.length, toolsCount)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={sanitizeJsonLd(homeJsonLd)}
      />
      {/* SSR Hero for better LCP */}
      {/* SSR Hero for better LCP */}
      <div className="relative overflow-hidden bg-background">
        {/* Premium Gradient Background */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-gradient-to-b from-primary/20 via-primary/5 to-transparent opacity-60 blur-3xl" />
        </div>

        <div className="container relative z-10 pt-20 pb-12 text-center">
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium text-primary mb-6 backdrop-blur-sm">
            <span>✨ Discover {toolsCount}+ AI Tools</span>
          </div>

          <h1 className="text-4xl font-extrabold text-foreground sm:text-6xl sm:tracking-tight lg:text-7xl mb-6 bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
            Discover the Best <br className="hidden sm:block" />
            <span className="text-primary">AI Tools</span> & Agents
          </h1>

          <p className="max-w-2xl mx-auto text-xl text-muted-foreground mb-10 leading-relaxed">
            Find the perfect AI solution for your needs from our curated collection.
            Compare features, pricing, and reviews.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="/submit-ai"
              className="inline-flex items-center justify-center px-8 py-4 text-base font-medium rounded-full text-primary-foreground bg-primary hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 hover:shadow-primary/40"
            >
              Submit Your Tool
              <svg className="ml-2 -mr-1 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </a>
            <a
              href="/categories"
              className="inline-flex items-center justify-center px-8 py-4 text-base font-medium rounded-full text-foreground bg-card border border-border hover:bg-accent hover:text-accent-foreground transition-all"
            >
              Browse Categories
            </a>
          </div>
        </div>
      </div>
      <HomeClient
        showHero={false}
        initialRandomTools={randomTools}
        initialComparisons={comparisons}
      />
    </>
  )
}
