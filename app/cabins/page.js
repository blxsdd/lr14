import CabinCard from "../_components/CabinCard";
import Counter from "../_components/Counter";
import {getCabins,readDb,getTestUsers,validDate,overlaps} from "../_lib/data-service";
import {requireGuest} from "../_lib/auth";
import Link from "next/link";
export const metadata={title:"Cabins"};
export const dynamic="force-dynamic";
export default async function Page({searchParams}){await requireGuest("/cabins");const q=await searchParams;const [{users,offline},cabins,db]=await Promise.all([getTestUsers(),getCabins(),readDb()]);const guests=Number(q.guests)||0,start=typeof q.start==="string"?q.start:"",end=typeof q.end==="string"?q.end:"",valid=validDate(start)&&validDate(end)&&start<end;
const filtered=cabins.filter(c=>c.maxCapacity>=guests&&(!valid||!db.bookings.some(b=>b.cabinId===c.id&&overlaps(start,end,b.startDate,b.endDate))));return <main className="w-full max-w-7xl mx-auto px-5 sm:px-8 py-12"><h1 className="text-4xl text-accent-400 mb-5">Our Luxury Cabins</h1><p className="text-lg text-primary-200 mb-8">Cozy mountain retreats in the Italian Dolomites. Demo inventory with illustrative images. Reserve today, pay on arrival (simulation only).</p>
<form className="flex flex-wrap items-end gap-4 bg-primary-900 p-5 mb-8" method="get"><label>Guests<select name="guests" className="field" defaultValue={guests}>{[0,1,2,3,4,5,6,7,8].map(n=><option key={n} value={n}>{n||"All"}</option>)}</select></label><label>Check-in<input type="date" name="start" className="field" defaultValue={start}/></label><label>Check-out<input type="date" name="end" className="field" defaultValue={end}/></label><button className="btn">Filter</button><Link href="/cabins" className="underline py-3">Clear</Link></form>
{(start||end)&&!valid&&<p className="text-accent-300 mb-4">Enter both dates in the correct order to filter by availability.</p>}
{filtered.length?<div className="grid lg:grid-cols-2 gap-6">{filtered.map(c=><CabinCard key={c.id} cabin={c}/>)}</div>:<p>No cabins match these filters.</p>}
<section className="mt-12 border-t border-primary-800 pt-6"><h2 className="text-xl text-accent-400 mb-4">SSR / RSC demonstration</h2><Counter userCount={users.length}/>{offline?<p className="mt-3">JSONPlaceholder is temporarily unavailable.</p>:<details className="mt-4"><summary>Users loaded by the server</summary><ul className="list-disc pl-6">{users.map(u=><li key={u.id}>{u.name}</li>)}</ul></details>}<Link href="/image-quality" className="inline-block mt-5 underline">Image quality experiment →</Link></section></main>}
