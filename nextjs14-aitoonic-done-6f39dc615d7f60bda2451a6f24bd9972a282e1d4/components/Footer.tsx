'use client'

import Link from 'next/link'
import Image from 'next/image'

export default function Footer() {
  return (
    <footer className="bg-muted text-muted-foreground border-t border-border">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="col-span-1 lg:col-span-1">
            <Link href="/" className="inline-block mb-4">
              <Image
                src="https://i.ibb.co/FbvWV1M7/aitoonic-logo-white-ss.webp"
                alt="Aitoonic"
                width={180}
                height={45}
                className="h-10 w-auto"
                onError={(e) => {
                  try {
                    // @ts-ignore
                    e.currentTarget.src = 'https://i.ibb.co/KjStWPgL/aitoonic-fevicon-2.webp'
                  } catch { }
                }}
              />
            </Link>
            <p className="mb-4 text-sm leading-relaxed">
              Discover the best AI tools and platforms to enhance your productivity and business.
              From chatbots to analytics, find the perfect AI solution for your needs.
            </p>
          </div>

          {/* Discover */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-foreground">Discover</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-foreground transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-foreground transition-colors">
                  Categories
                </Link>
              </li>
              <li>
                <Link href="/ai-tools-directory" className="hover:text-foreground transition-colors">
                  AI Tools Directory
                </Link>
              </li>
              <li>
                <Link href="/ai-agent" className="hover:text-foreground transition-colors">
                  AI Agents
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-foreground transition-colors">
                  Compare
                </Link>
              </li>
            </ul>
          </div>

          {/* Community */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-foreground">Community</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/submit-ai" className="hover:text-foreground transition-colors">
                  Submit Your AI
                </Link>
              </li>
              <li>
                <Link href="/submit-gpt" className="hover:text-foreground transition-colors">
                  Submit GPT
                </Link>
              </li>
              <li>
                <Link href="/update-ai" className="hover:text-foreground transition-colors">
                  Update AI
                </Link>
              </li>
              <li>
                <Link href="/guest-posts" className="hover:text-foreground transition-colors">
                  Guest Posts
                </Link>
              </li>
              <li>
                <Link href="/advertise" className="hover:text-foreground transition-colors">
                  Advertise
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-foreground">Company</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/about" className="hover:text-foreground transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-foreground transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-foreground transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-foreground transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="hover:text-foreground transition-colors">
                  Affiliate Disclaimer
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom section */}
        <div className="mt-12 border-t border-border pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-muted-foreground text-sm text-center md:text-left">
              &copy; {new Date().getFullYear()} Aitoonic. All rights reserved.
            </p>
            <p className="text-muted-foreground text-sm text-center md:text-right">
              Discover the best AI tools for your business
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
