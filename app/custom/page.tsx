  .itembtn:hover,.slot:hover{border-color:#d28a3c}
      .gold{background:#c77b2b;color:#111827;font-weight:800}
      input,select{background:#0a111a;border:1px solid #334155;border-radius:8px;padding:10px;color:#fff}
    `}</style>
    <div className="mx-auto max-w-[1500px]">
      <a href="/" className="text-sm text-amber-400">← Back to RustySpoons</a>
      <header className="py-7"><p className="text-xs uppercase tracking-[.28em] text-amber-400">RustySpoons</p><h1 className="mt-2 text-3xl font-black md:text-5xl">Custom Kit Builder</h1><p className="mt-2 text-slate-400">Build your kit, choose your cooldown and add it to your store cart.</p></header>
      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">{(Object.keys(PRESETS) as (keyof typeof PRESETS)[]).map(key=><button key={key} onClick={()=>loadPreset(key)} className="panel p-4 text-left hover:border-amber-500"><b>{key}</b><p className="mt-1 text-xs text-slate-400">Load preset kit</p></button>)}</div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(360px,.8fr)]">
        <section className="panel p-4 md:p-5">
          <div className="flex flex-wrap items-end justify-between gap-3"><label className="flex min-w-[220px] flex-1 flex-col gap-2 text-sm text-slate-400">Kit name<input maxLength={40} value={name} onChange={e=>setName(e.target.value)} /></label><div className="flex flex-wrap gap-2"><button className="smallbtn" onClick={applyFullMetal}>Full Metal</button><button className="smallbtn" onClick={share}>Share</button><button className="smallbtn" onClick={undo} disabled={!history.length}>Undo</button><button className="smallbtn" onClick={clear}>Clear</button></div></div>
          {(["wear", "main", "belt"] as Section[]).map((section) => (
            <div key={section} className="mt-6">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-bold">
                  {section === "wear" ? "Wear" : section === "main" ? "Inventory" : "Belt"}
                </h2>
                <span className="text-xs text-slate-500">
                  {layout[section].filter(Boolean).length}/{layout[section].length} slots
                </span>
              </div>
              <div
                className={`grid gap-2 ${
                  section === "wear"
                    ? "grid-cols-4 sm:grid-cols-7"
                    : section === "main"
                      ? "grid-cols-4 sm:grid-cols-6"
                      : "grid-cols-3 sm:grid-cols-6"
                }`}
              >
                {layout[section].map((slot, index) => {
                  const item = slot && ITEMS.find((entry) => entry.code === slot.code);
                  return (
                    <button
                      key={`${section}-${index}`}
                      type="button"
                      className={`slot ${slot ? "filled" : ""}`}
                      onClick={() => setSelected({ section, index })}
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={(event) => {
                        event.preventDefault();
                        const code = event.dataTransfer.getData("text/plain");
                        const found = ITEMS.find((entry) => entry.code === code);
                        if (found) addToSlot(found, section, index);
                      }}
                      title={item?.name || "Empty slot"}
                    >
                      {item ? (
                        <>
                          <span className="text-[11px] font-semibold">{item.name}</span>
                          <span className="text-xs text-amber-300">×{slot.quantity}</span>
                        </>
                      ) : (
                        <span className="text-xs text-slate-600">+ Empty</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          {selected && (
            <div className="mt-5 rounded-lg border border-amber-500/40 bg-amber-500/5 p-3">
              <div className="mb-2 flex justify-between">
                <b>Selected {selected.section} slot</b>
                <button type="button" onClick={() => setSelected(null)} className="text-slate-400">
                  Close
                </button>
              </div>
              <p className="mb-2 text-xs text-slate-400">
                Choose an item from the catalogue, or remove the current item.
              </p>
              <button
                type="button"
                className="smallbtn"
                onClick={() => setSlot(selected.section, selected.index, null)}
              >
                Remove item
              </button>
            </div>
          )}
        </section>
        <section className="panel p-4 md:p-5">
          <h2 className="text-xl font-bold">Item catalogue</h2><input className="mt-3 w-full" placeholder="Search items…" value={search} onChange={e=>setSearch(e.target.value)}/>
          <div className="my-3 flex flex-wrap gap-2">{CATEGORIES.map(c=><button key={c} onClick={()=>setCategory(c)} className={`smallbtn ${category===c?"gold":""}`}>{c}</button>)}</div>
          <p className="mb-2 text-xs text-slate-500">{filtered.length} items · drag an item to a slot or select a slot first</p>
          <div className="grid max-h-[660px] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">{filtered.map(item=><button key={item.code} draggable onDragStart={e=>e.dataTransfer.setData("text/plain",item.code)} onClick={()=>{if(selected)addToSlot(item,selected.section,selected.index);else setNotice("Select an inventory slot first, or drag this item onto a slot.");}} className="itembtn"><span className="block text-sm font-semibold">{item.name}</span><span className="mt-1 block text-[11px] text-slate-500">{item.category} · max {item.max.toLocaleString("en-GB")}</span></button>)}</div>
        </section>
      </div>
      <section className="panel mt-5 grid gap-5 p-4 md:grid-cols-[1fr_1fr_1fr] md:p-5">
        <div><h2 className="font-bold">Kit summary</h2><p className="mt-1 text-sm text-slate-400">{count} occupied slots · {Object.values(layout).flat().filter(Boolean).reduce((s,x)=>s+(x?.quantity||0),0)} total items</p><p className="mt-3 text-xs text-slate-500">Kit contents and pricing are sent as Tip4Serv custom fields.</p></div>
        <div><label className="block text-sm font-bold">Claim cooldown</label><div className="mt-2 flex flex-wrap gap-2">{[24,12,6,1].map(h=><button key={h} onClick={()=>setCooldown(h)} className={`smallbtn ${cooldown===h?"gold":""}`}>{h} hour{h>1?"s":""}</button>)}</div><label className="mt-4 block text-sm font-bold">Payment</label><div className="mt-2 flex gap-2"><button onClick={()=>setPlan("monthly")} className={`smallbtn ${plan==="monthly"?"gold":""}`}>Monthly</button><button onClick={()=>setPlan("lifetime")} className={`smallbtn ${plan==="lifetime"?"gold":""}`}>Lifetime</button></div></div>
        <div className="flex flex-col justify-between"><div><p className="text-xs uppercase tracking-widest text-slate-500">Estimated price</p><p className="mt-1 text-3xl font-black text-amber-400">{money(total)}<span className="text-sm font-normal text-slate-400">{plan==="monthly"?"/mo":" once"}</span></p><p className="mt-1 text-xs text-slate-500">Base contents {money(flatValue)} · cooldown multiplier ×{multiplier}</p></div><button disabled={!count||productLoading} onClick={addToCart} className="gold mt-4 rounded-lg px-5 py-3 disabled:cursor-not-allowed disabled:opacity-40">{productLoading?"Loading store product":"Add to cart"}</button></div>
      </section>
      {notice&&<p className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">{notice}</p>}
      {productError&&<p className="mt-3 text-xs text-red-300">Tip4Serv product “{CUSTOM_KIT_PRODUCT_SLUG}” could not be loaded. Create it or change CUSTOM_KIT_PRODUCT_SLUG at the top of this file.</p>}
      {product&&<p className="mt-3 text-xs text-slate-500">Store product connected: {product.name}. Ensure its custom-field markers match kit_name, kit_plan, kit_cooldown, kit_layout and kit_price_gbp.</p>}
    </div>
  </main>;
}
