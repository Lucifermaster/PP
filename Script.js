const cart=[], cartEl=document.getElementById('cart'), overlay=document.getElementById('overlay');
const open=()=>{cartEl.classList.add('open');overlay.classList.add('show')};
const close=()=>{cartEl.classList.remove('open');overlay.classList.remove('show')};
document.getElementById('openCart').onclick=open;
document.getElementById('closeCart').onclick=close;
overlay.onclick=close;

document.querySelectorAll('.add').forEach(btn=>btn.onclick=()=>{
  const name=btn.dataset.name, price=+btn.dataset.price;
  const found=cart.find(x=>x.name===name);
  found?found.qty++:cart.push({name,price,qty:1});
  render(); open();
});
function render(){
  const count=cart.reduce((s,x)=>s+x.qty,0), total=cart.reduce((s,x)=>s+x.qty*x.price,0);
  document.getElementById('cartCount').textContent=count;
  document.getElementById('subtotal').textContent='₹'+total.toLocaleString('en-IN');
  const box=document.getElementById('cartItems');
  if(!cart.length){box.innerHTML='<div class="empty">Your cart is waiting for something green.</div>';return}
  box.innerHTML=cart.map((x,i)=>`<div class="cart-item"><div class="cart-thumb">V</div><div><h4>${x.name}</h4><small>₹${x.price.toLocaleString('en-IN')}</small><div class="qty"><button onclick="changeQty(${i},-1)">−</button><b>${x.qty}</b><button onclick="changeQty(${i},1)">+</button><button class="remove" onclick="removeItem(${i})">Remove</button></div></div><strong>₹${(x.price*x.qty).toLocaleString('en-IN')}</strong></div>`).join('');
}
window.changeQty=(i,d)=>{cart[i].qty+=d;if(cart[i].qty<=0)cart.splice(i,1);render()};
window.removeItem=i=>{cart.splice(i,1);render()};
document.getElementById('checkout').onclick=()=>{
 if(!cart.length){alert('Your cart is empty.');return}
 alert('Demo checkout: your order total is '+document.getElementById('subtotal').textContent+'.');
};
render();

// === Premium interaction layer ===
const nav=document.querySelector('.nav');
window.addEventListener('scroll',()=>nav.classList.toggle('scrolled',scrollY>10),{passive:true});

document.querySelectorAll('.section').forEach(s=>s.classList.add('reveal'));
const observer=new IntersectionObserver(entries=>{
  entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}});
},{threshold:.12});
document.querySelectorAll('.section').forEach(s=>observer.observe(s));

document.querySelectorAll('.add').forEach(btn=>{
  btn.addEventListener('click',()=>{
    btn.classList.add('added');
    btn.innerHTML='Added to cart <span>✓</span>';
    setTimeout(()=>{btn.classList.remove('added');btn.innerHTML='Add to cart <span>+</span>'},900);
  });
});

// Subtle pointer parallax for the hero artwork.
const art=document.querySelector('.hero-art');
if(art && matchMedia('(pointer:fine)').matches){
  art.addEventListener('pointermove',e=>{
    const r=art.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
    art.style.transform=`perspective(900px) rotateY(${x*3}deg) rotateX(${-y*3}deg)`;
  });
  art.addEventListener('pointerleave',()=>art.style.transform='');
}

// === Mobile menu + theme ===
const menuBtn=document.getElementById('menuBtn'), themeBtn=document.getElementById('themeBtn');
menuBtn?.addEventListener('click',()=>document.querySelector('.nav').classList.toggle('menu-open'));
document.querySelectorAll('.nav nav a').forEach(a=>a.addEventListener('click',()=>document.querySelector('.nav').classList.remove('menu-open')));
const savedTheme=localStorage.getItem('verda-theme');
if(savedTheme==='dark') document.body.classList.add('theme-dark');
themeBtn?.addEventListener('click',()=>{
  document.body.classList.toggle('theme-dark');
  localStorage.setItem('verda-theme',document.body.classList.contains('theme-dark')?'dark':'light');
});

// === Product gallery modal ===
const imageModal=document.getElementById('imageModal'), modalVisual=document.getElementById('modalVisual');
function galleryVisual(view){
  if(view==='leaf') return '<span style="font-size:150px">🌿</span>';
  return '<div class="mini-jar" style="transform:scale(1.35) rotate(2deg)"><div class="mini-lid"></div><div class="mini-body"><b>PARIPURNAM</b><strong>MORINGA</strong><small>'+ (view==='detail'?'PURE LEAF POWDER':'100 g') +'</small></div></div>';
}
document.querySelectorAll('.gallery-open').forEach(b=>b.addEventListener('click',()=>{
  modalVisual.innerHTML=galleryVisual(b.dataset.view); imageModal.classList.add('show');
}));
document.getElementById('closeImage')?.addEventListener('click',()=>imageModal.classList.remove('show'));
imageModal?.addEventListener('click',e=>{if(e.target===imageModal)imageModal.classList.remove('show')});

// === Checkout summary + strict client-side validation ===
const checkoutPage=document.getElementById('checkoutPage'), checkoutSummary=document.getElementById('checkoutSummary'), checkoutTotal=document.getElementById('checkoutTotal');
function updateCheckout(){
  checkoutSummary.innerHTML=cart.length?cart.map(x=>`<div class="order-line"><span>${escapeHtml(x.name)} × ${x.qty}</span><strong>₹${(x.price*x.qty).toLocaleString('en-IN')}</strong></div>`).join(''):'<p class="secure-note">Your cart is empty.</p>';
  checkoutTotal.textContent='₹'+cart.reduce((s,x)=>s+x.price*x.qty,0).toLocaleString('en-IN');
}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]))}
document.getElementById('checkout').onclick=()=>{
  if(!cart.length){alert('Your cart is empty.');return}
  close(); updateCheckout(); checkoutPage.classList.add('show');
};
document.getElementById('closeCheckout').onclick=()=>checkoutPage.classList.remove('show');
document.getElementById('checkoutForm').addEventListener('submit',e=>{
  e.preventDefault();
  const form=e.currentTarget, phone=document.getElementById('phone').value.replace(/\D/g,'');
  const pin=document.getElementById('pincode').value.trim();
  if(phone.length<10 || phone.length>15){alert('Please enter a valid phone number.');return}
  if(!/^\d{6}$/.test(pin)){alert('Please enter a valid 6-digit PIN code.');return}
  const orderId='PP'+Date.now().toString().slice(-7);
  alert('Demo order '+orderId+' created successfully. No payment was processed.');
  form.reset(); cart.length=0; render(); checkoutPage.classList.remove('show');
});
