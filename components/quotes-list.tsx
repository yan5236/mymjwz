"use client"

import { useState, useEffect, useRef, useCallback, Fragment } from "react"
import { QuoteCard } from "@/components/quote-card"
import { Button } from "@/components/ui/button"
import { Grid, List, Loader2 } from "lucide-react"
import type { Quote } from "@/lib/quotes-data"

interface QuotesListProps {
  quotes: Quote[]
  searchTerm: string
  selectedCategory: string
}

const ITEMS_PER_PAGE = 20

export function QuotesList({ quotes, searchTerm, selectedCategory }: QuotesListProps) {
  const [viewMode, setViewMode] = useState<"grid" | "list">("list")
  const [displayedQuotes, setDisplayedQuotes] = useState<Quote[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const observerRef = useRef<IntersectionObserver | null>(null)
  const loadMoreRef = useRef<HTMLDivElement | null>(null)

  // 重置分页当搜索条件改变
  useEffect(() => {
    setCurrentPage(1)
    setDisplayedQuotes(quotes.slice(0, ITEMS_PER_PAGE))
  }, [quotes, searchTerm, selectedCategory])

  // 加载更多数据
  const loadMore = useCallback(() => {
    if (isLoading) return

    const nextPage = currentPage + 1
    const startIndex = 0
    const endIndex = nextPage * ITEMS_PER_PAGE
    const newQuotes = quotes.slice(startIndex, endIndex)

    setIsLoading(true)

    // 模拟加载延迟，提供更好的用户体验
    setTimeout(() => {
      setDisplayedQuotes(newQuotes)
      setCurrentPage(nextPage)
      setIsLoading(false)
    }, 300)
  }, [quotes, currentPage, isLoading])

  // 设置 IntersectionObserver 监听滚动到底部
  useEffect(() => {
    if (!loadMoreRef.current || quotes.length <= displayedQuotes.length) return

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoading) {
          loadMore()
        }
      },
      {
        rootMargin: '100px'
      }
    )

    observerRef.current.observe(loadMoreRef.current)

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect()
      }
    }
  }, [loadMore, isLoading, quotes.length, displayedQuotes.length])

  const hasMore = displayedQuotes.length < quotes.length
  const showLoadMore = hasMore && !isLoading

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {quotes.length > 0 ? (
            <>
              找到 <span className="font-medium text-foreground">{quotes.length}</span> 条名言名句
              {displayedQuotes.length < quotes.length && (
                <span className="ml-2 text-xs">
                  (显示 {displayedQuotes.length} / {quotes.length})
                </span>
              )}
            </>
          ) : (
            <>未找到匹配的名言名句</>
          )}
        </p>

        {quotes.length > 0 && (
          <div className="hidden md:flex items-center gap-2">
            <Button
              variant={viewMode === "list" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("list")}
              className="h-8 w-8 p-0"
            >
              <List className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "grid" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("grid")}
              className="h-8 w-8 p-0"
            >
              <Grid className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {quotes.length > 0 ? (
        <Fragment>
          <div
            className={
              viewMode === "grid"
                ? "grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                : "grid gap-6 md:grid-cols-2 lg:grid-cols-1"
            }
          >
            {displayedQuotes.map((quote, index) => (
              <div
                key={quote.id}
                className="animate-in fade-in slide-in-from-bottom-4"
                style={{ animationDelay: `${index * 100}ms`, animationFillMode: "both" }}
              >
                <QuoteCard quote={quote} />
              </div>
            ))}
          </div>

          {hasMore && (
            <div ref={loadMoreRef} className="py-8 text-center">
              {isLoading && (
                <div className="flex items-center justify-center gap-2 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>加载中...</span>
                </div>
              )}
            </div>
          )}

          {showLoadMore && (
            <div className="text-center pt-4">
              <Button
                onClick={loadMore}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                加载更多
              </Button>
            </div>
          )}
        </Fragment>
      ) : (
        <div className="text-center py-12 space-y-4 animate-in fade-in slide-in-from-bottom-4">
          <div className="text-6xl">📚</div>
          <h3 className="text-lg font-medium text-foreground">暂无匹配结果</h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            {searchTerm || selectedCategory !== "全部" ? "尝试调整搜索条件或选择其他分类" : "暂时没有名言名句数据"}
          </p>
        </div>
      )}
    </div>
  )
}
