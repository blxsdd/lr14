import Link from "next/link";
import {requireGuest} from "../_lib/auth";
import {signOut} from "../_lib/actions";
export default async function Layout({children}){await requireGuest();return <main className="w-full max-w-7xl mx-auto px-5 sm:px-8 py-10 grid md:grid-cols-[220px_1fr] gap-8"><aside className="border-b md:border-b-0 md:border-r border-primary-800 pr-6 pb-5"><nav className="flex flex-wrap md:flex-col gap-5 text-lg"><Link href="/account">Guest area</Link><Link href="/account/reservations">Reservations</Link><Link href="/account/profile">Guest profile</Link><form action={signOut}><button className="underline text-accent-400">Sign out</button></form></nav></aside><section>{children}</section></main>}
