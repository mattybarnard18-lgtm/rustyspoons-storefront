                        <div key={`${slot}-${index}`} className={`min-h-[62px] rounded-xl border p-3 ${entry ? 'border-orange-500/20 bg-orange-500/[0.045]' : 'border-dashed border-white/[0.09] bg-black/20'}`}>
                          {entry && item ? (
                            <div className="flex items-center gap-2">
                              <Package size={17} className="shrink-0 text-orange-400" />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-semibold text-white">{item.name}</p>
                                <p className="text-[10px] text-[#85858f]">Quantity: {entry.quantity.toLocaleString('en-GB')}</p>
                              </div>
                              <div className="flex items-center gap-1">
                                <button type="button" onClick={() => changeQuantity(slot, index, -1)} className="rounded-md bg-white/[0.06] p-1.5 hover:bg-white/10" aria-label={`Reduce ${item.name}`}><Minus size={12} /></button>
                                <button type="button" onClick={() => changeQuantity(slot, index, 1)} className="rounded-md bg-white/[0.06] p-1.5 hover:bg-white/10" aria-label={`Increase ${item.name}`}><Plus size={12} /></button>
                                <button type="button" onClick={() => removeItem(slot, index)} className="rounded-md p-1.5 text-red-400 hover:bg-red-400/10" aria-label={`Remove ${item.name}`}><Trash2 size={12} /></button>
                              </div>
                            </div>
                          ) : (
                            <button type="button" onClick={() => setActiveSlot(slot)} className="flex h-full min-h-[36px] w-full items-center gap-2 text-left text-xs text-[#62626c] hover:text-orange-300">
                              <Plus size={14} /> Empty slot {index + 1}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
              <div className="mb-4 flex items-center gap-2"><Clock3 size={17} className="text-orange-400" /><h2 className="font-bold">Claim cooldown</h2></div>
              <p className="mb-4 text-xs text-[#85858f]">Shorter cooldowns increase the reference price estimate.</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {COOLDOWNS.map((option) => (
                  <button key={option.hours} type="button" onClick={() => setCooldownHours(option.hours)} className={`rounded-xl border p-3 text-center transition ${cooldownHours === option.hours ? 'border-orange-500 bg-orange-500/10 text-orange-300' : 'border-white/10 bg-black/20 text-[#aaaab3] hover:border-white/25'}`}>
                    <span className="block text-lg font-black">{option.hours}h</span>
                    <span className="mt-1 block text-[10px]">{option.multiplier === 1 ? 'Base rate' : `${option.multiplier}× rate`}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="space-y-5" aria-label="Item catalogue and pricing">
            <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
              <div className="mb-4"><h2 className="text-lg font-bold">Item catalogue</h2><p className="mt-1 text-xs text-[#85858f]">Adding an item puts it into your selected area: {SLOT_CONFIG[activeSlot].label}.</p></div>
              <div className="relative mb-4">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777780]" />
                <input value={search} onChange={(event: { target: { value: string } }) => setSearch(event.target.value)} placeholder="Search weapons, resources, equipment..." className="h-11 w-full rounded-xl border border-white/10 bg-black/30 pl-10 pr-4 text-sm outline-none focus:border-orange-500/60" />
              </div>
              <div className="mb-4 flex gap-2 overflow-x-auto pb-2">
                <button type="button" onClick={() => setCategory('All')} className={`shrink-0 rounded-full border px-3 py-2 text-[11px] font-semibold ${category === 'All' ? 'border-orange-500/50 bg-orange-500/10 text-orange-300' : 'border-white/10 text-[#a1a1aa]'}`}>All</button>
                {CATEGORIES.map((item) => (
                  <button key={item} type="button" onClick={() => setCategory(item)} className={`shrink-0 rounded-full border px-3 py-2 text-[11px] font-semibold ${category === item ? 'border-orange-500/50 bg-orange-500/10 text-orange-300' : 'border-white/10 text-[#a1a1aa]'}`}>{item}</button>
                ))}
              </div>
              <div className="max-h-[650px] space-y-2 overflow-y-auto pr-1">
                {filteredItems.map((item) => (
                  <div key={item.code} className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-black/20 p-3 transition hover:border-orange-500/30">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04]"><Package size={18} className="text-orange-400" /></div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{item.name}</p>
                      <p className="mt-0.5 text-[10px] text-[#777780]">{item.category} · {item.pack.toLocaleString('en-GB')} per pack</p>
                      <p className="mt-1 text-[10px] text-[#777780]">Fits: {item.slots.map((slot) => SLOT_CONFIG[slot].label).join(', ')}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <input type="number" min={1} max={MAX_QUANTITY} value={amounts[item.code] ?? '1'} onChange={(event: { target: { value: string } }) => setAmounts((previous) => ({ ...previous, [item.code]: event.target.value }))} aria-label={`Quantity of ${item.name}`} className="h-8 w-20 rounded-lg border border-white/10 bg-black/40 px-2 text-center text-xs outline-none focus:border-orange-500/60" />
                      <button type="button" onClick={() => addItem(item)} className="inline-flex items-center gap-1 rounded-lg bg-orange-500 px-3 py-2 text-[11px] font-bold text-black transition hover:bg-orange-400"><Plus size={13} /> Add</button>
                    </div>
                  </div>
                ))}
                {filteredItems.length === 0 && <div className="rounded-xl border border-dashed border-white/10 px-4 py-12 text-center text-sm text-[#85858f]">No items match your search.</div>}
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
              <h2 className="mb-4 font-bold">Payment preference</h2>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setPlan('monthly')} className={`rounded-xl border p-4 text-left ${plan === 'monthly' ? 'border-orange-500/60 bg-orange-500/10' : 'border-white/10 bg-black/20'}`}>
                  <span className="block text-sm font-bold">Monthly</span><span className="mt-1 block text-[11px] text-[#85858f]">Recurring subscription</span>
                </button>
                <button type="button" onClick={() => setPlan('lifetime')} className={`rounded-xl border p-4 text-left ${plan === 'lifetime' ? 'border-orange-500/60 bg-orange-500/10' : 'border-white/10 bg-black/20'}`}>
                  <span className="block text-sm font-bold">Lifetime</span><span className="mt-1 block text-[11px] text-[#85858f]">One-time payment</span>
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-orange-500/20 bg-gradient-to-br from-orange-500/[0.09] to-[#111114] p-5">
              <div className="mb-4 flex items-center gap-2"><ShoppingBag size={17} className="text-orange-400" /><h2 className="font-bold">Kit summary</h2></div>
              <div className="flex items-end justify-between gap-3">
                <div><p className="text-xs text-[#85858f]">{plan === 'monthly' ? 'Reference monthly estimate' : 'Reference lifetime estimate'}</p><p className="mt-1 text-3xl font-black text-white">{money(summary.price)}</p></div>
                <span className="rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-[11px] text-[#b5b5bd]">{summary.lineCount} item types</span>
              </div>
              <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs">
                <div className="flex justify-between text-[#a1a1aa]"><span>Item value</span><span>{money(summary.subtotal)}</span></div>
                <div className="flex justify-between text-[#a1a1aa]"><span>Cooldown</span><span>{selectedCooldown.label}</span></div>
                <div className="flex justify-between text-[#a1a1aa]"><span>Monthly equivalent</span><span>{money(summary.monthly)}</span></div>
              </div>
              {!summary.meetsMinimum && summary.lineCount > 0 && <p className="mt-4 rounded-lg border border-amber-500/20 bg-amber-500/[0.07] p-3 text-xs text-amber-300">Add another {money(summary.remaining)} to reach the reference £10 monthly minimum.</p>}
              {notice && <p role="status" className="mt-4 flex items-start gap-2 text-xs text-orange-300"><CheckCircle2 size={15} className="shrink-0" />{notice}</p>}
              <button type="button" onClick={saveDraft} disabled={summary.lineCount === 0} className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 text-sm font-black text-black transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-40">
                <CheckCircle2 size={17} /> Save kit draft
              </button>
              <p className="mt-3 text-center text-[10px] leading-5 text-[#85858f]">Drafts are saved in this browser only. This page does not take payment or deliver items.</p>
            </div>
          </section>
        </div>

        <div className="mt-6 rounded-xl border border-amber-500/20 bg-amber-500/[0.05] p-4 text-xs leading-6 text-amber-200/80">
          <strong className="text-amber-200">Setup notice:</strong> Catalogue identifiers, item prices and slot rules are a starter copy of the supplied reference. They must be checked for RustySpoons' server before purchases or automatic delivery are enabled. Secure checkout and delivery are not connected yet.
        </div>
      </div>
    </main>
  );
}
