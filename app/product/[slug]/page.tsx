    const key = field.marker || field.id.toString();
    setCustomFields((prev) => {
      const newState = {
        ...prev,
        [key]: value,
      };
      
      // If this is a checkbox being unchecked, clear all child fields
      if (field.type === 'checkbox' && !value && product?.custom_fields) {
        product.custom_fields.forEach((childField) => {
          if (childField.parent?.customFieldId === field.id) {
            delete newState[childField.marker || childField.id.toString()];
          }
        });
      }
      
      return newState;
    });
  };

  // Check if a custom field should be visible based on its parent checkbox state
  const isFieldVisible = (field: CustomField): boolean => {
    if (!field.parent) return true;
    // Parent is always a checkbox - check if it's checked
    // Find the parent field to get its marker
    const parentField = product?.custom_fields?.find(f => f.id === field.parent?.customFieldId);
    const parentKey = parentField?.marker || field.parent.customFieldId.toString();
    return !!customFields[parentKey];
  };

  const calculateTotalPrice = () => {
    // For donation products, the donation amount is the total price
    if (product?.donation && donationAmount) {
      return donationAmount;
    }

    let total = product?.price || 0;
    
    if (product?.custom_fields) {
      product.custom_fields.forEach((field) => {
        // Only count visible fields (parent checkbox is checked or no parent)
        if (!isFieldVisible(field)) return;
        
        const key = field.marker || field.id.toString();
        const value = customFields[key];
        
        if (field.type === 'checkbox' && value) {
          total += field.price || 0;
        } else if ((field.type === 'select' || field.type === 'selection' || field.type === 'dropdown' || field.type === 'choice') && value && field.options) {
          const selectedOption = field.options.find((opt) => opt.id.toString() === value.toString());
          if (selectedOption) {
            total += selectedOption.price || 0;
          }
        } else if (field.type === 'number' || field.type === 'range') {
          total += calculateNumberRangeCharge(field, value);
        }
      });
    }
    
    return total * quantity;
  };

  // Calculate the "then" price for subscriptions with non-recurring discount
  const calculateThenPrice = () => {
    let total = product?.old_price || product?.price || 0;
    
    if (product?.custom_fields) {
      product.custom_fields.forEach((field) => {
        // Only count visible fields (parent checkbox is checked or no parent)
        if (!isFieldVisible(field)) return;
        
        const key = field.marker || field.id.toString();
        const value = customFields[key];
        
        if (field.type === 'checkbox' && value) {
          total += field.price || 0;
        } else if ((field.type === 'select' || field.type === 'selection' || field.type === 'dropdown' || field.type === 'choice') && value && field.options) {
          const selectedOption = field.options.find((opt) => opt.id.toString() === value.toString());
          if (selectedOption) {
            total += selectedOption.price || 0;
          }
        } else if (field.type === 'number' || field.type === 'range') {
          total += calculateNumberRangeCharge(field, value);
        }
      });
    }
    
    return total * quantity;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="h-96 rounded-xl bg-card border border-border animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen py-12">
        <div className="container mx-auto px-4">
          <div className="text-center py-20">
            <X className="w-16 h-16 text-muted mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-2">Product Not Found</h1>
            <p className="text-muted mb-8">The product you're looking for doesn't exist.</p>
            <Link href="/shop">
              <button className="px-6 py-3 rounded-lg bg-primary text-background font-semibold cursor-pointer">
                Back to Shop
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }
                              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" fill="#FF0000"/>
                            </svg>
                          </div>
                        </>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details */}
            <div className="flex flex-col">
              <h1 className="text-4xl font-bold mb-4">{product.name}</h1>

              <div className="flex items-baseline gap-4 mb-6">
                <span className="text-5xl font-bold text-primary">
                  {calculateTotalPrice() > 0 ? formatGBP(calculateTotalPrice()) : 'Free'}
                </span>
                {/* For subscriptions with non-recurring discount, show "then original price / period" */}
                {product.subscription && product.recurring_discount === false && product.old_price && product.old_price > product.price ? (
                  <>
                    <span className="text-lg text-muted">then</span>
                    <span className="text-2xl text-muted">
                      {formatGBP(calculateThenPrice())}
                    </span>
                    {product.period_num && product.period_num > 0 && product.duration_periodicity ? (
                      <span className="text-lg text-muted">
                        / {product.period_num > 1 ? `${product.period_num} ` : ''}{product.duration_periodicity}
                        {product.period_num > 1 ? 's' : ''}
                      </span>
                    ) : null}
                  </>
                ) : (
                  <>
                    {/* Normal subscription period display */}
                    {product.subscription && product.period_num && product.period_num > 0 && product.duration_periodicity ? (
                      <span className="text-lg text-muted">
                        / {product.period_num > 1 ? `${product.period_num} ` : ''}{product.duration_periodicity}
                        {product.period_num > 1 ? 's' : ''}
                      </span>
                    ) : null}
                    {/* Show old price strikethrough for recurring discounts or non-subscriptions */}
                    {product.old_price && product.old_price > product.price && product.price > 0 ? (
                      <span className="text-2xl text-muted line-through">
                        {formatGBP(product.old_price * quantity)}
                      </span>
                    ) : null}
                  </>
                )}
                {product.custom_fields && product.custom_fields.length > 0 && product.price > 0 ? (
                  <span className="text-sm text-muted">
                    (Base: {formatGBP(product.price * quantity)})
                  </span>
                ) : null}
              </div>

              {product.subscription ? (
                <div className="mb-6 p-4 rounded-lg bg-secondary/10 border border-secondary/20">
                  <p className="text-sm">
                    <span className="font-semibold">Subscription:</span> Renews every{' '}
                    {product.period_num && product.period_num > 1 ? `${product.period_num} ` : ''}{product.duration_periodicity}
                    {product.period_num && product.period_num > 1 ? 's' : ''}
                  </p>
                  {product.trial ? (
                    <p className="text-sm mt-2">
                      <span className="font-semibold text-primary">Free Trial:</span> Included
                    </p>
                  ) : null}
                </div>
              ) : null}

              {product.description && (
                <div className="mb-6">
                  <h2 className="text-lg font-semibold mb-2">Description</h2>
                  <div 
                    className="text-white leading-relaxed prose prose-invert max-w-none"
                    dangerouslySetInnerHTML={{ __html: product.description }}
                  />
                </div>
              )}

              {/* Donation Input */}
              {product?.donation && (
                <div className="mb-6 space-y-2">
                  <h2 className="text-lg font-semibold">
                    Donation Amount {product?.min_donation && `(Minimum: ${formatGBP(product.min_donation)})`}
                  </h2>
                  <input
                    type="number"
                    min={product?.min_donation || 0}
                    step="0.01"
                    value={donationAmount ?? ''}
                    onChange={(e) => setDonationAmount(e.target.value ? Number(e.target.value) : undefined)}
                    placeholder={`Enter donation amount${product?.min_donation ? ` (minimum ${formatGBP(product.min_donation)})` : ''}`}
                    className="w-full px-4 py-3 rounded-lg bg-card border border-border focus:border-primary outline-none transition-colors"
                  />
                </div>
              )}

              {/* Server Selection */}
              {product.server_choice && product.server_options && product.server_options.length > 0 && (
                <div className="mb-6 space-y-2">
                  <h2 className="text-lg font-semibold">Select Server</h2>
                  <select
                    value={serverSelection ?? ''}
                    onChange={(e) => setServerSelection(Number(e.target.value))}
                    className="w-full px-4 py-3 rounded-lg bg-card border border-border focus:border-primary outline-none transition-colors cursor-pointer"
                  >
                    <option value="" disabled>
                      Choose a server
                    </option>
                    {product.server_options.map((server) => (
                      <option key={server.id} value={server.id}>
                        {server.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
                        {allMedia.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handlePreviousImage();
                }}
                className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-white/10 hover:bg-white/20 items-center justify-center transition-colors cursor-pointer"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-8 h-8 text-white" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleNextImage();
                }}
                className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-white/10 hover:bg-white/20 items-center justify-center transition-colors cursor-pointer"
                aria-label="Next image"
              >
                <ChevronRight className="w-8 h-8 text-white" />
              </button>
            </>
          )}

          {/* Thumbnail Navigation */}
          {allMedia.length > 1 && (
            <div 
              className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 max-w-full px-4 overflow-x-auto"
              style={{
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
                WebkitOverflowScrolling: 'touch',
              }}
            >
              <style jsx>{`
                div::-webkit-scrollbar {
                  display: none;
                }
              `}</style>
              {allMedia.map((media, index) => (
                <button
                  key={index}
                  onClick={(e) => {
                    e.stopPropagation();
                    pauseYouTubeVideo();
                    setSelectedImageIndex(index);
                    if (media.type === 'youtube') {
                      setIsVideoPlaying(true);
                      if (!hasOpenedVideo) {
                        setHasOpenedVideo(true);
                      } else {
                        setTimeout(() => playYouTubeVideo(), 100);
                      }
                    }
                  }}
                  className={`relative w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                    selectedImageIndex === index
                      ? 'border-primary'
                      : 'border-white/30 hover:border-white/60'
                  }`}
                >
                  {media.type === 'image' ? (
                    <Image
                      src={media.url}
                      alt={`Thumbnail ${index + 1}`}
                      fill
                      className="object-contain"
                      unoptimized
                    />
                  ) : (
                    <>
                      <Image
                        src={`https://img.youtube.com/vi/${media.videoId}/mqdefault.jpg`}
                        alt="Video thumbnail"
                        fill
                        className="object-cover"
                        unoptimized
                      />
                      {/* YouTube play icon */}
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="absolute w-[14px] h-[10px] bg-white rounded-[2px]" />
                        <svg className="relative w-9 h-9 drop-shadow" viewBox="0 0 24 24" fill="none">
                          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" fill="#FF0000"/>
                        </svg>
                      </div>
                    </>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Persistent YouTube Iframe - Always mounted once opened to preserve video state */}
      {hasOpenedVideo && allMedia.find(m => m.type === 'youtube') && (
        <div 
          className={`fixed inset-0 z-[51] flex items-center justify-center pointer-events-none transition-opacity duration-200 ${
            isFullscreen && allMedia[selectedImageIndex]?.type === 'youtube' 
              ? 'opacity-100' 
              : 'opacity-0 pointer-events-none'
          }`}
          style={{ 
            visibility: isFullscreen && allMedia[selectedImageIndex]?.type === 'youtube' ? 'visible' : 'hidden' 
          }}
        >
          <div 
            className="relative pointer-events-auto"
            style={{ width: '80vw', height: '80vh', maxWidth: '1280px', maxHeight: '720px' }}
          >
            <iframe
              ref={youtubeIframeRef}
              src={`https://www.youtube.com/embed/${(allMedia.find(m => m.type === 'youtube') as { type: 'youtube'; videoId: string })?.videoId}?autoplay=1&enablejsapi=1&rel=0`}
              title="YouTube video player"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="w-full h-full rounded-lg"
            />
          </div>
        </div>
      )}
    </div>
  );
}
