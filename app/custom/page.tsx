  const [search,setSearch]=useState("");
  const [selected,setSelected]=useState<{section:Section;index:number}|null>(null);
  const [history,setHistory]=useState<Layout[]>([]);
  const [notice,setNotice]=useState("");
  const [fullMetalOn,setFullMetalOn]=useState(false);

  const multiplier = cooldown===24?1:cooldown===12?1.25:cooldown===6?1.75:2.5;
  const flatValue=useMemo(()=>Object.values(layout).flat().reduce((sum,slot)=> {
    if(!slot)return sum;const item=ITEMS.find(x=>x.code===slot.code);return sum+(item?item.unitPrice*slot.quantity:0);
  },0),[layout]);
  const monthly=Math.ceil(flatValue*multiplier*100)/100;
  const lifetime=Math.ceil((monthly*20+0.99)*100)/100;
  const total=plan==="lifetime"?lifetime:monthly;
  const filtered=ITEMS.filter(x=>(category==="All"||x.category===category)&&(`${x.name} ${x.code}`.toLowerCase().includes(search.toLowerCase())));
  const count=Object.values(layout).flat().filter(Boolean).length;

  const saveHistory=()=>setHistory(h=>[...h.slice(-29),structuredClone(layout)]);
  const setSlot=(section:Section,index:number,item:SlotItem|null)=>{
    saveHistory();setLayout(old=>({...old,[section]:old[section].map((v,i)=>i===index?item:v)}));
  };
  const loadPreset=(key:keyof typeof PRESETS)=>{
    saveHistory();const p=PRESETS[key];setName(p.name);setLayout(structuredClone(p.layout));setCooldown(p.cooldown);setPlan("monthly");setFullMetalOn(key==="PvP"||key==="Raid");
  };
  const applyFullMetal=()=>{
    saveHistory();setLayout(old=>({...old,wear:fullMetal.map(code=>({code:code[0],quantity:1}))}));setFullMetalOn(true);
  };
  const addToSlot=(item:KitItem,section:Section,index:number)=>{
    if(!item.slots.includes(section)){setNotice(`${item.name} cannot go in ${section}.`);return;}
    if(section==="wear"&&item.wear){
      const duplicate=layout.wear.some((slot,i)=>i!==index&&slot&&ITEMS.find(x=>x.code===slot.code)?.wear===item.wear);
      if(duplicate){setNotice("That body slot is already occupied.");return;}
      if(item.wear==="suit"&&layout.wear.some((slot,i)=>i!==index&&slot&&ITEMS.find(x=>x.code===slot.code)?.wear!=="backpack")){setNotice("A hazmat suit cannot be worn with other clothing.");return;}
    }
    setSlot(section,index,{code:item.code,quantity:1});setSelected(null);setNotice("");
  };
  const share=async()=>{
    const payload={name,layout,cooldown,plan};
    const encoded=btoa(unescape(encodeURIComponent(JSON.stringify(payload)))).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");
    const url=`${location.origin}/custom?kit=${encoded}`;
    try{await navigator.clipboard.writeText(url);setNotice("Share link copied.");}catch{setNotice(url);}
  };
  const clear=()=>{saveHistory();setLayout(emptyLayout());setFullMetalOn(false);};
  const undo=()=>{const previous=history.at(-1);if(previous){setLayout(previous);setHistory(h=>h.slice(0,-1));}};
  const addToCart=()=>{
    if(!product){setNotice("Create and configure the custom-kit product in Tip4Serv first.");return;}
    // These marker names must match the custom fields configured on the Tip4Serv product.
    const customFields:Record<string,unknown>={
      kit_name:name.slice(0,40),
      kit_plan:plan,
      kit_cooldown:String(cooldown),
      kit_layout:JSON.stringify(layout),
      kit_price_gbp:total.toFixed(2),
    };
    addItem(product,1,customFields,plan==="monthly"?"recurring":"onetime");
    setNotice("Kit added to your cart.");
  };

  return <main className="min-h-screen bg-[#090d12] text-slate-100 px-4 py-8 md:px-8">
    <style jsx>{`
      .panel{background:#111923;border:1px solid #253242;border-radius:14px}
      .slot{min-height:76px;border:1px dashed #46566a;border-radius:9px;background:#0b121b;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:6px;text-align:center}
      .slot.filled{border-style:solid;border-color:#b77932;background:#1a2028}
      .smallbtn{border:1px solid #334155;border-radius:8px;padding:7px 10px;font-size:12px}
      .itembtn{border:1px solid #29384a;background:#0c141e;border-radius:9px;padding:10px;text-align:left}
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
          {(["wear","main","belt"] as Section[]).map(section=><div key={section} className="mt-6"><div className="mb-2 flex items-center justify-between"><h2 className="font-bold">{section==="wear"?"Wear":section==="main"?"Inventory":"Belt"}</h2><span className="text-xs text-slate-500">{layout[section].filter(Boolean).length}/{layout[section].length} slots</span></div><div className={`grid gap-2 ${section==="wear"?"grid-cols-4 sm:grid-cols-7":section==="main"?"grid-cols-4 sm:grid-cols-6":"grid-cols-3 sm:grid-cols-6"}`}>{layout[section].map((slot,index)=>{const item=slot&&ITEMS.find(x=>x.code===slot.code);return <button key={`${section}-${index}`} className={`slot ${slot?"filled":""}`} onClick={()=>setSelected({section,index})} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const code=e.dataTransfer.getData("text/plain");const found=ITEMS.find(x=>x.code===code);if(found)addToSlot(found,section,index);}} title={item?.name||"Empty slot"}>{item?<><span className="text-[1
          {selected&&<div className="mt-5 rounded-lg border border-amber-500/40 bg-amber-500/5 p-3"><div className="mb-2 flex justify-between"><b>Selected {selected.section} slot</b><button onClick={()=>setSelected(null)} className="text-slate-400">Close</button></div><p className="mb-2 text-xs text-slate-400">Choose an item from the catalogue, or remove the current item.</p><button className="smallbtn" onClick={()=>setSlot(selected.section,selected.index,null)}>Remove item</button></div>}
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
