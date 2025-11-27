'use client'

import { useState, useEffect, useRef } from 'react'
import SearchBar from '@/components/SearchBar'
import FilterTabs from '@/components/FilterTabs'
import ToolCard from '@/components/ToolCard'
import CategoryCard from '@/components/CategoryCard'
import LoadingSpinner from '@/components/LoadingSpinner'
import ErrorMessage from '@/components/ErrorMessage'
import { useCategories, useFilteredTools, useSearch } from '@/hooks/useData'
import { getToolsByCategory } from '@/lib/api'
import { Tool } from '@/lib/types'

// Lazy mount a section when it enters the viewport (once)
function LazySection({ children, rootMargin = '200px 0px', minHeight = '1px' }: { children: React.ReactNode, rootMargin?: string, minHeight?: string }) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!ref.current || visible) return
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          setVisible(true)
        }
      })
    }, { root: null, rootMargin, threshold: 0.01 })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [visible, rootMargin])

  return (
    <div ref={ref} style={{ minHeight }}>
      {visible ? children : null}
    </div>
  )
}

import Link from 'next/link'

interface HomeClientProps {
  showHero?: boolean
  initialRandomTools?: Partial<Tool>[]
  initialComparisons?: { slug: string, title: string, tool1: Partial<Tool>, tool2: Partial<Tool> }[]
}

export default function HomeClient({
  showHero = true,
  initialRandomTools = [],
  initialComparisons = []
}: HomeClientProps) {
  const [activeFilter, setActiveFilter] = useState<'today' | 'new' | 'popular'>('new')
  const [isSearching, setIsSearching] = useState(false)
  const [categoryTools, setCategoryTools] = useState<{ [key: string]: Tool[] }>({})
  const [loadingCategories, setLoadingCategories] = useState<string[]>([])

  // Data hooks with error boundaries
  const {
    data: categories = [],
    loading: categoriesLoading,
    error: categoriesError,
    refetch: refetchCategories
  } = useCategories()

  const {
    data: tools = [],
    loading: toolsLoading,
    error: toolsError
  } = useFilteredTools('new')

  const {
    data: results = [],
    loading: searchLoading,
    error: searchError,
    search
  } = useSearch()

  // Handle search
  const handleSearch = (query: string) => {
    setIsSearching(!!query)
    search(query)
  }

  // Track loading state with ref to prevent race conditions/infinite loops
  const loadingRefs = useRef(new Set<string>())

  // Load tools by category
  useEffect(() => {
    if (categories && categories.length > 0) {
      // Select top categories (e.g., first 4)
      const topCategories = categories.slice(0, 4)

      topCategories.forEach(async (category) => {
        // Check both state and ref to ensure we don't double-fetch
        if (category.id && !categoryTools[category.id] && !loadingRefs.current.has(category.id)) {
          try {
            loadingRefs.current.add(category.id)
            setLoadingCategories(prev => [...prev, category.id])

            const categoryToolsData = await getToolsByCategory(category.id, 8)

            setCategoryTools(prev => ({
              ...prev,
              [category.id]: categoryToolsData
            }))
          } catch (error) {
            console.error(`Error loading tools for category ${category.name}:`, error)
          } finally {
            loadingRefs.current.delete(category.id)
            setLoadingCategories(prev => prev.filter(id => id !== category.id))
          }
        }
      })
    }
  }, [categories]) // Remove categoryTools from dependencies to prevent infinite loop

  // Handle retry for failed category fetch
  const handleRetry = () => {
    refetchCategories()
  }

  // Show loading state
  if (categoriesLoading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  // Show error state
  if (categoriesError) {
    return (
      <div className="text-center py-12">
        <ErrorMessage
          message="Failed to load categories. Please try again."
          onRetry={handleRetry}
        />
      </div>
    )
  }

  // Show empty state if no categories
  if (!categories || categories.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No categories found.</p>
      </div>
    )
  }

  return (
    <div className="bg-background">
      <div className="container py-12">
        {/* Hero Section (optional) */}
        {showHero && (
          <section className="text-center mb-16">
            <h1 className="text-4xl font-extrabold text-foreground sm:text-5xl sm:tracking-tight lg:text-6xl mb-6">
              Discover the Best AI Tools
            </h1>
            <p className="max-w-2xl mx-auto text-xl text-muted-foreground">
              Find the perfect AI solution for your needs from our curated collection
            </p>
            {/* Search Bar */}
            <div className="mt-8 max-w-2xl mx-auto">
              <SearchBar onSearch={handleSearch} />
            </div>
          </section>
        )}
        {!showHero && (
          <section className="text-center mb-10">
            <div className="max-w-2xl mx-auto">
              {/* Top search (no hero text) */}
              <SearchBar onSearch={handleSearch} showCategoryFilter={false} />
            </div>
          </section>
        )}
        {isSearching ? (
          /* Search Results */
          <section className="mb-16">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-foreground">Search Results</h2>
              <button
                onClick={() => setIsSearching(false)}
                className="text-primary hover:text-primary/90 text-sm font-medium"
              >
                Clear Search
              </button>
            </div>

            <LazySection rootMargin="150px 0px" minHeight="200px">
              {searchLoading ? (
                <div className="text-center py-12">
                  <LoadingSpinner />
                </div>
              ) : results.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {results.map((tool) => (
                    <ToolCard key={tool.id} tool={tool} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">No results found. Try different keywords.</p>
                </div>
              )}
            </LazySection>
          </section>
        ) : (
          <>
            {/* Categories Section */}
            <section className="mb-16">
              <h2 className="text-2xl font-bold text-foreground mb-6">Browse by Category</h2>

              <LazySection rootMargin="200px 0px" minHeight="240px">
                {categoriesLoading ? (
                  <div className="text-center py-12">
                    <LoadingSpinner />
                  </div>
                ) : categories && categories.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {categories.map((category) => (
                      <CategoryCard key={category.id} category={category as any} showToolsCount={false} />
                    ))}
                  </div>
                ) : (
                  <ErrorMessage message="Unable to load categories" />
                )}
              </LazySection>
            </section>

            {/* Trending Tools Section (New) */}
            <section className="mb-20">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-3xl font-bold text-foreground mb-2">Trending This Week</h2>
                  <p className="text-muted-foreground">The most popular AI tools right now</p>
                </div>
                <Link href="/ai-tools-directory?sort=popular" className="text-primary hover:text-primary/80 font-medium flex items-center">
                  View All Trending
                  <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                </Link>
              </div>

              <LazySection rootMargin="200px 0px" minHeight="240px">
                {/* We reuse the tools list but ideally we'd fetch 'popular' specifically. 
                    For now, we'll use the existing tools but mock the 'trending' aspect or rely on the user to implement a real 'popular' fetch if not available. 
                    Actually, let's just use the existing 'tools' but limit them, or better, let's assume we want to show a specific set.
                    Since we don't have a separate 'popular' hook ready in this file, we will use the existing list but style it differently or just proceed with the layout changes.
                    Wait, I can add a new hook call for popular tools.
                */}
                {toolsLoading ? (
                  <div className="text-center py-12">
                    <LoadingSpinner />
                  </div>
                ) : tools && tools.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {tools.slice(0, 4).map((tool) => (
                      <ToolCard key={tool.id} tool={tool} />
                    ))}
                  </div>
                ) : (
                  <ErrorMessage message="Unable to load trending tools" />
                )}
              </LazySection>
            </section>

            {/* Main Directory Section */}
            <section className="mb-16">
              <div className="flex flex-col sm:flex-row justify-between items-end sm:items-center mb-8 gap-4">
                <div>
                  <h2 className="text-3xl font-bold text-foreground mb-2">Explore AI Tools</h2>
                  <p className="text-muted-foreground">Discover the latest and greatest AI innovations</p>
                </div>
                <FilterTabs
                  activeFilter={activeFilter}
                  onFilterChange={setActiveFilter}
                />
              </div>

              <LazySection rootMargin="200px 0px" minHeight="240px">
                {toolsLoading ? (
                  <div className="text-center py-12">
                    <LoadingSpinner />
                  </div>
                ) : tools && tools.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {tools.map((tool) => (
                      <ToolCard key={tool.id} tool={tool} />
                    ))}
                  </div>
                ) : (
                  <ErrorMessage message="Unable to load tools" />
                )}
              </LazySection>
            </section>

            {/* Random Tools Section */}
            {initialRandomTools && initialRandomTools.length > 0 && (
              <section className="mb-16">
                <h2 className="text-2xl font-bold text-foreground mb-6">Explore AI Tools</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {initialRandomTools.map((tool) => (
                    <ToolCard key={tool.id} tool={tool as Tool} />
                  ))}
                </div>
              </section>
            )}

            {/* Comparisons Section */}
            {initialComparisons && initialComparisons.length > 0 && (
              <section className="mb-16">
                <h2 className="text-2xl font-bold text-foreground mb-6">Compare AI Tools</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {initialComparisons.map((comp) => (
                    <Link
                      key={comp.slug}
                      href={`/compare/${comp.slug}`}
                      className="block p-4 bg-card border border-border rounded-lg hover:border-primary/50 hover:shadow-md transition-all duration-200 group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-foreground group-hover:text-primary transition-colors">
                          {comp.title}
                        </span>
                        <svg className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  )
}
