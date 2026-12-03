import "server-only";
import { readFile, writeFile, mkdir, rename } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
const file=path.join(process.cwd(),".data","database.json");
const initial=()=>({guests:[],sessions:[],bookings:[]});
const url=process.env.SUPABASE_URL?.replace(/\/$/, "");
const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
const remote=!!(url&&key);
async function request(query, options={}) {
 const res=await fetch(`${url}/rest/v1/lr14_state${query}`,{...options,cache:"no-store",headers:{apikey:key,Authorization:`Bearer ${key}`,"Content-Type":"application/json",Prefer:"return=representation",...options.headers}});
 if(!res.ok) throw new Error("Database request failed");
 return res.json();
}
async function readState(){
 if(remote){const rows=await request("?id=eq.1&select=version,data");if(!rows.length)throw new Error("Run supabase.sql first");return rows[0];}
 try{return {version:0,data:JSON.parse(await readFile(file,"utf8"))};}catch(e){if(e.code!=="ENOENT")throw e;return {version:0,data:initial()};}
}
export async function readDb(){return (await readState()).data;}
// Serialize local writes; remote writes also check version to avoid lost updates.
const lock=globalThis.__wildOasisLock??{tail:Promise.resolve()};globalThis.__wildOasisLock=lock;
export async function changeDb(fn){
 const job=lock.tail.then(async()=>{for(let attempt=0;attempt<5;attempt++){
  const {version,data}=await readState();const result=fn(data);
  if(remote){const rows=await request(`?id=eq.1&version=eq.${version}`,{method:"PATCH",body:JSON.stringify({version:version+1,data})});if(!rows.length)continue;}
  else {await mkdir(path.dirname(file),{recursive:true});const temp=`${file}.${randomUUID()}.tmp`;await writeFile(temp,JSON.stringify(data,null,2),{mode:0o600});await rename(temp,file);}
  return result;
 }throw new Error("Database busy; retry");});lock.tail=job.catch(()=>{});return job;
}
export const cabins=Array.from({length:8},(_,i)=>({id:i+1,name:String(i+1).padStart(3,"0"),maxCapacity:[2,2,4,4,6,6,8,8][i],regularPrice:180+i*45,discount:i%3===1?30:0,image:"/bg.png",description:`A comfortable mountain retreat for up to ${[2,2,4,4,6,6,8,8][i]} guests, surrounded by forest and peaceful Dolomite scenery. Demo listing.`}));
export const getCabins=async()=>cabins;
export const getCabin=async(id)=>cabins.find(c=>String(c.id)===String(id));
export const today=()=>new Date().toISOString().slice(0,10);
export const validDate=(d)=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
export const nights=(start,end)=>(Date.parse(end)-Date.parse(start))/86400000;
export const overlaps=(a,b,c,d)=>a<d&&c<b;
export async function getBookedDatesByCabinId(id){const db=await readDb();return db.bookings.filter(b=>b.cabinId===Number(id)&&b.endDate>today()).map(({startDate,endDate})=>({startDate,endDate}));}
export async function getBookings(guestId){const db=await readDb();return db.bookings.filter(b=>b.guestId===guestId).sort((a,b)=>a.startDate.localeCompare(b.startDate));}
export async function getTestUsers(){try{const res=await fetch("https://jsonplaceholder.typicode.com/users",{cache:"no-store",signal:AbortSignal.timeout(5000)});if(!res.ok)throw Error();const users=await res.json();if(!Array.isArray(users))throw Error();return {users,offline:false};}catch{return {users:[],offline:true};}}
