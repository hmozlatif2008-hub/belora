import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useCityPhoto } from './city-photos.js';
import { ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Check, Clock3, Gift, Heart, MapPin, Search, Scissors, Sparkles, Star, Users, Wallet } from 'lucide-react';

const API = 'http://localhost:4000/api';
const money = value => `${Number(value).toLocaleString()} MAD`;

function Breadcrumb({ children }) {
  return <div className="page-kicker"><Link to="/">Home</Link><span>/</span>{children}</div>;
}

export function Offers() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('Everything');
  const [priceLimit, setPriceLimit] = useState('500');
  useEffect(() => {
    fetch(`${API}/services`).then(r => r.ok ? r.json() : []).then(setServices).catch(() => setServices([])).finally(() => setLoading(false));
  }, []);
  const picks = useMemo(() => services.filter(service => {
    const text = `${service.name} ${service.category} ${service.description}`.toLowerCase();
    const categoryTerms = { Hair:/hair|color|styling|cut|blow|gloss/, Nails:/nail|manicure|gel|hand/, Skin:/skin|facial|brow|lash/, Makeup:/makeup|make-up/, Wellness:/massage|body|hammam|wellness/, Bridal:/bridal|wedding|updo/ };
    const fitsCategory = category === 'Everything' || categoryTerms[category]?.test(text);
    return fitsCategory && (priceLimit === 'any' || Number(service.price) <= Number(priceLimit));
  }).sort((a, b) => Number(a.price) - Number(b.price)).slice(0, 18), [services, category, priceLimit]);
  const offerCategories = ['Everything', 'Hair', 'Nails', 'Skin', 'Makeup', 'Wellness', 'Bridal'];
  return <main className="page-shell extra-page offers-page">
    <Breadcrumb>The edit</Breadcrumb>
    <section className="extra-hero offers-hero">
      <div className="extra-hero-copy"><div className="eyebrow"><span className="eyebrow-dot"/> THE BELORA EDIT</div><h1>Little treats,<br/><em>big reset.</em></h1><p>A thoughtful shortlist of real salon services, with clear prices and time to make it yours.</p><Link className="button button-dark" to="/services">Browse every treatment <ArrowRight size={16}/></Link></div>
      <div className="extra-hero-photo offers-photo"><img src="https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1200&q=85" alt="A stylist preparing a client for a relaxing salon visit"/><span><Sparkles size={15}/> A moment for you</span></div>
    </section>
    <section className="offer-list-section"><div className="extra-section-heading"><div><div className="eyebrow">GOOD FINDS · FROM THE LIVE MENU</div><h2>Feel-good, made easy.</h2><p>Explore more services by mood and price. Menu names, prices and durations come from each salon.</p></div><span className="offer-count"><Wallet size={16}/>{picks.length} picks</span></div>
      <div className="offer-controls"><div className="offer-filters" role="group" aria-label="Filter edit by service type">{offerCategories.map(item=><button type="button" key={item} className={category===item?'active':''} aria-pressed={category===item} onClick={()=>setCategory(item)}>{item}</button>)}</div><label>Maximum price<select value={priceLimit} onChange={event=>setPriceLimit(event.target.value)}><option value="500">Up to 500 MAD</option><option value="800">Up to 800 MAD</option><option value="1200">Up to 1,200 MAD</option><option value="any">Any price</option></select></label></div>
      {loading ? <div className="extra-empty">Finding the latest salon menu…</div> : picks.length ? <div className="offer-grid">{picks.map((s,index) => <Link className="offer-card" to={`/salons/${s.salon_id}?book=1&service=${s.id}`} key={s.id}><span className="offer-card-icon"><Sparkles size={17}/></span><small>{s.category || 'A little care'} · {s.city}</small><h3>{s.name}</h3><p>{s.salon_name}</p><div><span><Clock3 size={14}/>{s.duration} min</span><strong>{money(s.price)}</strong><ArrowUpRight size={16}/></div><i className="offer-card-index">0{index+1}</i></Link>)}</div> : <div className="extra-empty">{services.length ? 'No treatments match these choices yet. Try another category or price.' : 'The service menu is not available right now. Open Services to explore the full catalogue.'}<Link className="text-link" to="/services">Browse services <ArrowRight size={14}/></Link></div>}
    </section>
    <section className="extra-callout"><span className="extra-callout-mark"><Heart size={19}/></span><div><div className="eyebrow">A GIFT THAT FEELS PERSONAL</div><h2>Send someone a little breathing room.</h2><p>Make a gift note, choose an amount and let them pick the salon that feels like theirs.</p></div><Link className="button" to="/gift-cards">See gift cards <ArrowRight size={15}/></Link></section>
  </main>;
}

const journalNotes = [
  { category: 'Skin & care', title: 'A calmer kind of facial', text: 'A good appointment starts with a treatment that suits your mood, your timing and the kind of care you enjoy.', full: 'Before you book, take a moment to read the service description and tell the salon what kind of visit you are hoping for. A gentle, unrushed treatment can be a lovely place to begin. The salon can help you understand its own service and whether it fits your preferences.', image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=85', alt: 'A client enjoying a gentle facial in a warm, quiet spa', action: 'Explore skin services', link: '/skin-and-brows', color: 'lilac' },
  { category: 'Nail notes', title: 'The manicure that feels like you', text: 'From a clean sheer finish to a playful accent, a small detail can make a look feel entirely your own.', full: 'Save a couple of color ideas before your visit, then bring them to the conversation rather than treating them as a rulebook. Your nail artist can talk you through the finish, shape and service time so your appointment feels considered from the start.', image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=900&q=85', alt: 'A neat blush manicure in a salon', action: 'Find a nail artist', link: '/nails', color: 'rose' },
  { category: 'Salon moments', title: 'Make room for the appointment', text: 'Pick a place close to your day, check the service details and give yourself a little time on either side.', full: 'A little breathing room makes it easier to enjoy the visit. Check the address before you leave, arrive with enough time to settle in and review the salon’s cancellation policy when you book. Your appointment should fit your day, not take it over.', image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=85', alt: 'A stylist helping a client in a bright boutique salon', action: 'Find your salon', link: '/explore', color: 'peach' },
  { category: 'Hair & styling', title: 'A good hair conversation starts here', text: 'Bring a reference, share what your mornings look like and talk about the finish you actually want to wear.', full: 'The best reference is a starting point. Let your stylist know what you like about it and what feels different about your own hair. Mention the time you have for styling at home and ask how the proposed service fits your length, texture and appointment window.', image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=85', alt: 'A hair professional creating a soft salon look', action: 'Browse hair studios', link: '/hair', color: 'gold' },
  { category: 'The booking edit', title: 'Three little details worth checking', text: 'Look for the exact treatment, its duration and the professional’s name before you confirm a time.', full: 'The service name and description tell you what the salon has listed. Duration helps you make room in your day, and checking the selected professional gives you a chance to choose someone whose work and specialty feel right. BELORA shows available times in the booking flow.', image: '/images/belora-editorial-studio.png', alt: 'Warm, light-filled salon studio with elegant arch details', action: 'How booking works', link: '/how-it-works', color: 'plum' },
  { category: 'Morocco, nearby', title: 'A lovely place can be around the corner', text: 'Explore by city and find independent studios in places across Morocco.', full: 'Casablanca, Rabat, Marrakech, Tangier, Fes, Agadir, Meknes, Oujda, Tetouan, Essaouira, Kenitra and El Jadida all have a city guide. Browse the studios currently listed in each place, along with their service menus and the people who make each appointment special.', image: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=900&q=85', alt: 'Thoughtfully arranged tools inside a beauty studio', action: 'Explore city guides', link: '/locations', color: 'mint' }
];

journalNotes.push(
  { category:'Hair & styling', title:'Let your texture lead the conversation', text:'Your favorite reference is a starting point. Your stylist can shape the idea around how your hair moves every day.', full:'A saved photo can help you describe a feeling, but your own texture, density and routine matter just as much. Tell your stylist what you like about the reference, what you would change and how much time you enjoy spending on your hair. A good consultation leaves room for questions and a plan that feels wearable after you leave the salon.', image:'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?auto=format&fit=crop&w=900&q=85', alt:'Natural hair with soft movement and shine', action:'Explore hair studios', link:'/hair', color:'gold' },
  { category:'Color notes', title:'A gloss can be a small, lovely reset', text:'A subtle tone refresh can bring light back to your color without changing the whole story.', full:'Ask the salon what its gloss or toner service includes, how long it usually takes and how the shade may soften over time. Share any color history that might help the professional understand your hair. Clear expectations make it easier to choose between a gentle refresh and a bigger color appointment.', image:'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=85', alt:'A hair professional finishing a salon color service', action:'Browse hair color', link:'/hair-color', color:'rose' },
  { category:'Nail notes', title:'A good manicure begins with comfort', text:'Let your artist know how you like your nails shaped and whether you prefer a quiet or chatty appointment.', full:'There is no single right way to enjoy a salon visit. You can ask about the tools, the steps in the service and what products will be used. If your nails are sensitive or you prefer a lighter finish, say so before the appointment begins. A small conversation can help the whole visit feel more personal.', image:'https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=900&q=85', alt:'Freshly shaped nails with a neat glossy finish', action:'Find a nail artist', link:'/nails', color:'lilac' },
  { category:'Nail notes', title:'Build a color story, one detail at a time', text:'A palette, a tiny accent and a shape that suits your day can make nail art feel completely yours.', full:'Save colors or patterns you love, then bring them as inspiration rather than a strict instruction. Your nail artist can help adapt the design to the time you have and the shape that feels comfortable. If you want a simpler version, a single accent nail can keep the mood without making the whole set feel busy.', image:'https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=900&q=85', alt:'Colorful nail art with a delicate accent', action:'Explore nail art', link:'/nails', color:'peach' },
  { category:'Skin & care', title:'A facial should start with a conversation', text:'A few notes about your routine and preferences help your skin professional tailor the appointment.', full:'Before a facial, share any sensitivities, products you use regularly and the kind of experience you want. You can ask what each step is for and request a pause if anything feels uncomfortable. Follow the professional’s aftercare guidance and give your skin time to settle before trying new products.', image:'https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&w=900&q=85', alt:'A quiet room prepared for a soothing facial', action:'Find skin care', link:'/skin-and-brows', color:'mint' },
  { category:'Skin & care', title:'Choose care that fits your real routine', text:'The most useful treatment is one that works with your time, comfort and everyday habits.', full:'Talk through what you already do at home and how much upkeep you prefer. Ask the salon how often it recommends the treatment and what the appointment involves. A professional can explain the service they offer and help you decide whether it matches your goals, without making your routine feel complicated.', image:'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=85', alt:'A gentle skincare treatment in warm light', action:'Browse skin rituals', link:'/skin-and-brows', color:'lilac' },
  { category:'Brows & lashes', title:'Small details, softly defined', text:'A clear idea of the finish you like helps your brow or lash artist keep the result feeling like you.', full:'Bring a reference if it helps, and describe whether you prefer a subtle or more defined finish. Ask how long the service takes and what aftercare is recommended. If it is your first visit, a patch test or consultation may be useful; check the salon’s own guidance when you book.', image:'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=900&q=85', alt:'A softly defined eye and brow look', action:'Explore beauty details', link:'/skin-and-brows', color:'rose' },
  { category:'Wellness', title:'Tell your therapist what pressure feels good', text:'A massage is easier to settle into when you share the kind of touch and pace you prefer.', full:'There is no need to wait until the end of a session to speak up. Let your therapist know if you would like lighter pressure, more quiet or an adjustment to the room. Ask about the length of the service and any preparation that could make the visit more comfortable for you.', image:'https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&w=900&q=85', alt:'A calm wellness room ready for a massage', action:'Explore wellness', link:'/wellness', color:'peach' },
  { category:'Wellness', title:'Leave a little breathing room after a ritual', text:'A slower appointment can feel even better when you are not rushing straight to the next thing.', full:'Check the address, duration and travel time before you leave home. If you can, keep a small buffer after your treatment so you can get dressed, hydrate and return to your day at your own pace. A wellness appointment is allowed to be a quiet part of the day, not another task to complete.', image:'https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&w=900&q=85', alt:'Soft towels and warm light in a spa treatment room', action:'Find a slower ritual', link:'/wellness', color:'plum' },
  { category:'Bridal beauty', title:'Make the trial feel like a rehearsal', text:'Bring your outfit notes, preferred finish and a little time to see how the look wears.', full:'A trial is a conversation as much as a preview. Bring a few reference images and mention what feels most like you in each one. Tell your artist about the ceremony timing, accessories and the way you like your makeup or hair to feel. Take a photo in natural light and note anything you would adjust for the day itself.', image:'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85', alt:'A polished look prepared for a special day', action:'Explore bridal beauty', link:'/bridal', color:'gold' },
  { category:'Bridal beauty', title:'A calm plan makes room for the moment', text:'Confirm the service, timing and location early so the day can feel a little more spacious.', full:'Ask the salon how much time the service needs and whether it recommends a trial. Confirm who will be working with you, what the appointment includes and what you should bring. If several people are getting ready together, the salon can help explain its schedule and the best way to plan the morning.', image:'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=85', alt:'A beauty professional preparing an occasion look', action:'Plan your bridal look', link:'/bridal', color:'rose' },
  { category:'First visit', title:'You can ask every question before you book', text:'Service descriptions, time estimates and professional profiles are there to help you choose with confidence.', full:'Read the menu and look for the details that matter to you: what is included, how long the appointment takes and which professionals provide it. If something is unclear, contact the salon before confirming. Your first visit should begin with a choice that feels informed and comfortable.', image:'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=900&q=85', alt:'An inviting salon interior ready to welcome a first-time client', action:'How booking works', link:'/how-it-works', color:'mint' },
  { category:'Morocco, nearby', title:'Beauty has many local rhythms', text:'From the coast to the mountains, each studio brings its own pace, craft and sense of welcome.', full:'BELORA now has city guides from Casablanca and Rabat to Chefchaouen, Dakhla, Ifrane, Ouarzazate, Mohammedia, Al Hoceima and Oued Zem. Explore the local directory, compare the services currently listed and meet the people behind each studio. Every city has its own character; a good appointment can begin wherever you are.', image:'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=85', alt:'Sunlight falling across a welcoming independent salon', action:'Explore 52 city guides', link:'/locations', color:'lilac' }
);

journalNotes.push(
  { category:'Hair care', title:'A scalp reset can be wonderfully simple', text:'A little time for cleansing and care can make the whole appointment feel like a fresh start.', full:'Ask what the scalp service includes and how it fits with your regular wash routine. If you use a particular product or have sensitivities, mention that before the appointment begins. A clear conversation helps the professional choose a comfortable pace and explain any aftercare.', image:'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=85', alt:'A hair professional preparing a gentle scalp treatment', action:'Explore hair care', link:'/hair-care', color:'gold' },
  { category:'Nail notes', title:'A tiny design can make a whole set', text:'Fine lines, a soft chrome detail or a single accent can give your manicure its own point of view.', full:'If you have a reference, show your nail artist what catches your eye. Talk about the time you have and whether you want the detail on one nail or several. A design can be adjusted to fit your appointment and still feel personal.', image:'https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=900&q=85', alt:'A delicate hand-painted nail detail', action:'Browse nail art', link:'/nail-art', color:'rose' },
  { category:'Skin & care', title:'Let a facial begin with what feels comfortable', text:'Share your preferences and ask what each step is for before you settle in.', full:'A facial can look different from one salon to another. Read the service notes, share any sensitivities and ask which products or steps are included. You can request a pause or a gentler approach at any point in the appointment.', image:'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=85', alt:'A relaxing facial treatment in a softly lit studio', action:'Find a facial', link:'/facials', color:'mint' },
  { category:'Brows & lashes', title:'Choose the finish before the shape', text:'Soft, lifted or more defined: a few words can help your artist understand your preference.', full:'Look at a couple of examples and notice what feels right: the arch, the tint, the lift or the overall softness. Tell the professional if this is your first visit and ask about preparation or aftercare, including whether a patch test is recommended.', image:'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=900&q=85', alt:'Softly defined brows and lashes in natural light', action:'Browse brows & lashes', link:'/brows-and-lashes', color:'lilac' },
  { category:'Hair & styling', title:'A color appointment is better with a little history', text:'Your stylist can plan more thoughtfully when they know what your hair has been through.', full:'Share recent color services, at-home products and the result you would like to wear. Bring a reference to explain the tone or dimension you like. Your stylist can discuss timing and what is realistic for the appointment before you commit.', image:'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=85', alt:'A stylist finishing a softly blended hair color', action:'Explore hair color', link:'/hair-color', color:'peach' },
  { category:'Wellness', title:'Your massage can meet you where you are', text:'Pressure, quiet and pace are all useful details to share with your therapist.', full:'Before starting, let your therapist know if you prefer a lighter touch, focused attention or more quiet. You can ask how the session is structured and speak up if you would like anything adjusted. The appointment should feel comfortable for you.', image:'https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&w=900&q=85', alt:'A calm massage room prepared with warm towels', action:'Find a wellness ritual', link:'/wellness', color:'plum' },
  { category:'Bridal beauty', title:'Make space for the trial to teach you something', text:'A preview is a chance to try the look, notice how it wears and adjust the details.', full:'Bring your schedule, outfit notes and a few references. Notice what feels comfortable after an hour, not only what looks lovely in the first photo. Your artist can record the details you want to keep and the ones you would like to change for the day.', image:'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85', alt:'A soft bridal beauty look prepared for a trial', action:'Plan your bridal look', link:'/bridal', color:'gold' },
  { category:'Morocco, nearby', title:'A good appointment can be close to home', text:'Explore more local studios, then compare the actual menus and people behind them.', full:'BELORA’s expanded city guide collection now reaches 52 Moroccan cities. Each guide points to the studios currently in the directory, with their listed services and team profiles. Open a city to see what is available there today and follow the links to review each salon before booking.', image:'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=900&q=85', alt:'A welcoming neighborhood beauty studio', action:'Explore 52 city guides', link:'/locations', color:'mint' },
  { category:'First visit', title:'A question is part of a good booking', text:'If a service detail is unclear, ask the salon before you choose a time.', full:'The menu gives you a starting point with price, duration and service description. For anything personal to your visit, such as preparation or accessibility, contact the salon directly. You can review the professional and appointment time before confirming.', image:'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=900&q=85', alt:'A warm salon reception ready to welcome a new guest', action:'See how booking works', link:'/how-it-works', color:'rose' },
  { category:'Nail notes', title:'Healthy-feeling nails start with gentle prep', text:'A careful shape and a finish that suits your routine can be a lovely place to begin.', full:'Tell your nail artist how you use your hands day to day and whether you prefer natural length or a little extra structure. Ask which service best matches your nails and how to care for the finish between visits.', image:'https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=900&q=85', alt:'A neat manicure with a natural glossy finish', action:'Find a nail studio', link:'/nails', color:'lilac' },
  { category:'Skin & care', title:'Small routines can be easier to keep', text:'Choose a treatment and home care rhythm that leaves room for real life.', full:'Tell your skin professional how much time you want to spend on your routine and what you already enjoy using. Ask what the salon treatment is designed to do and whether there are simple aftercare steps. Practical is personal, too.', image:'https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&w=900&q=85', alt:'A calm facial room arranged for an unhurried visit', action:'Explore skin services', link:'/skin-and-brows', color:'peach' },
  { category:'Salon moments', title:'A studio can set the pace for the day', text:'The right place is one where you can settle in and feel comfortable asking questions.', full:'Look at the salon profile for its location, services and team. Think about the atmosphere you prefer and leave a little time to arrive. A good visit makes space for your questions as well as the treatment itself.', image:'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=85', alt:'A sunlit salon interior with a welcoming chair', action:'Explore salons', link:'/explore', color:'plum' },
  { category:'Hair & styling', title:'The easiest style is the one you can repeat', text:'Tell your stylist how you like your hair to feel on an ordinary weekday.', full:'A reference can show the mood, while your routine explains what will work after you leave. Talk about heat tools, wash days and how much time you have. Your stylist can shape a finish around the life your hair returns to.', image:'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?auto=format&fit=crop&w=900&q=85', alt:'Natural hair with relaxed movement and shine', action:'Find a hair professional', link:'/hair', color:'gold' }
);

export function Journal() {
  const [filter, setFilter] = useState('Everything');
  const categories = ['Everything', ...new Set(journalNotes.map(note => note.category))];
  const notes = filter === 'Everything' ? journalNotes : journalNotes.filter(note => note.category === filter);
  return <main className="page-shell extra-page journal-page">
    <Breadcrumb>Journal</Breadcrumb>
    <section className="journal-intro"><div><div className="eyebrow"><span className="eyebrow-dot"/> THE BELORA JOURNAL</div><h1>Little notes for<br/><em>feeling like you.</em></h1><p>Ideas, rituals and salon know-how for the moments you make time for yourself.</p><Link className="button button-dark" to="/services">Explore treatments <ArrowRight size={16}/></Link><div className="journal-intro-tags"><span>CARE</span><span>COLOUR</span><span>GOOD PLACES</span><span>YOUR PACE</span></div></div><div className="journal-intro-image"><img src="https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1000&q=85" alt="A relaxing facial treatment in a warm rose-toned spa"/><span><BookOpen size={14}/> A softer kind of self-care</span></div></section>
    <section className="journal-section"><div className="extra-section-heading"><div><div className="eyebrow">A FEW GOOD READS</div><h2>Take what feels right.</h2><p>Little ideas for choosing, booking and enjoying a salon visit.</p></div><span className="journal-note"><Sparkles size={15}/> {journalNotes.length} notes to explore</span></div><div className="journal-filters" role="group" aria-label="Filter journal notes">{categories.map(item=><button type="button" key={item} className={filter===item?'active':''} aria-pressed={filter===item} onClick={()=>setFilter(item)}>{item}</button>)}</div><div className="journal-grid">{notes.map((note, index) => <article className={`journal-card journal-card-${note.color}`} key={note.title}><div className="journal-image"><img src={note.image} alt={note.alt} loading="lazy"/><span>0{journalNotes.indexOf(note)+1}</span></div><div className="journal-card-copy"><div className="eyebrow">{note.category}</div><h3>{note.title}</h3><p>{note.text}</p><details className="journal-read-more"><summary>Read the note <ArrowDownRight size={14}/></summary><p>{note.full}</p></details><Link to={note.link}>{note.action} <ArrowUpRight size={14}/></Link></div></article>)}</div></section>
    <section className="journal-quote"><span>✦</span><blockquote>“Your next appointment can be a small way of showing up for yourself.”</blockquote><Link to="/stories">See how BELORA works <ArrowRight size={14}/></Link></section>
  </main>;
}

export function GiftCards() {
  const [amount, setAmount] = useState(500);
  const [copied, setCopied] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');
  async function copyGiftNote() {
    const note = `A little time just for you. Enjoy ${money(amount)} towards your next BELORA beauty moment. Choose a salon at BELORA.`;
    try { await navigator.clipboard.writeText(note); setCopied(true); setCopyStatus('Copied — your gift note is ready to share.'); window.setTimeout(() => setCopied(false), 2200); }
    catch { setCopied(false); setCopyStatus('Copy is blocked by this browser. Try opening the page on localhost and copy again.'); }
  }
  return <main className="page-shell extra-page gift-page">
    <Breadcrumb>Gift cards</Breadcrumb>
    <section className="gift-hero"><div className="gift-copy"><div className="eyebrow">A LITTLE SOMETHING, JUST FOR THEM</div><h1>Give the gift<br/>of <em>their time.</em></h1><p>Let someone choose a salon, a treatment and a moment that feels entirely their own.</p><div className="gift-amount-label">CHOOSE A GIFT AMOUNT</div><div className="gift-amounts">{[200, 500, 1000].map(value => <button type="button" key={value} className={amount === value ? 'selected' : ''} aria-pressed={amount === value} onClick={() => { setAmount(value); setCopyStatus(''); setCopied(false); }}>{money(value)}</button>)}</div><button className="button button-dark gift-copy-button" onClick={copyGiftNote}>{copied ? <><Check size={16}/> Gift note copied</> : <><Gift size={16}/> Copy a gift note</>}</button><p className="gift-copy-status" role="status" aria-live="polite">{copyStatus}</p><p className="gift-note-disclaimer">This page creates a shareable gift note only. Payment and gift-card redemption are not connected yet.</p></div>
      <div className="gift-card-stage"><div className="gift-card-visual"><span className="gift-star">✦</span><div className="wordmark">BELORA<span>✦</span></div><small>A LITTLE TIME, ALL YOURS</small><strong>{money(amount)}</strong><div className="gift-card-bottom"><span>For your next feel-good moment</span><Sparkles size={19}/></div></div><div className="gift-card-caption"><span><Gift size={15}/> A BELORA gift note</span><span>Choose your amount above</span></div></div></section>
    <section className="gift-steps"><div><span>01</span><div><b>Choose an amount</b><p>Set the value that feels right.</p></div></div><div><span>02</span><div><b>Copy your note</b><p>Share a little message with someone you love.</p></div></div><div><span>03</span><div><b>Let them choose</b><p>Browse salons and book a moment together.</p></div></div></section>
    <div className="gift-bottom-cta"><p>Need a little inspiration for them?</p><Link className="button" to="/explore">Explore salons <ArrowRight size={15}/></Link></div>
  </main>;
}

const lookbookItems = [
  { category: 'Hair', label: 'The soft blowout', image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1000&q=85', alt: 'Hair stylist creating a soft, polished look', service: 'Hair studio' },
  { category: 'Nails', label: 'A little blush detail', image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=900&q=85', alt: 'Blush manicure with a clean glossy finish', service: 'Nail studio' },
  { category: 'Skin', label: 'A slower skin ritual', image: '/images/belora-skin-facial.jpg', alt: 'A calm facial treatment in a softly lit studio', service: 'Skin & brows' },
  { category: 'Spaces', label: 'Room to exhale', image: '/images/belora-editorial-studio.png', alt: 'Warm, welcoming beauty salon interior', service: 'Hair studio' },
  { category: 'Skin', label: 'Care, made personal', image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=85', alt: 'A relaxing facial treatment', service: 'Skin & brows' },
  { category: 'Hair', label: 'A fresh finish', image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=85', alt: 'A stylist working with a salon client', service: 'Hair studio' },
  { category: 'Nails', label: 'A touch of colour', image: 'https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=900&q=85', alt: 'Nail artist applying a bright polish', service: 'Nail studio' },
  { category: 'Spaces', label: 'The little details', image: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1000&q=85', alt: 'Thoughtfully arranged salon tools in a bright studio', service: 'Skin & brows' },
  { category: 'Hair', label: 'A little more movement', image: 'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?auto=format&fit=crop&w=1000&q=85', alt: 'Soft, flowing hair with natural movement', service: 'Hair studio' },
  { category: 'Nails', label: 'A clean canvas', image: 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=900&q=85', alt: 'Fresh neutral nails with a glossy finish', service: 'Nail studio' },
  { category: 'Skin', label: 'A quiet moment', image: 'https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&w=900&q=85', alt: 'A softly lit room prepared for a spa treatment', service: 'Skin & brows' },
  { category: 'Spaces', label: 'Warm welcome', image: '/images/belora-editorial-studio.png', alt: 'Warm, softly lit salon interior with elegant arches', service: 'Hair studio' },
  { category: 'Hair', label: 'The polished finish', image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85', alt: 'A polished beauty look for a special day', service: 'Hair studio' },
  { category: 'Nails', label: 'A tiny artful detail', image: 'https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=1000&q=85', alt: 'Fine nail-art details in warm colors', service: 'Nail studio' },
  { category: 'Skin', label: 'Care at your pace', image: '/images/belora-skin-facial.jpg', alt: 'A gentle skin treatment in a calm studio', service: 'Skin & brows' },
  { category: 'Spaces', label: 'A place to pause', image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1100&q=85', alt: 'An inviting salon space with warm natural light', service: 'Skin & brows' }
];

const additionalLookbookTiles = [
  ['Hair','A softer shape','photo-1524250502761-1ac6f2e30d43','Hair studio','Long layers with natural movement'],['Hair','The color consultation','photo-1560066984-138dadb4c035','Hair studio','A stylist talking through a color idea'],['Nails','A barely-there blush','photo-1632345031435-8727f6897d53','Nail studio','Neutral nails with a soft blush finish'],['Skin','A moment to reset','photo-1600334129128-685c5582fd35','Skin & brows','A quiet spa room prepared for a facial'],['Spaces','The welcome at the door','photo-1521590832167-7bcbfaa6381f','Hair studio','A bright independent salon interior'],
  ['Hair','A little shine, a lot of ease','photo-1522337360788-8b13dee7a37e','Hair studio','A stylist creating a luminous hair finish'],['Nails','Fine-line florals','photo-1610992015732-2449b76344bc','Nail studio','Delicate floral detail on a manicure'],['Skin','Warm towels, quiet light','photo-1570172619644-dfd03ed5d881','Skin & brows','Warm light during a gentle skin ritual'],['Spaces','A chair in the afternoon sun','photo-1560066984-138dadb4c035','Hair studio','A salon chair in natural afternoon light'],['Bridal','Ready for your own moment','photo-1529139574466-a303027c1d8b','Hair studio','A polished look for a special occasion'],
  ['Hair','The easy weekday finish','photo-1515377905703-c4788e51af15','Hair studio','An effortless beauty look for everyday'],['Nails','A neat, glossy shape','photo-1604654894610-df63bc536371','Nail studio','A neatly shaped glossy manicure'],['Skin','Fresh and rested','photo-1487412720507-e7ab37603c6f','Skin & brows','A fresh natural beauty look'],['Spaces','The little things on the shelf','photo-1521590832167-7bcbfaa6381f','Skin & brows','Carefully arranged tools in a salon'],['Bridal','Soft details for a big day','photo-1494790108377-be9c29b29330','Hair studio','Soft occasion makeup in natural light'],
  ['Hair','A new part, a new mood','photo-1524504388940-b1c1722653e1','Hair studio','A fresh polished beauty look'],['Nails','Color that makes you smile','photo-1610992015732-2449b76344bc','Nail studio','A joyful pop of nail color'],['Skin','A slower kind of glow','photo-1544005313-94ddf0286df2','Skin & brows','A softly glowing natural complexion'],['Spaces','A place to exhale','photo-1508214751196-bcfd4ca60f91','Skin & brows','A serene independent studio atmosphere'],['Hair','Movement, not perfection','photo-1517841905240-472988babdf9','Hair studio','Natural texture and relaxed movement']
];
additionalLookbookTiles.push(
  ['Makeup','Soft light, soft glam','photo-1522337360788-8b13dee7a37e','Makeup studio','A soft makeup look in warm studio light'],['Wellness','The quiet before a massage','photo-1600334129128-685c5582fd35','Wellness studio','A calm massage room with warm towels'],['Bridal','A detail saved for the day','photo-1529139574466-a303027c1d8b','Makeup studio','A polished bridal beauty detail'],['Nails','A fine line in rose','photo-1610992015732-2449b76344bc','Nail studio','Fine-line nail art in warm rose tones'],['Hair','Soft volume, easy movement','photo-1524250502761-1ac6f2e30d43','Hair studio','Hair styled with soft volume and movement'],
  ['Skin','A fresh, rested finish','photo-1570172619644-dfd03ed5d881','Skin & brows','A rested complexion after a gentle facial'],['Makeup','A little color for the evening','photo-1487412720507-e7ab37603c6f','Makeup studio','A softly defined evening makeup look'],['Spaces','A warm welcome, every time','photo-1521590832167-7bcbfaa6381f','Hair studio','A welcoming independent beauty studio'],['Wellness','Let the afternoon slow down','photo-1600334129128-685c5582fd35','Wellness studio','A peaceful spa treatment space'],['Bridal','Ready in your own time','photo-1494790108377-be9c29b29330','Makeup studio','A natural beauty look for a special day'],
  ['Nails','The gloss on the last step','photo-1632345031435-8727f6897d53','Nail studio','A glossy manicure after careful nail prep'],['Hair','A color conversation in the chair','photo-1560066984-138dadb4c035','Hair studio','A color consultation in a bright salon'],['Skin','A little care around the eyes','photo-1487412720507-e7ab37603c6f','Skin & brows','A gentle eye and brow finishing touch'],['Makeup','Your everyday glow, considered','photo-1544005313-94ddf0286df2','Makeup studio','An easy natural makeup look'],['Wellness','Warm light and a softer pace','photo-1600334129128-685c5582fd35','Wellness studio','Warm light inside a restorative spa'],
  ['Spaces','Details that make a place yours','photo-1560066984-138dadb4c035','Hair studio','Thoughtful details in a boutique salon'],['Nails','A tiny chrome accent','photo-1610992015732-2449b76344bc','Nail studio','A small chrome accent on a manicure'],['Bridal','A preview worth remembering','photo-1529139574466-a303027c1d8b','Makeup studio','A soft beauty preview for a wedding day'],['Hair','A little shape around the face','photo-1522337360788-8b13dee7a37e','Hair studio','A stylist finishing soft face-framing layers']
);
const additionalLookbookImages = additionalLookbookTiles.map(([category,label,image,service,alt])=>({category,label,image:`https://images.unsplash.com/${image}?auto=format&fit=crop&w=1000&q=85`,service,alt}));
lookbookItems.push(...additionalLookbookImages);

export function Lookbook() {
  const [filter, setFilter] = useState('Everything');
  const filters = ['Everything', 'Hair', 'Nails', 'Skin', 'Makeup', 'Wellness', 'Spaces', 'Bridal'];
  const items = filter === 'Everything' ? lookbookItems : lookbookItems.filter(item => item.category === filter);
  return <main className="page-shell extra-page lookbook-page">
    <Breadcrumb>Lookbook</Breadcrumb>
    <section className="lookbook-hero"><div><div className="eyebrow"><span className="eyebrow-dot"/> THE BELORA LOOKBOOK</div><h1>Find a little<br/><em>inspiration.</em></h1><p>Beautiful details, talented hands and welcoming spaces from the world of salon care.</p><Link className="button button-dark" to="/explore">Find your salon <ArrowRight size={16}/></Link></div><div className="lookbook-cover"><img src="/images/belora-editorial-studio.png" alt="Warm BELORA salon interior with arched plaster, soft rose details and golden light"/><span><Sparkles size={14}/> Your next good hair day starts here</span></div></section>
    <section className="lookbook-gallery"><div className="lookbook-heading"><div><div className="eyebrow">A MOODBOARD FOR YOUR NEXT VISIT</div><h2>Save the feeling.</h2></div><p>Browse the little things that make a salon visit feel like yours.</p></div><div className="lookbook-filters" role="group" aria-label="Filter lookbook by category">{filters.map(item => <button type="button" key={item} className={filter === item ? 'active' : ''} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}</div><div className="lookbook-results-note" aria-live="polite">Showing {items.length} {filter==='Everything'?'inspiration moments':`${filter.toLowerCase()} moments`}</div><div className="lookbook-grid">{items.map((item, index) => <Link className={`lookbook-tile lookbook-tile-${index % 4}`} to={item.category==='Bridal'?'/bridal':item.category==='Makeup'?'/makeup':item.category==='Wellness'?'/wellness':`/explore?category=${encodeURIComponent(item.service)}`} key={item.label}><img src={item.image} alt={item.alt} loading="lazy"/><span className="lookbook-tile-label"><small>{item.category} · {String(index + 1).padStart(2,'0')}</small><b>{item.label}</b><ArrowUpRight size={16}/></span></Link>)}</div></section>
    <section className="lookbook-motion"><div className="lookbook-motion-preview"><img src="/media/belora-story-motion.png" alt="Looping 3D animation preview of a BELORA booking on a phone"/><span><Sparkles size={14}/> BELORA in 3D</span></div><div><div className="eyebrow">A SMALL PREVIEW OF THE EXPERIENCE</div><h2>From browsing<br/>to <em>booked.</em></h2><p>See the appointment flow in motion, then explore the interactive 3D booking scene.</p><Link className="text-link" to="/stories">See the BELORA story <ArrowRight size={15}/></Link></div></section>
    <section className="extra-callout lookbook-callout"><span className="extra-callout-mark"><Heart size={19}/></span><div><div className="eyebrow">YOUR MOMENT IS OUT THERE</div><h2>Turn the moodboard into a booking.</h2><p>Explore salons, check their services and choose a time that works for you.</p></div><Link className="button" to="/explore">Explore salons <ArrowRight size={15}/></Link></section>
  </main>;
}

const helpTopics = [
  { category: 'Booking', question: 'How do I book a salon?', answer: 'Browse salons or services, choose a salon, select a service and professional, then pick an available time. Sign in or create an account to confirm the appointment.' },
  { category: 'Booking', question: 'When is my appointment confirmed?', answer: 'After you complete the booking flow, the appointment appears in My appointments. You can review the salon, service, professional, date and time there.' },
  { category: 'Booking', question: 'Can the BELORA Copilot help me choose?', answer: 'Yes. Tell the Copilot what treatment you want and which city suits you. It can suggest matching salons; you stay in control of the final choice and booking.' },
  { category: 'Changes', question: 'How do I cancel an appointment?', answer: 'Sign in and open My appointments. Confirmed appointments show a Cancel booking action. If it is no longer available, contact the salon directly.' },
  { category: 'Changes', question: 'Can I change my appointment time?', answer: 'The current demo does not have a reschedule control. Cancel the existing booking from your account and book a new available time, or contact the salon for help.' },
  { category: 'Payments', question: 'Do I pay online through BELORA?', answer: 'Online checkout and deposits are not connected in this version. The site shows the salon’s listed price; please confirm payment arrangements with the salon.' },
  { category: 'Payments', question: 'Are BELORA gift cards redeemable?', answer: 'The gift-card page currently creates a shareable note only. It does not collect payment or issue a redeemable balance.' },
  { category: 'For salons', question: 'Where can salon owners manage bookings?', answer: 'Open the Salon portal and sign in with an owner account. The demo owner account is shown on the sign-in screen; owner access is separate from client accounts.' }
];

export function HelpCenter() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All topics');
  const categories = ['All topics', 'Booking', 'Changes', 'Payments', 'For salons'];
  const normalized = query.trim().toLowerCase();
  const visibleTopics = helpTopics.filter(topic => (category === 'All topics' || topic.category === category) && (!normalized || `${topic.question} ${topic.answer} ${topic.category}`.toLowerCase().includes(normalized)));
  return <main className="page-shell extra-page help-page">
    <Breadcrumb>Help center</Breadcrumb>
    <section className="help-hero"><div className="eyebrow"><span className="eyebrow-dot"/> HERE WHEN YOU NEED US</div><h1>A little help<br/><em>goes a long way.</em></h1><p>Clear answers for finding a salon, booking a visit and managing your appointments.</p><label className="help-search"><Search size={17}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search booking, payments, changes…" aria-label="Search help articles"/>{query&&<button type="button" onClick={() => setQuery('')} aria-label="Clear search">×</button>}</label></section>
    <section className="help-content"><div className="help-filters" role="group" aria-label="Help topics">{categories.map(item => <button type="button" key={item} className={category === item ? 'active' : ''} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div><div className="help-questions">{visibleTopics.map((topic, index) => <details className="help-question" key={topic.question}><summary><span><small>{topic.category.toUpperCase()} · 0{index + 1}</small><b>{topic.question}</b></span><span className="help-plus" aria-hidden="true">+</span></summary><p>{topic.answer}</p></details>)}{!visibleTopics.length&&<div className="extra-empty">No answers match “{query}”. Try a shorter search or browse all topics.</div>}</div></section>
    <section className="help-contact"><div><div className="eyebrow">STILL LOOKING?</div><h2>We’ll point you in the right direction.</h2><p>For a specific booking, contact the salon listed on its profile. For help using the demo, send us a note.</p></div><a className="button button-dark" href="mailto:hello@belora.example?subject=BELORA%20help">Contact BELORA <ArrowUpRight size={15}/></a></section>
  </main>;
}

export function ForSalons() {
  const capabilities = [
    { icon: CalendarDays, title: 'A clearer appointment day', text: 'Review bookings by client, service, professional, date and status. Update an appointment as it moves through your day.' },
    { icon: Users, title: 'A thoughtful client list', text: 'See the customers who booked at your salon, their visit history and the services they chose.' },
    { icon: Scissors, title: 'A menu that stays current', text: 'Keep service names, descriptions, duration and MAD pricing together in the salon portal.' }
  ];
  const steps = [
    { number: '01', title: 'Explore the portal', text: 'Open the salon dashboard and see how appointments, customers and services fit together.' },
    { number: '02', title: 'Try the demo account', text: 'Use the demo owner login shown on the sign-in page to explore the sample salon workflow.' },
    { number: '03', title: 'Tell us what your team needs', text: 'Use the help center to review current demo limits and the features that are already connected.' }
  ];
  return <main className="page-shell extra-page salon-owner-page">
    <Breadcrumb>For salons</Breadcrumb>
    <section className="salon-owner-hero">
      <div className="salon-owner-copy"><div className="eyebrow"><span className="eyebrow-dot"/> FOR THE PEOPLE BEHIND THE CHAIR</div><h1>Good work deserves<br/><em>a little more ease.</em></h1><p>BELORA brings your service menu, appointment list and salon clients into one calm place. Take a look around the current salon portal.</p><div className="salon-owner-actions"><Link className="button button-dark" to="/manage">Open salon portal <ArrowRight size={16}/></Link><Link className="text-link" to="/help">Read the salon FAQs <ArrowUpRight size={14}/></Link></div><div className="salon-owner-note"><span>✦</span><p>This is a working demo. Public salon registration and online payments are not connected yet.</p></div></div>
      <div className="salon-owner-photo"><img src="/images/belora-editorial-studio.png" alt="A light-filled BELORA salon studio with warm arches and considered details"/><span className="salon-photo-caption"><small>THE BELORA SALON PORTAL</small><b>More time for the good work.</b></span><span className="salon-photo-stamp">MADE FOR<br/>SALON TEAMS</span></div>
    </section>
    <section className="salon-owner-features"><div className="extra-section-heading"><div><div className="eyebrow">A LITTLE MORE ROOM TO RUN THINGS</div><h2>The essentials, in one place.</h2><p>Explore the tools that are already part of this BELORA build.</p></div><span className="offer-count"><Sparkles size={16}/> The salon portal</span></div><div className="salon-feature-grid">{capabilities.map(({icon:Icon,title,text},index)=><article className="salon-feature-card" key={title}><span className="salon-feature-number">0{index+1}</span><span className="salon-feature-icon"><Icon size={19}/></span><h3>{title}</h3><p>{text}</p></article>)}</div></section>
    <section className="salon-owner-steps"><div><div className="eyebrow">TAKE A LOOK AROUND</div><h2>Start with the demo.</h2><p>See how the existing tools work before deciding what your team would need next.</p><Link className="button" to="/manage">Visit the salon portal <ArrowRight size={15}/></Link></div><div className="salon-steps-list">{steps.map(step=><article key={step.number}><span>{step.number}</span><div><h3>{step.title}</h3><p>{step.text}</p></div></article>)}</div></section>
    <section className="salon-owner-bottom"><div><div className="eyebrow">CURRENT DEMO DETAILS</div><h2>Built to explore, with the limits in view.</h2><p>The portal works with the local demo data. Adding a new salon from the public site, salon-owner registration, production messaging and online checkout still need to be connected.</p></div><div className="salon-owner-bottom-actions"><Link className="button button-dark" to="/login">See demo sign-in <ArrowRight size={15}/></Link><Link className="text-link" to="/explore">Browse the salon directory <ArrowUpRight size={14}/></Link></div></section>
  </main>;
}

const servicePages = {
  hair: {
    title: 'Hair & styling', eyebrow: 'GOOD HAIR, YOUR WAY', heading: <>Find your <em>hair place.</em></>,
    intro: 'From a thoughtful cut to a soft color refresh, find a hair studio and a professional who listens first.',
    terms: ['hair', 'color', 'styling', 'cut', 'blow'], image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=85',
    alt: 'A hair professional creating a soft, polished salon look', accent: 'The right cut can feel like coming back to yourself.'
  },
  nails: {
    title: 'Nails & nail art', eyebrow: 'SMALL DETAILS, BIG FEELING', heading: <>A little room<br/>for <em>nail joy.</em></>,
    intro: 'Browse careful manicures, long-wear color and expressive nail art from independent studios.',
    terms: ['nail'], image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=1200&q=85',
    alt: 'A clean, glossy blush manicure in a nail studio', accent: 'A fresh set. A quiet hour. A color that feels like you.'
  },
  skin: {
    title: 'Skin, brows & lashes', eyebrow: 'A SOFTER KIND OF SELF-CARE', heading: <>Make time for<br/><em>yourself.</em></>,
    intro: 'Find gentle facials and considered brow or lash services, with clear details before you book.',
    terms: ['skin', 'facial', 'brow', 'lash'], image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1200&q=85',
    alt: 'A relaxing facial treatment in a softly lit studio', accent: 'Choose the treatment that fits your day and your own pace.'
  },
  makeup: {
    title: 'Makeup artistry', eyebrow: 'YOUR LOOK, YOUR LIGHT', heading: <>Make room for<br/><em>your glow.</em></>,
    intro: 'Find makeup artists for a soft everyday finish, a personal lesson or a special occasion.',
    terms: ['makeup', 'make-up', 'bridal'], image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=85',
    alt: 'A makeup artist creating a soft occasion look', accent: 'A look that still feels like you.'
  },
  wellness: {
    title: 'Massage & wellness', eyebrow: 'SLOW DOWN, FEEL BETTER', heading: <>Find your softer<br/><em>side of care.</em></>,
    intro: 'Browse restorative massage, body treatments and hammam-inspired rituals with clear timings and prices.',
    terms: ['massage', 'body care', 'hammam', 'wellness'], image: 'https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&w=1200&q=85',
    alt: 'A quiet spa room prepared for a restorative treatment', accent: 'Take a moment to arrive in your own time.'
  },
  bridal: {
    title: 'Bridal beauty', eyebrow: 'A DAY THAT FEELS LIKE YOU', heading: <>For your day<br/>and <em>every detail.</em></>,
    intro: 'Meet makeup artists and stylists for thoughtful wedding trials, soft updos and occasion-ready finishing touches.',
    terms: ['bridal', 'wedding', 'updo'], image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=85',
    alt: 'A polished beauty look for a special day', accent: 'A calm plan makes room for the moment.'
  },
  color: {
    title: 'Hair color', eyebrow: 'COLOR THAT FEELS LIKE YOU', heading: <>A fresh tone,<br/><em>your own way.</em></>,
    intro: 'Compare glosses, dimensional color and soft highlights from hair specialists across Morocco.',
    terms: ['color', 'gloss', 'tone', 'highlight', 'balayage'], image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=85',
    alt: 'A hair professional creating soft color and shine', accent: 'A good color conversation begins with listening.'
  },
  hairCare: {
    title: 'Hair care & scalp', eyebrow: 'CARE THAT STARTS AT THE ROOT', heading: <>A little more<br/><em>hair care.</em></>,
    intro: 'Find soothing scalp resets, nourishing masks and curl care shaped around your everyday routine.',
    terms: ['hair care', 'scalp', 'mask', 'curl', 'nourishing'], image: 'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?auto=format&fit=crop&w=1200&q=85',
    alt: 'Natural hair with soft movement in warm salon light', accent: 'Good care begins with listening to your hair.'
  },
  nailArt: {
    title: 'Nail art & details', eyebrow: 'A LITTLE ROOM FOR EXPRESSION', heading: <>Make space for<br/><em>small details.</em></>,
    intro: 'Browse fine-line designs, soft chrome and personal details from nail artists across Morocco.',
    terms: ['nail art', 'chrome', 'fine-line', 'detail', 'floral'], image: 'https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=1200&q=85',
    alt: 'A delicate nail-art detail finished in a salon', accent: 'A tiny detail can feel like the whole look.'
  },
  facials: {
    title: 'Facials & skin rituals', eyebrow: 'A SOFTER KIND OF RESET', heading: <>Make time for<br/><em>your skin.</em></>,
    intro: 'Compare gentle hydration, brightening and restorative facial rituals with clear service details.',
    terms: ['facial', 'hydration', 'skin consultation', 'enzyme'], image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1200&q=85',
    alt: 'A gentle facial treatment in a softly lit studio', accent: 'Choose a treatment that fits your comfort and your day.'
  },
  browsLashes: {
    title: 'Brows & lashes', eyebrow: 'SOFTLY DEFINED, ALWAYS YOU', heading: <>A little detail<br/>around <em>the eyes.</em></>,
    intro: 'Meet brow and lash specialists for natural shaping, gentle tinting and lifted definition.',
    terms: ['brow', 'lash', 'lamination', 'tint'], image: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1200&q=85',
    alt: 'Softly defined brows and lashes in natural light', accent: 'A considered finish, shaped around you.'
  }
};

function serviceMatches(service, terms) {
  const text = `${service.name} ${service.category} ${service.description}`.toLowerCase();
  return terms.some(term => text.includes(term));
}

function ServiceCategoryPage({ kind }) {
  const page = servicePages[kind];
  const [salons, setSalons] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.all([
      fetch(`${API}/salons`).then(response => response.ok ? response.json() : []),
      fetch(`${API}/services`).then(response => response.ok ? response.json() : [])
    ]).then(([salonList, serviceList]) => { setSalons(salonList); setServices(serviceList); }).catch(() => { setSalons([]); setServices([]); }).finally(() => setLoading(false));
  }, []);
  const matchedServices = useMemo(() => services.filter(service => serviceMatches(service, page.terms)).sort((a,b) => Number(a.price)-Number(b.price)), [services, page]);
  const matchedSalonIds = new Set(matchedServices.map(service => service.salon_id));
  const matchedSalons = salons.filter(salon => matchedSalonIds.has(salon.id));
  return <main className={`page-shell extra-page service-landing service-landing-${kind}`}>
    <Breadcrumb>{page.title}</Breadcrumb>
    <section className="service-landing-hero"><div className="service-landing-copy"><div className="eyebrow"><span className="eyebrow-dot"/> {page.eyebrow}</div><h1>{page.heading}</h1><p>{page.intro}</p><div className="service-landing-actions"><Link className="button button-dark" to="/ritual-finder">Help me choose <Sparkles size={15}/></Link><Link className="text-link" to="/services">See every service <ArrowUpRight size={14}/></Link></div><div className="service-landing-facts"><span><b>{matchedServices.length}</b> bookable services</span><span><b>{matchedSalons.length}</b> studios to explore</span></div></div><div className="service-landing-image"><img src={page.image} alt={page.alt}/><span><Sparkles size={14}/>{page.accent}</span></div></section>
    <section className="service-landing-results"><div className="extra-section-heading"><div><div className="eyebrow">A FEW GOOD PLACES TO BEGIN</div><h2>Find a treatment that feels right.</h2><p>Prices and timings are taken from the current salon menu.</p></div><Link className="text-link" to="/explore">Explore all salons <ArrowRight size={14}/></Link></div>{loading?<div className="extra-empty">Finding services in the salon menus…</div>:matchedServices.length?<div className="ritual-service-grid">{matchedServices.slice(0,6).map(service=><Link to={`/salons/${service.salon_id}?book=1&service=${service.id}`} className="ritual-service-card" key={service.id}><span className="ritual-service-icon"><Scissors size={17}/></span><small>{service.category} · {service.city}</small><h3>{service.name}</h3><p>{service.salon_name} · {service.duration} min</p><div><strong>{money(service.price)}</strong><span>See times <ArrowUpRight size={14}/></span></div></Link>)}</div>:<div className="extra-empty">There are no matching services in the current menu yet. <Link className="text-link" to="/services">Browse all services <ArrowRight size={14}/></Link></div>}</section>
    <section className="service-landing-salons"><div className="extra-section-heading"><div><div className="eyebrow">MEET THE STUDIOS</div><h2>Good people, thoughtful places.</h2></div><span className="offer-count"><MapPin size={15}/>{matchedSalons.length} studios</span></div><div className="service-landing-salon-grid">{matchedSalons.slice(0,3).map(salon=><Link className="service-landing-salon" to={`/salons/${salon.id}`} key={salon.id}><img src={salon.image} alt={salon.name} loading="lazy"/><span className="city-card-shade"/><span><small>{salon.category} · {salon.city}</small><b>{salon.name}</b><i><Star size={13} fill="currentColor"/> {salon.rating} · View studio <ArrowRight size={13}/></i></span></Link>)}</div></section>
  </main>;
}

export function HairPage() { return <ServiceCategoryPage kind="hair"/>; }
export function NailsPage() { return <ServiceCategoryPage kind="nails"/>; }
export function SkinPage() { return <ServiceCategoryPage kind="skin"/>; }
export function MakeupPage() { return <ServiceCategoryPage kind="makeup"/>; }
export function WellnessPage() { return <ServiceCategoryPage kind="wellness"/>; }
export function BridalPage() { return <ServiceCategoryPage kind="bridal"/>; }
export function HairColorPage() { return <ServiceCategoryPage kind="color"/>; }
export function HairCarePage() { return <ServiceCategoryPage kind="hairCare"/>; }
export function NailArtPage() { return <ServiceCategoryPage kind="nailArt"/>; }
export function FacialsPage() { return <ServiceCategoryPage kind="facials"/>; }
export function BrowsLashesPage() { return <ServiceCategoryPage kind="browsLashes"/>; }

const cityGuides = {
  casablanca: { name: 'Casablanca', mood: 'Find a little calm in the city.', image: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1400&q=85', copy: 'From a fresh haircut to a considered manicure, explore Casablanca studios and find a time that works for you.' },
  rabat: { name: 'Rabat', mood: 'Make space for a softer day.', image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1400&q=85', copy: 'Browse welcoming beauty studios in Rabat, compare treatments and meet the professionals behind the care.' },
  marrakech: { name: 'Marrakech', mood: 'A little beauty, at your pace.', image: 'https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=1400&q=85', copy: 'Find expressive nail art and thoughtful salon rituals in Marrakech, with clear service details before you book.' },
  tangier: { name: 'Tangier', mood: 'Find your next good hair day.', image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1400&q=85', copy: 'Meet Tangier hair specialists, explore their menus and choose a studio that feels like your kind of place.' },
  fes: { name: 'Fes', mood: 'A gentler way to feel refreshed.', image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1400&q=85', copy: 'Discover Fes facial and brow services, compare prices and book a little time for yourself.' },
  agadir: { name: 'Agadir', mood: 'A softer pace by the coast.', image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1400&q=85', copy: 'Find a relaxed Agadir studio for sun-softened color, thoughtful cuts and a little time for yourself.' },
  meknes: { name: 'Meknes', mood: 'Make a little space for you.', image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=1400&q=85', copy: 'Explore careful manicures, soft color and welcoming beauty studios around Meknes.' },
  oujda: { name: 'Oujda', mood: 'Find a calm moment in Oujda.', image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1400&q=85', copy: 'Browse gentle facial and brow services in Oujda, with clear menus and prices before you book.' },
  tetouan: { name: 'Tetouan', mood: 'A good hair day, your way.', image: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1400&q=85', copy: 'Meet Tetouan stylists who make room for natural texture, easy movement and considered cuts.' },
  essaouira: { name: 'Essaouira', mood: 'A little color, a little sea air.', image: 'https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=1400&q=85', copy: 'Discover an expressive nail studio and small details inspired by the relaxed rhythm of Essaouira.' },
  kenitra: { name: 'Kenitra', mood: 'Find your own kind of glow.', image: 'https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&w=1400&q=85', copy: 'Explore restorative skin rituals and naturally defined brows in a welcoming Kenitra studio.' },
  'el-jadida': { name: 'El Jadida', mood: 'A fresh finish is close by.', image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1400&q=85', copy: 'Find relaxed hair care in El Jadida, from a fresh cut to a soft shine refresh.' }
};

const addedCityGuides = [
  ['Chefchaouen','Find a softer pace in the blue city.','photo-1570172619644-dfd03ed5d881','Explore a calm local studio for considered skin care, brows and time to yourself.'],
  ['Beni Mellal','A little room to reset.','photo-1521590832167-7bcbfaa6381f','Browse thoughtful cuts and easy styling from a welcoming salon team.'],
  ['Nador','Make time for a little color.','photo-1604654894610-df63bc536371','Find careful manicures, long-wear color and small artful details.'],
  ['Taza','A gentle moment, close by.','photo-1570172619644-dfd03ed5d881','Discover facial care and naturally shaped brows in a friendly local studio.'],
  ['Safi','A fresh finish by the sea.','photo-1560066984-138dadb4c035','Meet a relaxed hair team for a fresh cut, soft color or an easy finish.'],
  ['Settat','Your look, your kind of light.','photo-1522337360788-8b13dee7a37e','Explore makeup artistry for everyday polish, lessons and special occasions.'],
  ['Khouribga','Find your own kind of good hair day.','photo-1521590832167-7bcbfaa6381f','Browse considered cuts, healthy shine and simple styling in Khouribga.'],
  ['Larache','A little glow for the day ahead.','photo-1522337360788-8b13dee7a37e','Discover thoughtful makeup looks and a calm place to get ready.'],
  ['Ksar El Kebir','Small details, all your own.','photo-1610992015732-2449b76344bc','Find neat nail care, glossy color and delicate designs close to home.'],
  ['Berkane','Let the afternoon slow down.','photo-1600334129128-685c5582fd35','Explore restorative massage and body rituals from a welcoming wellness studio.'],
  ['Taourirt','A calm place to feel refreshed.','photo-1570172619644-dfd03ed5d881','Browse hydration facials, skin care and soft brow shaping in Taourirt.'],
  ['Guelmim','A fresh shape, at your pace.','photo-1521590832167-7bcbfaa6381f','Meet local stylists for tailored cuts, nourishment and easy movement.'],
  ['Dakhla','A little color by the lagoon.','photo-1604654894610-df63bc536371','Find relaxed nail care and expressive color inspired by the coast.'],
  ['Laayoune','Make room for your own glow.','photo-1522337360788-8b13dee7a37e','Explore fresh makeup, soft definition and special-day finishing touches.'],
  ['Taroudant','A warmer kind of wellness.','photo-1600334129128-685c5582fd35','Discover massage and nourishing body care in a quiet, restorative setting.'],
  ['Tiznit','A gentle ritual, just for you.','photo-1570172619644-dfd03ed5d881','Browse facial treatments and natural brow services in a calm local studio.'],
  ['Sefrou','Good hair, close to home.','photo-1560066984-138dadb4c035','Find a thoughtful cut, subtle color or healthy-shine refresh around Sefrou.'],
  ['Ifrane','Take a little time to unwind.','photo-1600334129128-685c5582fd35','Explore restorative massage and body treatments in a cozy mountain setting.'],
  ['Errachidia','A neat finish, your way.','photo-1610992015732-2449b76344bc','Meet a local nail team for careful prep, soft color and artful detail.'],
  ['Ouarzazate','A special day, made personal.','photo-1522337360788-8b13dee7a37e','Find makeup artists and stylists for wedding trials and occasion looks.']
];
for (const [name,mood,image,copy] of addedCityGuides) {
  const slug = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  cityGuides[slug] = { name, mood, image:`https://images.unsplash.com/${image}?auto=format&fit=crop&w=1400&q=85`, copy };
}

const nextAddedCityGuides = [
  ['Mohammedia','A little sea air, a little time for you.','photo-1560066984-138dadb4c035','Explore a breezy local studio for polished cuts, soft color and easy styling.'],
  ['Temara','Find your own kind of glow.','photo-1570172619644-dfd03ed5d881','Browse gentle facials and natural brow care at a welcoming skin studio.'],
  ['Skhirat','Let the afternoon slow down.','photo-1600334129128-685c5582fd35','Find restorative massage and nourishing body care close to the coast.'],
  ['Sidi Slimane','Small details, all your own.','photo-1604654894610-df63bc536371','Explore careful manicures, glossy color and delicate nail-art finishing.'],
  ['Sidi Kacem','A fresh shape, at your pace.','photo-1521590832167-7bcbfaa6381f','Meet local stylists for thoughtful cuts, soft finishes and healthy shine.'],
  ['Youssoufia','Your look, your kind of light.','photo-1522337360788-8b13dee7a37e','Discover everyday makeup, personal lessons and occasion-ready artistry.'],
  ['Ben Guerir','Make room for a slower moment.','photo-1600334129128-685c5582fd35','Find massage and body rituals from a restorative local wellness studio.'],
  ['Khemisset','A calmer kind of skin care.','photo-1570172619644-dfd03ed5d881','Browse hydration facials, skin care and softly defined brows.'],
  ['Azrou','A little color, a little cedar air.','photo-1610992015732-2449b76344bc','Meet a nail team for natural care, soft color and artful details.'],
  ['Midelt','A good hair day, close to home.','photo-1560066984-138dadb4c035','Explore personalized cuts, nourishing treatments and wearable color.'],
  ['Zagora','A warm oasis for a little reset.','photo-1600334129128-685c5582fd35','Find restorative massage and gentle body treatments in Zagora.'],
  ['Tata','A gentle ritual in the oasis.','photo-1570172619644-dfd03ed5d881','Discover facial care and natural brow services in a calm local studio.'],
  ['Tan-Tan','A fresh finish by the coast.','photo-1604654894610-df63bc536371','Browse neat manicures and expressive color from a relaxed coastal atelier.'],
  ['Smara','A little light for your next look.','photo-1522337360788-8b13dee7a37e','Find soft glam, makeup lessons and special-occasion artistry.'],
  ['Guercif','Let your natural texture lead.','photo-1521590832167-7bcbfaa6381f','Meet a hair team for curl care, thoughtful cuts and healthy-looking shine.'],
  ['Al Hoceima','A softer pace by the Mediterranean.','photo-1600334129128-685c5582fd35','Explore restorative massage and nourishing rituals in a coastal studio.'],
  ['Sidi Bennour','A calm place to feel refreshed.','photo-1570172619644-dfd03ed5d881','Find gentle facials and softly defined brows close to home.'],
  ['El Kelaa des Sraghna','Find your own kind of easy.','photo-1560066984-138dadb4c035','Browse fresh cuts, smooth finishes and subtle color from local stylists.'],
  ['Bouskoura','Make room for your own glow.','photo-1522337360788-8b13dee7a37e','Discover natural makeup, occasion looks and thoughtful bridal trials.'],
  ['Oued Zem','A neat finish, just for you.','photo-1610992015732-2449b76344bc','Find careful manicures, soft gel color and tiny personal details.']
];
for (const [name,mood,image,copy] of nextAddedCityGuides) {
  const slug = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  cityGuides[slug] = { name, mood, image:`https://images.unsplash.com/${image}?auto=format&fit=crop&w=1400&q=85`, copy };
}

export function CityGuide() {
  const { slug } = useParams();
  const city = cityGuides[slug];
  const photo = useCityPhoto(city?.name);
  const [directory, setDirectory] = useState({ salons: [], services: [], professionals: [] });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.all(['salons','services','professionals'].map(resource => fetch(`${API}/${resource}`).then(response => response.ok ? response.json() : [])))
      .then(([salons,services,professionals]) => setDirectory({salons,services,professionals}))
      .catch(() => setDirectory({salons:[],services:[],professionals:[]}))
      .finally(() => setLoading(false));
  }, []);
  const places = city ? directory.salons.filter(salon => salon.city.toLowerCase() === city.name.toLowerCase()) : [];
  const cityServices = city ? directory.services.filter(service => service.city?.toLowerCase() === city.name.toLowerCase()) : [];
  const cityProfessionals = city ? directory.professionals.filter(person => person.city?.toLowerCase() === city.name.toLowerCase()) : [];
  if (!city) return <main className="page-shell extra-page"><Breadcrumb>Cities</Breadcrumb><div className="extra-empty">This city guide isn’t in the current directory. <Link className="text-link" to="/locations">Browse all cities <ArrowRight size={14}/></Link></div></main>;
  return <main className="page-shell extra-page city-guide-page">
    <Breadcrumb><Link to="/locations">Cities</Link><span>/</span>{city.name}</Breadcrumb>
    <section className="city-guide-hero">{photo?<img src={photo.largeImage} alt={photo.alt} />:<span className="city-guide-photo-placeholder"/>}<span className="city-guide-shade"/><div><div className="eyebrow">THE BELORA CITY GUIDE · MOROCCO</div><h1>{city.mood}</h1><p>{city.copy}</p><a className="button button-dark" href="#city-salons">Explore {city.name} <ArrowRight size={15}/></a></div><span className="city-guide-label"><MapPin size={14}/>{city.name}</span>{photo&&<a className="city-guide-photo-credit" href={photo.sourcePage} target="_blank" rel="noreferrer">Photo: Wikimedia Commons</a>}</section>
    <section className="city-guide-list" id="city-salons"><div className="extra-section-heading"><div><div className="eyebrow">PLACES IN {city.name.toUpperCase()}</div><h2>A lovely place is closer than you think.</h2><p>Meet local professionals and browse the current service menus.</p></div><span className="offer-count"><MapPin size={15}/>{places.length} {places.length===1?'studio':'studios'} · {cityServices.length} services</span></div>{loading?<div className="extra-empty">Finding studios in {city.name}…</div>:places.length?<div className="city-guide-grid">{places.map(salon=>{const salonServices=cityServices.filter(service=>service.salon_id===salon.id);const salonPeople=cityProfessionals.filter(person=>person.salon_id===salon.id);return <Link className="city-guide-card" to={`/salons/${salon.id}`} key={salon.id}><div><img src={salon.image} alt={salon.name} loading="lazy"/><span className="image-label">{salon.category}</span></div><section><span className="rating"><Star size={13} fill="currentColor"/> {salon.rating} <small>({salon.review_count} reviews)</small></span><h3>{salon.name}</h3><p>{salon.description}</p><div className="city-card-details"><span><Users size={13}/>{salonPeople.length||salon.professional_count||0} professionals</span><span><Scissors size={13}/>{salonServices.length} services</span></div><div className="city-card-service-list">{salonServices.slice(0,3).map(service=><span key={service.id}>{service.name} <b>{money(service.price)}</b></span>)}</div><div className="city-card-team">{salonPeople.slice(0,3).map(person=><span key={person.id}><img src={person.image} alt="" loading="lazy"/>{person.name}</span>)}</div><span className="text-link">View studio <ArrowRight size={14}/></span></section></Link>})}</div>:<div className="extra-empty">No studios are listed here yet. <Link className="text-link" to="/explore">Browse the full directory <ArrowRight size={14}/></Link></div>}</section>
    <section className="city-guide-bottom"><div><div className="eyebrow">LET BELORA HELP YOU CHOOSE</div><h2>Have a treatment in mind?</h2><p>Tell the booking Copilot what you want and it can help you find a matching salon in {city.name}.</p></div><Link className="button button-dark" to="/ritual-finder">Find my ritual <Sparkles size={15}/></Link></section>
  </main>;
}

const ritualChoices = [
  { key: 'hair', title: 'Hair & styling', text: 'Cuts, color and a polished finish', icon: Sparkles, terms: servicePages.hair.terms },
  { key: 'hairCare', title: 'Hair & scalp care', text: 'Scalp resets, masks and curl care', icon: Sparkles, terms: servicePages.hairCare.terms },
  { key: 'nails', title: 'Nails', text: 'Manicure, gel and nail art', icon: Heart, terms: servicePages.nails.terms },
  { key: 'nailArt', title: 'Nail art', text: 'Fine lines, chrome and tiny details', icon: Heart, terms: servicePages.nailArt.terms },
  { key: 'skin', title: 'Skin, brows & lashes', text: 'Facials and considered details', icon: Users, terms: servicePages.skin.terms },
  { key: 'facials', title: 'Facials', text: 'Hydration and gentle skin rituals', icon: Sparkles, terms: servicePages.facials.terms },
  { key: 'browsLashes', title: 'Brows & lashes', text: 'Natural shape, tint and lift', icon: Users, terms: servicePages.browsLashes.terms },
  { key: 'makeup', title: 'Makeup', text: 'Everyday polish and special occasions', icon: Sparkles, terms: servicePages.makeup.terms },
  { key: 'wellness', title: 'Massage & wellness', text: 'Restorative rituals and body care', icon: Heart, terms: servicePages.wellness.terms },
  { key: 'bridal', title: 'Bridal beauty', text: 'Trials, wedding looks and soft updos', icon: Star, terms: servicePages.bridal.terms }
];

export function RitualFinder() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(0);
  const [kind, setKind] = useState('');
  const [city, setCity] = useState('');
  const [budget, setBudget] = useState('any');
  useEffect(() => { fetch(`${API}/services`).then(response => response.ok ? response.json() : []).then(setServices).catch(() => setServices([])).finally(() => setLoading(false)); }, []);
  const cities = [...new Set(services.map(service => service.city).filter(Boolean))].sort();
  const choice = ritualChoices.find(item => item.key === kind);
  const results = choice ? services.filter(service => serviceMatches(service, choice.terms) && (!city || service.city === city) && (budget === 'any' || Number(service.price) <= Number(budget))).sort((a,b) => Number(a.price)-Number(b.price)).slice(0,6) : [];
  const reset = () => { setStep(0); setKind(''); setCity(''); setBudget('any'); };
  return <main className="page-shell extra-page ritual-finder-page">
    <Breadcrumb>Ritual finder</Breadcrumb>
    <section className="ritual-finder-hero"><div className="eyebrow"><span className="eyebrow-dot"/> A GOOD PLACE TO BEGIN</div><h1>Let’s find your<br/><em>feel-good.</em></h1><p>Three little choices can help narrow the salon menu to something that fits your day.</p></section>
    <section className="ritual-wizard" aria-live="polite"><div className="ritual-progress"><span style={{width:`${step===3?100:(step+1)*25}%`}}/><small>{step===3?'YOUR SHORTLIST':`STEP ${step+1} OF 3`}</small></div>{step===0&&<><div className="ritual-question"><div className="eyebrow">FIRST, WHAT ARE YOU IN THE MOOD FOR?</div><h2>Choose a little direction.</h2></div><div className="ritual-choice-grid">{ritualChoices.map(({key,title,text,icon:Icon})=><button key={key} className={`ritual-choice ${kind===key?'selected':''}`} onClick={()=>{setKind(key);setStep(1)}}><span><Icon size={20}/></span><b>{title}</b><small>{text}</small><ArrowRight size={15}/></button>)}</div></>}{step===1&&<><div className="ritual-question"><div className="eyebrow">WHERE WOULD YOU LIKE TO GO?</div><h2>Pick your city.</h2></div><div className="ritual-city-grid"><button className={!city?'selected':''} onClick={()=>{setCity('');setStep(2)}}><span>✦</span><b>Anywhere</b><small>Show every city</small></button>{cities.map(item=><button className={city===item?'selected':''} key={item} onClick={()=>{setCity(item);setStep(2)}}><MapPin size={17}/><b>{item}</b><small>Explore studios nearby</small></button>)}</div><div className="ritual-step-actions"><button className="text-link" onClick={()=>setStep(0)}><ArrowLeft size={14}/> Back</button></div></>}{step===2&&<><div className="ritual-question"><div className="eyebrow">ONE LAST DETAIL</div><h2>What feels good for your budget?</h2><p>Choose a maximum service price in MAD. You can also keep every option open.</p></div><div className="ritual-budget-options">{[['any','Any price'],['300','Up to 300 MAD'],['500','Up to 500 MAD'],['800','Up to 800 MAD']].map(([value,label])=><button className={budget===value?'selected':''} key={value} onClick={()=>setBudget(value)}>{label}{budget===value&&<Check size={15}/>}</button>)}</div><div className="ritual-step-actions"><button className="text-link" onClick={()=>setStep(1)}><ArrowLeft size={14}/> Back</button><button className="button button-dark" onClick={()=>setStep(3)}>Show my shortlist <ArrowRight size={15}/></button></div></>}{step===3&&<><div className="ritual-question"><div className="eyebrow">YOUR LITTLE SHORTLIST</div><h2>{results.length?`A few good ${kind==='nails'?'nail':'salon'} moments.`:'Let’s open up the options.'}</h2><p>{loading?'Still checking the menu…':`${choice?.title} · ${city||'all cities'} · ${budget==='any'?'all prices':`up to ${budget} MAD`}`}</p></div>{loading?<div className="extra-empty">Finding a service that fits…</div>:results.length?<div className="ritual-service-grid">{results.map(service=><Link to={`/salons/${service.salon_id}?book=1&service=${service.id}`} className="ritual-service-card" key={service.id}><span className="ritual-service-icon"><Scissors size={17}/></span><small>{service.category} · {service.city}</small><h3>{service.name}</h3><p>{service.salon_name} · {service.duration} min</p><div><strong>{money(service.price)}</strong><span>See times <ArrowUpRight size={14}/></span></div></Link>)}</div>:<div className="extra-empty">No services match all three choices. Try a higher budget or a different city.</div>}<div className="ritual-step-actions"><button className="text-link" onClick={()=>setStep(2)}><ArrowLeft size={14}/> Adjust choices</button><button className="button button-light" onClick={reset}>Start again</button></div></>}</section>
    <section className="ritual-finder-footer"><div><div className="eyebrow">YOU’RE ALWAYS IN CONTROL</div><h2>Choose what feels right to you.</h2><p>The shortlist uses the current BELORA salon menu. You can review the full service details and available appointment times before confirming.</p></div><Link className="text-link" to="/explore">Browse salons instead <ArrowRight size={14}/></Link></section>
  </main>;
}

const bookingSteps = [
  { icon: Search, number: '01', title: 'Find your place', text: 'Browse salons, professionals or treatments. Compare locations and service details in one place.' },
  { icon: Scissors, number: '02', title: 'Choose your ritual', text: 'Open a salon menu to see each service’s price, duration and the professionals who offer it.' },
  { icon: CalendarDays, number: '03', title: 'Pick a real available time', text: 'The booking flow checks the professional’s working hours, breaks and existing appointments.' },
  { icon: Check, number: '04', title: 'Confirm and keep track', text: 'Finish your details to confirm the appointment, then review it from your BELORA account.' }
];

export function HowItWorks() {
  return <main className="page-shell extra-page how-it-works-page">
    <Breadcrumb>How booking works</Breadcrumb>
    <section className="booking-guide-hero"><div><div className="eyebrow"><span className="eyebrow-dot"/> A GOOD VISIT STARTS HERE</div><h1>From a little idea<br/>to <em>your time.</em></h1><p>Finding a salon and confirming an appointment is simple. Here’s what happens along the way.</p><Link className="button button-dark" to="/explore">Start exploring <ArrowRight size={15}/></Link></div><div className="booking-guide-preview"><img src="/media/belora-story-motion.png" alt="Animated preview of the BELORA salon booking experience"/><span><Sparkles size={14}/> BELORA, from browse to booked</span></div></section>
    <section className="booking-guide-steps"><div className="extra-section-heading"><div><div className="eyebrow">FOUR SMALL STEPS</div><h2>Your appointment, made clear.</h2><p>Review the details before you confirm.</p></div><Link className="text-link" to="/help">Need a hand? Visit Help Center <ArrowRight size={14}/></Link></div><div className="booking-step-grid">{bookingSteps.map(({icon:Icon,number,title,text})=><article key={number}><span className="booking-step-number">{number}</span><span className="booking-step-icon"><Icon size={19}/></span><h3>{title}</h3><p>{text}</p></article>)}</div></section>
    <section className="booking-guide-note"><div><div className="eyebrow">A FEW THINGS TO KNOW</div><h2>Clear details, no surprises.</h2></div><ul><li>Prices and service durations come from each salon’s menu.</li><li>Available times are checked in the booking flow before you confirm.</li><li>Online payment is not connected in this demo; confirm payment arrangements with the salon.</li></ul></section>
    <section className="booking-guide-cta"><div><h2>Your next little ritual is out there.</h2><p>Tell BELORA what you have in mind and find a place to begin.</p></div><Link className="button" to="/ritual-finder">Find my ritual <Sparkles size={15}/></Link></section>
  </main>;
}



