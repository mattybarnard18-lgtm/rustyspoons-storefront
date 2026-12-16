"use client";

import { useMemo, useState } from "react";
import { useCart } from "@/hooks/use-cart";
import { useProduct } from "@/hooks/use-api";

type Section = "wear" | "main" | "belt";
type KitItem = { code: string; name: string; category: string; max: number; unitPrice: number; wear?: string; slots: Section[] };
type SlotItem = { code: string; quantity: number };
type Layout = Record<Section, (SlotItem | null)[]>;

const ITEMS: KitItem[] = [
  // Console-friendly core items from the supplied builder source. Check server availability before adding plugin-specific items.
  {code:"metal.facemask",name:"Metal Facemask",category:"Wear",max:1,unitPrice:50,wear:"head",slots:["wear","main"]},
  {code:"metal.plate.torso",name:"Metal Chest Plate",category:"Wear",max:1,unitPrice:50,wear:"chest",slots:["wear","main"]},
  {code:"roadsign.kilt",name:"Roadsign Kilt",category:"Wear",max:1,unitPrice:30,wear:"legs",slots:["wear","main"]},
  {code:"hoodie",name:"Hoodie",category:"Wear",max:1,unitPrice:20,wear:"shirt",slots:["wear","main"]},
  {code:"pants",name:"Pants",category:"Wear",max:1,unitPrice:20,wear:"pants",slots:["wear","main"]},
  {code:"tactical.gloves",name:"Tactical Gloves",category:"Wear",max:1,unitPrice:20,wear:"hands",slots:["wear","main"]},
  {code:"shoes.boots",name:"Boots",category:"Wear",max:1,unitPrice:20,wear:"feet",slots:["wear","main"]},
  {code:"hazmatsuit",name:"Hazmat Suit",category:"Wear",max:1,unitPrice:60,wear:"suit",slots:["wear","main"]},
  {code:"rifle.ak",name:"Assault Rifle",category:"Weapons",max:1,unitPrice:80,slots:["main","belt"]},
  {code:"lmg.m249",name:"M249",category:"Weapons",max:1,unitPrice:120,slots:["main","belt"]},
  {code:"rifle.bolt",name:"Bolt Action Rifle",category:"Weapons",max:1,unitPrice:80,slots:["main","belt"]},
  {code:"smg.thompson",name:"Thompson",category:"Weapons",max:1,unitPrice:45,slots:["main","belt"]},
  {code:"rifle.semiauto",name:"Semi-Automatic Rifle",category:"Weapons",max:1,unitPrice:45,slots:["main","belt"]},
  {code:"shotgun.pump",name:"Pump Shotgun",category:"Weapons",max:1,unitPrice:45,slots:["main","belt"]},
  {code:"pistol.python",name:"Python Revolver",category:"Weapons",max:1,unitPrice:40,slots:["main","belt"]},
  {code:"rocket.launcher",name:"Rocket Launcher",category:"Weapons",max:1,unitPrice:60,slots:["main","belt"]},
  {code:"ammo.rifle",name:"5.56 Rifle Ammo",category:"Ammo & Meds",max:1000,unitPrice:0.3,slots:["main","belt"]},
  {code:"ammo.pistol",name:"Pistol Ammo",category:"Ammo & Meds",max:1000,unitPrice:0.2,slots:["main","belt"]},
  {code:"ammo.shotgun",name:"12 Gauge Buckshot",category:"Ammo & Meds",max:100,unitPrice:1,slots:["main","belt"]},
  {code:"syringe.medical",name:"Medical Syringe",category:"Ammo & Meds",max:10,unitPrice:8,slots:["main","belt"]},
  {code:"largemedkit",name:"Large Medkit",category:"Ammo & Meds",max:10,unitPrice:12,slots:["main","belt"]},
  {code:"bandage",name:"Bandage",category:"Ammo & Meds",max:10,unitPrice:3,slots:["main","belt"]},
  {code:"explosive.timed",name:"Timed Explosive (C4)",category:"Explosives",max:10,unitPrice:65,slots:["main","belt"]},
  {code:"ammo.rocket.basic",name:"Rocket",category:"Explosives",max:10,unitPrice:42,slots:["main","belt"]},
  {code:"ammo.rocket.hv",name:"High Velocity Rocket",category:"Explosives",max:10,unitPrice:21,slots:["main","belt"]},
  {code:"ammo.rifle.explosive",name:"Explosive Rifle Ammo",category:"Explosives",max:1000,unitPrice:0.65,slots:["main","belt"]},
  {code:"explosive.satchel",name:"Satchel Charge",category:"Explosives",max:10,unitPrice:13,slots:["main","belt"]},
  {code:"grenade.f1",name:"F1 Grenade",category:"Explosives",max:10,unitPrice:5,slots:["main","belt"]},
  {code:"sulfur",name:"Sulfur",category:"Resources",max:10000,unitPrice:0.0165,slots:["main"]},
  {code:"gunpowder",name:"Gunpowder",category:"Resources",max:10000,unitPrice:0.033,slots:["main"]},
  {code:"metal.refined",name:"High Quality Metal",category:"Resources",max:1000,unitPrice:0.13,slots:["main"]},
  {code:"scrap",name:"Scrap",category:"Resources",max:1000,unitPrice:0.165,slots:["main"]},
  {code:"metal.fragments",name:"Metal Fragments",category:"Resources",max:10000,unitPrice:0.0028,slots:["main"]},
  {code:"stones",name:"Stone",category:"Resources",max:10000,unitPrice:0.002,slots:["main"]},
  {code:"wood",name:"Wood",category:"Resources",max:10000,unitPrice:0.0017,slots:["main"]},
  {code:"charcoal",name:"Charcoal",category:"Resources",max:10000,unitPrice:0.0011,slots:["main"]},
  {code:"lowgradefuel",name:"Low Grade Fuel",category:"Resources",max:1000,unitPrice:0.033,slots:["main"]},
  {code:"cloth",name:"Cloth",category:"Resources",max:1000,unitPrice:0.022,slots:["main"]},
  {code:"autoturret",name:"Auto Turret",category:"Deployables",max:1,unitPrice:100,slots:["main"]},
  {code:"samsite",name:"SAM Site",category:"Deployables",max:1,unitPrice:150,slots:["main"]},
  {code:"cupboard.tool",name:"Tool Cupboard",category:"Deployables",max:1,unitPrice:20,slots:["main"]},
  {code:"furnace.large",name:"Large Furnace",category:"Deployables",max:1,unitPrice:30,slots:["main"]},
  {code:"box.wooden.large",name:"Large Wooden Box",category:"Deployables",max:1,unitPrice:10,slots:["main"]},
  {code:"locker",name:"Locker",category:"Deployables",max:1,unitPrice:20,slots:["main"]},
  {code:"bed",name:"Bed",category:"Deployables",max:1,unitPrice:15,slots:["main"]},
  {code:"sleepingbag",name:"Sleeping Bag",category:"Deployables",max:1,unitPrice:10,slots:["main"]},
  {code:"lock.code",name:"Code Lock",category:"Deployables",max:1,unitPrice:10,slots:["main"]},
  {code:"weapon.mod.holosight",name:"Holo Sight",category:"Attachments",max:1,unitPrice:20,slots:["main","belt"]},
  {code:"weapon.mod.silencer",name:"Silencer",category:"Attachments",max:1,unitPrice:20,slots:["main","belt"]},
  {code:"techparts",name:"Tech Trash",category:"Components",max:100,unitPrice:9.3,slots:["main"]},
  {code:"riflebody",name:"Rifle Body",category:"Components",max:100,unitPrice:7.7,slots:["main"]},
  {code:"gears",name:"Gears",category:"Components",max:100,unitPrice:7,slots:["main"]},
  {code:"metalpipe",name:"Metal Pipe",category:"Components",max:100,unitPrice:4.6,slots:["main"]},
  {code:"sewingkit",name:"Sewing Kit",category:"Components",max:100,unitPrice:3.1,slots:["main"]},
  {code:"pumpkin",name:"Pumpkin",category:"Food & Teas",max:10,unitPrice:1,slots:["main","belt"]},
];

const emptyLayout = (): Layout => ({wear:Array(7).fill(null),main:Array(24).fill(null),belt:Array(6).fill(null)});
const preset = (name:string, wear:[string,number][], main:[string,number][], belt:[string,number][], cooldown=24): {name:string;layout:Layout;cooldown:number} => {
  const layout=emptyLayout();
  const put=(section:Section, rows:[string,number][])=>rows.slice(0,layout[section].length).forEach(([code,quantity],i)=>layout[section][i]={code,quantity});
  put("wear",wear);put("main",main);put("belt",belt);return {name,layout,cooldown};
};
const fullMetal:[string,number][]=[["metal.facemask",1],["metal.plate.torso",1],["hoodie",1],["roadsign.kilt",1],["pants",1],["tactical.gloves",1],["shoes.boots",1]];
const PRESETS = {
  PvP: preset("PvP Kit",fullMetal,[["ammo.rifle",3000],["ammo.pistol",1000],["lmg.m249",1],["rifle.bolt",1],["ammo.shotgun",100],["weapon.mod.holosight",3]],[["rifle.ak",1],["smg.thompson",1],["syringe.medical",10],["largemedkit",5],["bandage",10],["grenade.f1",5]],1),
  Raid: preset("Raid Kit",fullMetal,[["explosive.timed",10],["ammo.rocket.basic",10],["ammo.rifle.explosive",2000],["explosive.satchel",10],["ammo.rifle",1000]],[["rifle.ak",1],["rocket.launcher",1],["syringe.medical",10],["largemedkit",5]],24),
  Base: preset("Base Kit",[["hazmatsuit",1]],[["stones",5000],["metal.fragments",5000],["metal.refined",2000],["wood",5000],["furnace.large",2],["box.wooden.large",10],["autoturret",2],["cupboard.tool",1],["lock.code",5],["bed",2]],[["sleepingbag",5]],24),
  "Boom Crafter": preset("Boom Crafter",[["hazmatsuit",1]],[["gunpowder",5000],["sulfur",5000],["charcoal",5000],["metal.fragments",5000],["lowgradefuel",500],["metalpipe",20],["techparts",20],["cloth",500],["ammo.rifle",500]],[["rifle.semiauto",1],["syringe.medical",5]],24),
} as const;

const money=(n:number)=>new Intl.NumberFormat("en-GB",{style:"currency",currency:"GBP"}).format(n);
const CATEGORIES=["All",...Array.from(new Set(ITEMS.map(x=>x.category)))];

export default function CustomKitPage() {
  // Change this slug to the product slug you create in Tip4Serv for custom kits.
  const CUSTOM_KIT_PRODUCT_SLUG = "custom-kit";
  const {data: product, isLoading: productLoading, error: productError} = useProduct(CUSTOM_KIT_PRODUCT_SLUG, true);
  const addItem = useCart(s=>s.addItem);
  const [name,setName]=useState("My Custom Kit");
  const [layout,setLayout]=useState<Layout>(emptyLayout);
  const [cooldown,setCooldown]=useState(24);
  const [plan,setPlan]=useState<"monthly"|"lifetime">("monthly");
  const [category,setCategory]=useState("All");
  const [search,setSearch]=useState("");
  const [selected,setSelected]=useState<{section:Section;index:number}|null>(null);
  const [history,setHistory]=useState<Layout[]>([]);
  const [notice,setNotice]=useState("");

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
    saveHistory();const p=PRESETS[key];setName(p.name);setLayout(structuredClone(p.layout));setCooldown(p.cooldown);setPlan("monthly");
  };
  const applyFullMetal=()=>{
    saveHistory();setLayout(old=>({...old,wear:fullMetal.map(code=>({code:code[0],quantity:1}))}));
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
  const clear=()=>{saveHistory();setLayout(emptyLayout());};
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
