          <div className="relative max-w-xl">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" />

            <input
              type="text"
              placeholder="Search kits, bundles and products..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#191919] py-3.5 pl-12 pr-4 text-sm text-white outline-none transition-colors placeholder:text-gray-500 focus:border-primary"
            />
          </div>
        </div>

        {/* Store layout: category sidebar + product grid */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-8">
          {categories && categories.categories.length > 0 && (
            <aside className="rounded-2xl border border-white/10 bg-[#151515] p-3 lg:sticky lg:top-6">
              <div className="flex items-center gap-2 border-b border-white/10 px-3 pb-3 pt-2">
                <Filter className="h-4 w-4 text-primary" />
                <h2 className="text-xs font-extrabold uppercase tracking-[0.16em] text-white">
                  Categories
                </h2>
              </div>

              <div className="mt-3 flex gap-2 overflow-x-auto pb-1 scrollbar-hide lg:flex-col lg:overflow-visible">
                {visibleCategories.map(renderCategoryButton)}
              </div>

              {selectedCategory !== null && (
                <button
                  onClick={() => setSelectedCategory(null)}
                  className="mt-3 w-full border-t border-white/10 px-3 pt-3 text-left text-xs font-semibold text-primary transition-colors hover:text-[#f0c477]"
                >
                  Clear category filter
                </button>
              )}
            </aside>
          )}

          {/* Product results */}
          <section className="min-w-0">
            <div className="mb-5 flex items-center justify-end">
              {!isLoading && !productsError && (
                <span className="rounded-full border border-white/10 bg-[#191919] px-3 py-1.5 text-xs text-gray-400">
                  {filteredProducts.length} products
                </span>
              )}
            </div>

            {isLoading && allProducts.length === 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {[...Array(8)].map((_, index) => (
                  <div
                    key={index}
                    className="h-96 animate-pulse rounded-xl border border-white/10 bg-[#191919]"
                  />
                ))}
              </div>
            ) : productsError ? (
              <div className="flex flex-col gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-red-400">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5" />
                  <p className="font-semibold">Could not load products.</p>
                </div>

                <button
                  onClick={() => refetch()}
                  className="inline-flex w-fit items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm transition-colors hover:border-primary"
                >
                  <RefreshCcw className="h-4 w-4" />
                  Retry
                </button>
              </div>
            ) : filteredProducts.length > 0 ? (
              <>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      hideFeaturedBadge
                    />
                  ))}
                </div>

                {hasMore && (
                  <div
                    ref={observerTarget}
                    className="flex justify-center py-10"
                  >
                    <Loader2 className="h-7 w-7 animate-spin text-primary" />
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-[#191919] py-20 text-center">
                <Package className="mx-auto mb-4 h-14 w-14 text-gray-600" />

                <p className="mb-4 text-lg font-semibold text-white">
                  {searchQuery
                    ? `No products found matching "${searchQuery}"`
                    : 'No products found in this category'}
                </p>

                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory(null);
                  }}
                  className="rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-black transition-colors hover:bg-[#f0c477]"
                >
                  Show all products
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
