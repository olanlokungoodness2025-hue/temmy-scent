// ====== SETTINGS: edit these ======
const WHATSAPP_NUMBER = "2348000000000"; // your number, country code first, no + sign
const CURRENCY = "₦";
// The perfume list lives in products.js (if that file is missing the page still opens)
const CATALOG = typeof PRODUCTS !== "undefined" ? PRODUCTS : [];

// ====== FIREBASE: real accounts + "forgot password" emails ======
// Leave empty to use the simple demo login. Fill in all four values from your Firebase project
// (Project settings > Your apps > Web app) to switch on real login and password-reset emails.
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDG_GQ-85hQeIlJCWW2wWLDvQ1Q36PCw7U",
  authDomain: "temmy-scent.firebaseapp.com",
  projectId: "temmy-scent",
  appId: "1:612085842528:web:3f5d5a48ac38bb373c7905"
};
const USE_FIREBASE = Boolean(FIREBASE_CONFIG.apiKey);


// ====== HELPERS ======
const $ = (s) => document.querySelector(s);
const money = (n) => CURRENCY + n.toLocaleString("en-NG");
let cart = [];
try { cart = JSON.parse(localStorage.getItem("temmy-cart")) || []; } catch (e) { cart = []; }
const save = () => { try { localStorage.setItem("temmy-cart", JSON.stringify(cart)); } catch (e) {} };

// ====== CATALOG ======
let currentFilter = "all";
let query = "";
function renderProducts(filter) {
  if (filter) currentFilter = filter;
  const q = query.trim().toLowerCase();
  const list = CATALOG.filter((p) =>
    (currentFilter === "all" || p.cat === currentFilter) &&
    (!q || (p.name + " " + p.desc + " " + p.cat).toLowerCase().includes(q))
  );
  $("#products").innerHTML = list.map((p) => `
    <article class="card">
      <div class="thumb">
        ${p.year === 2026 ? '<span class="badge">New 2026</span>' : ""}
        ${p.image ? `<img src="${p.image}" alt="${p.name}" loading="lazy">` : "🧴"}
      </div>
      <div class="card-body">
        <small>${p.cat}</small>
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <div class="card-foot">
          <span class="price">${money(p.price)}</span>
          <button class="add" data-id="${p.id}">Add to cart</button>
        </div>
      </div>
    </article>`).join("");
  if (!list.length) $("#products").innerHTML = '<p class="no-result">No perfumes found. Try another name or clear the search.</p>';
}

$("#filters").addEventListener("click", (e) => {
  const btn = e.target.closest(".chip");
  if (!btn) return;
  document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
  btn.classList.add("active");
  renderProducts(btn.dataset.f);
});

$("#products").addEventListener("click", (e) => {
  const btn = e.target.closest(".add");
  if (!btn) return;
  addToCart(Number(btn.dataset.id));
});

// ====== CART ======
function addToCart(id) {
  const found = cart.find((i) => i.id === id);
  found ? found.qty++ : cart.push({ id, qty: 1 });
  updateCart();
  openCart();
}

function changeQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((i) => i.id !== id);
  updateCart();
}

function updateCart() {
  save();
  const count = cart.reduce((n, i) => n + i.qty, 0);
  const total = cart.reduce((n, i) => n + i.qty * CATALOG.find((p) => p.id === i.id).price, 0);
  $("#cartCount").textContent = count;
  $("#cartTotal").textContent = money(total);

  $("#cartItems").innerHTML = cart.length
    ? cart.map((i) => {
        const p = CATALOG.find((x) => x.id === i.id);
        return `
        <div class="item">
          ${p.image ? `<img class="ico" src="${p.image}" alt="">` : '<div class="ico">🧴</div>'}
          <div class="info"><b>${p.name}</b><span>${money(p.price)}</span></div>
          <div class="qty">
            <button data-act="dec" data-id="${p.id}">−</button>
            <span>${i.qty}</span>
            <button data-act="inc" data-id="${p.id}">+</button>
          </div>
        </div>`;
      }).join("")
    : '<p class="empty">Your cart is empty.</p>';
}

$("#cartItems").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  changeQty(Number(b.dataset.id), b.dataset.act === "inc" ? 1 : -1);
});

const openCart = () => { $("#drawer").classList.add("open"); $("#overlay").classList.add("show"); };
const closeCart = () => { $("#drawer").classList.remove("open"); $("#overlay").classList.remove("show"); };
$("#cartBtn").addEventListener("click", openCart);
$("#closeCart").addEventListener("click", closeCart);
$("#overlay").addEventListener("click", closeCart);

$("#checkout").addEventListener("click", () => {
  if (!cart.length) return alert("Your cart is empty.");
  let msg = "Hello Temmy Scent, I would like to order:\n\n";
  let total = 0;
  cart.forEach((i) => {
    const p = CATALOG.find((x) => x.id === i.id);
    total += p.price * i.qty;
    msg += `• ${p.name} x${i.qty} - ${money(p.price * i.qty)}\n`;
  });
  msg += `\nTotal: ${money(total)}`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank");
});

// ====== CONTACT FORM ======
$("#contactForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const text = `Hello Temmy Scent, my name is ${$("#cName").value} (${$("#cPhone").value}).\n\n${$("#cMsg").value}`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank");
  e.target.reset();
});

// ====== MOBILE MENU + MISC ======
$("#burger").addEventListener("click", () => $("#menu").classList.toggle("show"));
$("#menu").addEventListener("click", () => $("#menu").classList.remove("show"));
$("#year").textContent = new Date().getFullYear();

renderProducts();
updateCart();


// ====== INTRO + LOGIN ======
// NOTE: this login is stored in the visitor's own browser (localStorage). It is good for a
// demo and a nice experience, but it is NOT secure. For real accounts use Firebase Auth or Supabase.
const getUsers = () => { try { return JSON.parse(localStorage.getItem("temmy-users")) || {}; } catch (e) { return {}; } };
const getSession = () => { try { return JSON.parse(localStorage.getItem("temmy-session")); } catch (e) { return null; } };
const setSession = (s) => { try { s ? localStorage.setItem("temmy-session", JSON.stringify(s)) : localStorage.removeItem("temmy-session"); } catch (e) {} };

async function hashPw(p) {
  try {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("temmy:" + p));
    return Array.from(new Uint8Array(buf)).map((x) => x.toString(16).padStart(2, "0")).join("");
  } catch (e) { return btoa(unescape(encodeURIComponent("temmy:" + p))); }
}

let mode = "login";
function setMsg(text, ok) {
  const el = $("#authErr");
  el.textContent = text || "";
  el.classList.toggle("ok", Boolean(ok));
}
function setMode(m) {
  mode = m;
  const signup = m === "signup", reset = m === "reset";
  $("#tabLogin").classList.toggle("on", m === "login");
  $("#tabSignup").classList.toggle("on", signup);
  $("#aName").hidden = !signup;
  document.querySelector(".pw").hidden = reset;
  $("#forgotLink").hidden = m !== "login";
  $("#backLogin").hidden = !reset;
  $("#authTitle").textContent = signup ? "Create your account" : reset ? "Reset your password" : "Welcome back";
  $("#authSub").textContent = signup ? "Join Temmy Scent in a few seconds." : reset ? "Enter your email and we will send you a link to create a new password." : "Login to continue shopping.";
  $("#authSubmit").textContent = signup ? "Create account" : reset ? "Send reset link" : "Login";
  $("#aPass").autocomplete = signup ? "new-password" : "current-password";
  setMsg("");
}
$("#tabLogin").addEventListener("click", () => setMode("login"));
$("#tabSignup").addEventListener("click", () => setMode("signup"));
$("#togglePw").addEventListener("click", () => {
  const f = $("#aPass"), show = f.type === "password";
  f.type = show ? "text" : "password";
  $("#togglePw").textContent = show ? "Hide" : "Show";
});

function refreshBody() {
  const locked = $("#auth").classList.contains("show") || !$("#intro").classList.contains("hide");
  document.body.classList.toggle("lock", locked);
}
function showAuth() { setMode("login"); $("#auth").classList.add("show"); refreshBody(); }
function hideAuth() { $("#auth").classList.remove("show"); refreshBody(); }

function updateAuthUI() {
  const s = getSession();
  $("#authBtn").textContent = s && s.name ? "Hi, " + s.name.split(" ")[0] + " · Logout" : "Login";
}
$("#authBtn").addEventListener("click", () => {
  if (getSession()) { setSession(null); updateAuthUI(); if (USE_FIREBASE && fb) fb.signOut(fb.auth); }
  showAuth();
});
$("#guestBtn").addEventListener("click", () => { setSession(null); updateAuthUI(); hideAuth(); });

// ---- Firebase (loaded only when FIREBASE_CONFIG is filled in) ----
let fb = null, fbReady = null;
function ensureFirebase() {
  if (fbReady) return fbReady;
  const base = "https://www.gstatic.com/firebasejs/10.12.2/";
  fbReady = Promise.all([import(base + "firebase-app.js"), import(base + "firebase-auth.js")])
    .then(([app, a]) => {
      fb = { ...a, auth: a.getAuth(app.initializeApp(FIREBASE_CONFIG)) };
      a.onAuthStateChanged(fb.auth, (user) => {
        if (user) setSession({ name: user.displayName || (user.email || "").split("@")[0], email: user.email });
        else if (getSession()) setSession(null);
        updateAuthUI();
      });
    })
    .catch((e) => { fbReady = null; throw e; });
  return fbReady;
}

function friendly(err) {
  const map = {
    "auth/invalid-credential": "Incorrect email or password.",
    "auth/wrong-password": "Incorrect email or password.",
    "auth/user-not-found": "Incorrect email or password.",
    "auth/email-already-in-use": "This email already has an account. Please login.",
    "auth/weak-password": "Password must be at least 6 characters.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
    "auth/network-request-failed": "No internet connection. Please try again.",
    "auth/operation-not-allowed": "Email login is not switched on in Firebase yet.",
    "auth/configuration-not-found": "Email login is not switched on in Firebase yet."
  };
  return map[err && err.code] || "Something went wrong. Please try again.";
}

async function firebaseAuth(m, name, email, pass) {
  try {
    await ensureFirebase();
    if (m === "signup") {
      const c = await fb.createUserWithEmailAndPassword(fb.auth, email, pass);
      await fb.updateProfile(c.user, { displayName: name });
      setSession({ name, email });
    } else {
      const c = await fb.signInWithEmailAndPassword(fb.auth, email, pass);
      setSession({ name: c.user.displayName || email.split("@")[0], email });
    }
  } catch (err) { throw new Error(friendly(err)); }
}

async function localAuth(m, name, email, pass) {
  const users = getUsers(), h = await hashPw(pass);
  if (m === "signup") {
    if (users[email]) throw new Error("This email already has an account. Please login.");
    users[email] = { name, hash: h };
    try { localStorage.setItem("temmy-users", JSON.stringify(users)); } catch (x) {}
    setSession({ name, email });
  } else {
    const u = users[email];
    if (!u || u.hash !== h) throw new Error("Incorrect email or password.");
    setSession({ name: u.name, email });
  }
}

async function resetPassword(email) {
  if (!USE_FIREBASE) return setMsg("Password reset by email needs Firebase to be connected first. Follow the Firebase setup steps, then this will work.");
  const btn = $("#authSubmit"); btn.disabled = true;
  try {
    await ensureFirebase();
    await fb.sendPasswordResetEmail(fb.auth, email);
    setMsg("Done! If this email has an account, a link to create a new password is on its way. Check your inbox and spam folder.", true);
  } catch (err) { setMsg(friendly(err)); }
  btn.disabled = false;
}

$("#forgotLink").addEventListener("click", () => setMode("reset"));
$("#backLogin").addEventListener("click", () => setMode("login"));

$("#authForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  setMsg("");
  const name = $("#aName").value.trim();
  const email = $("#aEmail").value.trim().toLowerCase();
  const pass = $("#aPass").value;
  if (!/^\S+@\S+\.\S+$/.test(email)) return setMsg("Please enter a valid email address.");
  if (mode === "reset") return resetPassword(email);
  if (pass.length < 6) return setMsg("Password must be at least 6 characters.");
  if (mode === "signup" && name.length < 2) return setMsg("Please enter your name.");
  const btn = $("#authSubmit"); btn.disabled = true;
  try {
    if (USE_FIREBASE) await firebaseAuth(mode, name, email, pass);
    else await localAuth(mode, name, email, pass);
    e.target.reset();
    updateAuthUI();
    hideAuth();
  } catch (err) { setMsg(err.message); }
  btn.disabled = false;
});

if (USE_FIREBASE) ensureFirebase().catch(() => {});

// Play intro, then show login if nobody is signed in
updateAuthUI();
if (!getSession()) $("#auth").classList.add("show");
refreshBody();
setTimeout(() => {
  $("#intro").classList.add("hide");
  setTimeout(() => { $("#intro").style.display = "none"; refreshBody(); }, 1100);
}, 3600);

// ====== SEARCH ======
$("#search").addEventListener("input", (e) => { query = e.target.value; renderProducts(); });

// ====== NEW ARRIVALS 2026 SLIDER ======
const latest = CATALOG.filter((p) => p.year === 2026);
const track = $("#track");

function renderLatest() {
  if (!latest.length) { $("#latest").style.display = "none"; return; }
  track.innerHTML = latest.map((p) => `
    <article class="card">
      <div class="thumb">
        <span class="badge">New 2026</span>
        ${p.image ? `<img src="${p.image}" alt="${p.name}" loading="lazy">` : "🧴"}
      </div>
      <div class="card-body">
        <small>${p.cat}</small>
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <div class="card-foot">
          <span class="price">${money(p.price)}</span>
          <button class="add" data-id="${p.id}">Add to cart</button>
        </div>
      </div>
    </article>`).join("");
  $("#dots").innerHTML = latest.map((_, i) => `<button data-i="${i}" aria-label="Go to perfume ${i + 1}"></button>`).join("");
  setDots();
}

const slideStep = () => { const c = track.querySelector(".card"); return c ? c.offsetWidth + 20 : 300; };
const slideIndex = () => Math.round(track.scrollLeft / slideStep());
function setDots() {
  document.querySelectorAll("#dots button").forEach((d, i) => d.classList.toggle("on", i === slideIndex()));
}
function goTo(i) {
  const max = latest.length - 1;
  track.scrollTo({ left: Math.max(0, Math.min(i, max)) * slideStep(), behavior: "smooth" });
}
function nextSlide() {
  const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
  goTo(atEnd ? 0 : slideIndex() + 1);
}
function prevSlide() {
  goTo(track.scrollLeft <= 4 ? latest.length - 1 : slideIndex() - 1);
}

$("#nextBtn").addEventListener("click", nextSlide);
$("#prevBtn").addEventListener("click", prevSlide);
$("#dots").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) goTo(Number(b.dataset.i)); });
track.addEventListener("scroll", setDots, { passive: true });
track.addEventListener("click", (e) => {
  const btn = e.target.closest(".add");
  if (btn) addToCart(Number(btn.dataset.id));
});

// Auto-slide (pauses while the visitor touches or hovers; off if they prefer reduced motion)
let paused = false;
const lat = $("#latest");
["mouseenter", "touchstart", "focusin"].forEach((ev) => lat.addEventListener(ev, () => (paused = true), { passive: true }));
["mouseleave", "touchend", "focusout"].forEach((ev) => lat.addEventListener(ev, () => setTimeout(() => (paused = false), 2500), { passive: true }));
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  setInterval(() => { if (!paused && latest.length > 1) nextSlide(); }, 3500);
}
renderLatest();
