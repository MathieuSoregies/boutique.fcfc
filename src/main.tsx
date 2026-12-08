import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowRight, Check, Minus, Plus, Shirt, ShoppingBag, X } from 'lucide-react';
import './style.css';

const logoDark = new URL('./img/logo-fontaine-noir.png', import.meta.url).href;
const logoLight = new URL('./img/logo-fcfc-blanc.png', import.meta.url).href;
const jerseyPhotos = {
  Face: new URL('./img/maillot-2027-avant.jpg', import.meta.url).href,
  Dos: new URL('./img/maillot-2027-arriere.jpg', import.meta.url).href,
};

type Product = { id: number; name: string; category: string; price: number; image?: string };

const products: Product[] = [
  { id: 1, name: 'Maillot FCFC 2027', category: 'Maillots', price: 39, image: jerseyPhotos.Face },
  { id: 2, name: 'Short d’entraînement', category: 'Entraînement', price: 29 },
  { id: 3, name: 'Veste de survêtement', category: 'Entraînement', price: 65 },
  { id: 4, name: 'Jogging du club', category: 'Entraînement', price: 45 },
  { id: 5, name: 'Sweat à capuche FCFC', category: 'Supporters', price: 49 },
];
const categories = ['Tout voir', ...new Set(products.map(product => product.category))];

function ProductVisual({ product }: { product: Product }) {
  return product.image
    ? <img src={product.image} alt={product.name} loading="lazy" />
    : <div className="product-placeholder" aria-hidden="true"><Shirt strokeWidth={1.2} /></div>;
}

const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const money = (value: number) => new Intl.NumberFormat('fr-FR', {style:'currency', currency:'EUR', maximumFractionDigits: 2}).format(value);
function App() {
 const [cart, setCart] = useState<Record<string, number>>({});
 const [selectedSizes, setSelectedSizes] = useState<Record<number, string>>({});
 const [jerseyView, setJerseyView] = useState<keyof typeof jerseyPhotos>('Face');
 const [open, setOpen] = useState(false);
 const [category, setCategory] = useState('Tout voir');
 const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [note, setNote] = useState('');
 const count = Object.values(cart).reduce((a,b)=>a+b,0);
 const entries = Object.entries(cart).map(([key, quantity]) => { const [id, size] = key.split(':'); return { product: products.find(p => p.id === Number(id))!, size, quantity, key }; });
 const total = entries.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
 const update = (id:number, size:string, delta:number) => setCart(old=>{ const next={...old}; const key = `${id}:${size}`; next[key]=(next[key]||0)+delta; if(next[key]<=0) delete next[key]; return next; });
 const order = (e:React.FormEvent) => { e.preventDefault(); const lines=entries.map(({product, size, quantity})=>`- ${product.name} — taille ${size} × ${quantity} : ${money(product.price*quantity)}`).join('\n'); const body=`Bonjour,\n\nJe souhaite commander :\n${lines}\n\nTotal indicatif : ${money(total)}\n\nNom : ${name}\nE-mail : ${email}\n${note ? `Précisions : ${note}\n` : ''}\nMerci !`; window.location.href=`mailto:lemaire.mathieu79@gmail.com?subject=${encodeURIComponent('Nouvelle demande de commande')}&body=${encodeURIComponent(body)}`; };
 return <>
 <header className="header">
   <a className="logo" href="#accueil"><img src={logoDark} alt="" width="50" height="50"/><span>FC Fontaine-le-Comte<small>Boutique du club</small></span></a>
   <nav aria-label="Navigation principale"><a href="#collection">Les équipements</a></nav>
   <button className="cart-trigger" onClick={()=>setOpen(true)} aria-label={`Ouvrir le panier, ${count} article(s)`}><ShoppingBag size={19}/><span>Panier</span><em>{count}</em></button>
 </header>
 <main id="accueil">
   <section className="hero">
     <div className="hero-copy">
       <div className="eyebrow"><span></span> BOUTIQUE DU CLUB</div>
       <h1>FC Fontaine-<br/>le-Comte</h1>
       <p>Maillots, tenues d’entraînement et vêtements de supporters. Portez les couleurs du club sur le terrain comme en tribune.</p>
       <a className="button dark" href="#collection">Voir les équipements <ArrowRight size={19}/></a>
     </div>
     <figure className="hero-image">
       <img className="hero-jersey" src={jerseyPhotos[jerseyView]} alt={`Maillot FCFC 2027, vue de ${jerseyView.toLowerCase()}`} width="1106" height="1280"/>
       <figcaption className="jersey-caption">
         <span>Maillot 2027</span>
         <div className="jersey-views" role="group" aria-label="Vue du maillot">
           {(['Face', 'Dos'] as const).map(view =>
             <button key={view} type="button" aria-pressed={jerseyView === view} onClick={() => setJerseyView(view)}>{view}</button>
           )}
         </div>
       </figcaption>
     </figure>
   </section>
   <section className="collection" id="collection">
     <div className="section-heading"><h2>Les équipements</h2><p className="demo-note">Aperçu du catalogue · Articles et tarifs indicatifs</p></div>
     <div className="filters" aria-label="Filtrer les produits">
       {categories.map(c=><button key={c} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}</button>)}
     </div>
     <div className="grid">
       {products.filter(p=>category==='Tout voir'||p.category===category).map(p=>
         <article className="product" key={p.id}>
           <div className="product-image"><ProductVisual product={p}/></div>
           <div className="product-body">
             <div className="product-meta"><div><span>{p.category}</span><h3>{p.name}</h3></div><strong>{money(p.price)}</strong></div>
             <div className="product-actions">
               <label><span>Taille</span><select value={selectedSizes[p.id] || ''} onChange={e=>setSelectedSizes(old=>({...old,[p.id]:e.target.value}))} aria-label={`Taille pour ${p.name}`}><option value="">Choisir</option>{sizes.map(size=><option key={size} value={size}>{size}</option>)}</select></label>
               <button className="product-add" disabled={!selectedSizes[p.id]} onClick={()=>update(p.id,selectedSizes[p.id],1)} aria-label={`Ajouter ${p.name} au panier`}><Plus size={16}/> Ajouter</button>
             </div>
           </div>
         </article>)}
     </div>
   </section>
 </main>
 <footer><a className="logo" href="#accueil"><img src={logoLight} alt="" width="42" height="42"/><span>FC Fontaine-le-Comte</span></a><span>Boutique du club</span></footer>
 {open&&<div className="overlay" onClick={()=>setOpen(false)}><aside className="drawer" role="dialog" aria-modal="true" aria-label="Votre panier" onClick={e=>e.stopPropagation()}><div className="drawer-head"><div><span className="eyebrow">VOTRE SÉLECTION</span><h2>Votre panier<span>.</span></h2></div><button className="icon" onClick={()=>setOpen(false)} aria-label="Fermer"><X/></button></div>{count===0?<div className="empty"><ShoppingBag size={32}/><h3>Votre panier est vide.</h3><p>Choisissez vos vêtements et leur taille pour commencer.</p><button className="button dark" onClick={()=>setOpen(false)}>Découvrir la collection <ArrowRight size={16}/></button></div>:<><div className="cart-items">{entries.map(({product:p, size, quantity, key})=><div className="cart-item" key={key}><div className="cart-visual"><ProductVisual product={p}/></div><div><small>{p.category} · Taille {size}</small><h3>{p.name}</h3><strong>{money(p.price)}</strong><div className="quantity"><button onClick={()=>update(p.id,size,-1)} aria-label={`Retirer un ${p.name} taille ${size}`}><Minus size={14}/></button><span>{quantity}</span><button onClick={()=>update(p.id,size,1)} aria-label={`Ajouter un ${p.name} taille ${size}`}><Plus size={14}/></button></div></div></div>)}</div><div className="cart-total"><span>Total indicatif</span><strong>{money(total)}</strong></div><form onSubmit={order}><label>Votre nom<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Prénom et nom"/></label><label>Votre adresse e-mail<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="vous@exemple.fr"/></label><label>Un petit mot <small>(facultatif)</small><textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Une précision sur votre commande ?"/></label><button className="button dark full" type="submit">Préparer ma commande <ArrowRight size={17}/></button><p className="form-note"><Check size={14}/> Votre application mail s’ouvrira avec votre commande préremplie. Pensez à envoyer le message.</p></form></>}</aside></div>}</>;
}

createRoot(document.getElementById('root')!).render(<App/>);
