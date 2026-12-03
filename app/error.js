"use client";
export default function Error({reset}){return <main className="p-12 text-center"><h1 className="text-3xl">Something went wrong</h1><p className="my-4">Please try again.</p><button className="btn" onClick={()=>reset()}>Try again</button></main>}
