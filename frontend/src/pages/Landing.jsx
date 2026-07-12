import { ArrowRight, ShieldCheck, Sparkles, Star, Store } from 'lucide-react';
import { Link } from 'react-router-dom';

const Landing = () => (
  <main className="min-h-screen px-5 py-6 sm:px-10">
    <nav className="mx-auto flex max-w-6xl items-center justify-between py-3">
      <Link to="/" className="flex items-center gap-2 font-black text-xl text-white"><span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white"><Star size={18} fill="currentColor" /></span>StoreScore</Link>
      <Link to="/login" className="rounded-full border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-bold text-white transition hover:-translate-y-0.5">Sign in</Link>
    </nav>

    <section className="landing-hero mx-auto grid max-w-6xl items-center gap-12 py-20 lg:grid-cols-[1.1fr_.9fr] lg:py-28">
      <div>
        <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm font-bold text-indigo-400"><Sparkles size={15} /> Honest store feedback, simply managed</p>
        <h1 className="max-w-3xl text-5xl font-black leading-tight text-white sm:text-6xl">Find great local stores. Make every rating count.</h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">StoreScore brings shoppers, store owners, and administrators together in one clear ratings platform.</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link to="/signup" className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white shadow-lg transition hover:-translate-y-0.5">Create an account <ArrowRight size={17} /></Link>
          <Link to="/login" className="rounded-xl border border-slate-700 bg-slate-800 px-5 py-3 font-bold text-white transition hover:-translate-y-0.5">Explore dashboard</Link>
        </div>
      </div>
      <div className="landing-preview rounded-3xl border border-slate-700 bg-slate-800 p-5 shadow-2xl">
        <div className="mb-5 flex items-center justify-between"><div><p className="font-bold text-white">Your nearby favourites</p><p className="text-sm text-slate-400">Live community ratings</p></div><span className="rounded-lg bg-indigo-500/10 p-2 text-indigo-400"><Store size={20} /></span></div>
        {[['Golden Grove Coffee House', '4.8'], ['Maple and Main Bookstore', '4.6'], ['Lakeside Artisan Market', '4.5']].map(([name, rating], index) => <div key={name} className="landing-store-row"><span className="grid h-9 w-9 place-items-center rounded-lg bg-slate-900 font-bold text-indigo-400">0{index + 1}</span><div className="flex-1"><p className="font-semibold text-white">{name}</p><p className="text-xs text-slate-400">Verified local store</p></div><span className="inline-flex items-center gap-1 font-bold text-white"><Star size={15} className="text-amber-400" fill="currentColor" /> {rating}</span></div>)}
      </div>
    </section>

    <section className="mx-auto grid max-w-6xl gap-5 pb-16 md:grid-cols-3">
      {[[Store, 'Discover stores', 'Search local stores by name and address.'], [Star, 'Share your rating', 'Submit or update a rating from one to five.'], [ShieldCheck, 'Manage with confidence', 'Role-based dashboards keep every action focused.']].map(([Icon, title, text]) => <article key={title} className="landing-feature rounded-2xl border border-slate-700 bg-slate-800 p-6"><Icon className="mb-4 text-indigo-400" size={25} /><h2 className="text-lg font-bold text-white">{title}</h2><p className="mt-2 text-sm leading-6 text-slate-400">{text}</p></article>)}
    </section>
  </main>
);

export default Landing;
