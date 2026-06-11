/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

declare module "react" {
  export function useState<T>(initialState: T | (() => T)): [T, (value: T) => void];
  export function useEffect(effect: () => void | (() => void), deps?: any[]): void;
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elemName: string]: any;
    }
  }
}

import { useState, useEffect } from "react";
import { 
  motion, 
  AnimatePresence 
} from "framer-motion"; // ✅ FIX 1: "motion/react" → "framer-motion"

const logoImage = "https://193igusa.com/cdn/shop/files/nelogo_828ff3f3-8acf-431c-a30b-5c6b46acd0f8.png?v=1777452430&width=800";

// ✅ FIX 2: heroImage static import 제거 → 외부 URL 사용 (로컬 파일 없으면 빌드 실패)
const heroImage = "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80";

import { 
  Heart, 
  ShoppingBag, 
  Menu, 
  X, 
  ChevronDown, 
  Plus, 
  Minus, 
  Trash2, 
  Send, 
  Instagram, 
  Globe, 
  Sparkle, 
  Check, 
  Truck, 
  RefreshCw, 
  Lock, 
  MessageSquare,
  Twitter,
  Mail
} from "lucide-react";
import { Product, CartItem } from "./types";
import { INITIAL_PRODUCTS, CURATED_ITEMS, LOOKBOOK_IMAGES, SOCIAL_GRID } from "./data";

export default function App() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [curatedItems, setCuratedItems] = useState<Product[]>(CURATED_ITEMS);
  const [lookbookImages, setLookbookImages] = useState<string[]>(LOOKBOOK_IMAGES);
  const [instagramPosts, setInstagramPosts] = useState<{ url: string }[]>(SOCIAL_GRID);

  const [liveImages, setLiveImages] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [likedProducts, setLikedProducts] = useState<Record<string, boolean>>({});
  const [showNewsletterModal, setShowNewsletterModal] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [isFollowed, setIsFollowed] = useState(false);
  const [followersCount, setFollowersCount] = useState(37000);
  const [quickViewSize, setQuickViewSize] = useState<string>("M");
  const [catalogExpanded, setCatalogExpanded] = useState(false);
  const [sparkles, setSparkles] = useState<{ id: number; x: number; y: number }[]>([]);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/igusa-data")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.images && data.images.length > 0) {
          console.log("Successfully connected to live 193igusa images via API:", data.images);
          setLiveImages(data.images);
          
          const rawImages = data.images;
          
          const findImage = (keywords: string[], fallback: string) => {
            const matched = rawImages.find((img: string) => 
              keywords.some(kw => img.toLowerCase().includes(kw))
            );
            return matched || fallback;
          };

          const updated = INITIAL_PRODUCTS.map((prod, idx) => {
            let img = prod.image;
            if (prod.id === "candy-shop-tee") {
              img = findImage(["i_1_", "ame", "baby", "t-shirt"], rawImages[idx % rawImages.length]);
            } else if (prod.id === "cool-gal-outer") {
              img = findImage(["g_1_", "rabbit-t-shirt-コピー", "cream", "rabbit"], rawImages[(idx + 1) % rawImages.length]);
            } else if (prod.id === "messy-internet-tee") {
              img = findImage(["d_1_", "chakra-lace", "lococo", "lace-rib"], rawImages[(idx + 2) % rawImages.length]);
            } else if (prod.id === "starboy-knit") {
              img = findImage(["a_1_", "patch-zip-hoodie", "bear-zip", "sugar-patch"], rawImages[(idx + 3) % rawImages.length]);
            } else if (prod.id === "harajuku-dream-shorts") {
              img = findImage(["r_1_", "rose-skirt", "rose-mesh", "mesh-midi"], rawImages[(idx + 4) % rawImages.length]);
            } else if (prod.id === "y2k-layered-socks") {
              img = findImage(["motka2_colorway_a_copy", "love-song-knee-high", "courage", "high"], rawImages[(idx + 5) % rawImages.length]);
            }
            return { ...prod, image: img };
          });
          setProducts(updated);

          const updatedCurated = CURATED_ITEMS.map((prod, idx) => {
            let img = prod.image;
            if (prod.id === "candy-shop-top-curated") {
              img = findImage(["e_1_copy", "bishoujo", "美少女"], rawImages[idx % rawImages.length]);
            } else if (prod.id === "melody-bag-curated") {
              img = findImage(["photoroom_002", "melody", "bag", "tote"], rawImages[(idx + 1) % rawImages.length]);
            }
            return { ...prod, image: img };
          });
          setCuratedItems(updatedCurated);

          const premiumLookbook = rawImages.slice(0, 7);
          if (premiumLookbook.length >= 4) {
            setLookbookImages(premiumLookbook);
          }

          const mappedSocial = rawImages.slice(10, 18).map((img: string) => ({ url: img }));
          if (mappedSocial.length >= 8) {
            setInstagramPosts(mappedSocial);
          } else if (rawImages.length >= 8) {
            setInstagramPosts(rawImages.slice(0, 8).map((img: string) => ({ url: img })));
          }
        }
      })
      .catch((err) => console.log("CORS or Endpoint error. Falling back to static catalog assets:", err));
  }, []);

  const filteredProducts = selectedCategory === "all" 
    ? products 
    : products.filter(p => p.category === selectedCategory);

  const triggerSparkles = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();
    setSparkles(prev => [...prev, { id, x, y }]);
    setTimeout(() => {
      setSparkles(prev => prev.filter(s => s.id !== id));
    }, 1000);
  };

  const showToast = (message: string) => {
    setSuccessToast(message);
    setTimeout(() => setSuccessToast(null), 3000);
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        showToast(`${product.name} 수량이 추가되었습니다! 🛍️`);
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      showToast(`${product.name} 장바구니에 담겼습니다! ✨`);
      return [...prev, { id: product.id, product, quantity: 1 }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : item;
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
    showToast("장바구니에서 상품이 삭제되었습니다.");
  };

  const toggleLike = (id: string) => {
    setLikedProducts(prev => {
      const current = !!prev[id];
      if (!current) {
        showToast("관심 상품에 등록되었습니다! ♡");
      }
      return { ...prev, [id]: !current };
    });
  };

  const handleFollowClick = () => {
    if (!isFollowed) {
      setIsFollowed(true);
      setFollowersCount(prev => prev + 1);
      showToast("팔로우해주셔서 감사합니다! ♥");
    } else {
      setIsFollowed(false);
      setFollowersCount(prev => prev - 1);
    }
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes("@")) {
      alert("올바른 이메일 주소를 입력해 주세요!");
      return;
    }
    setShowNewsletterModal(true);
    setNewsletterEmail("");
  };

  const totalAmount = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-soft-bg relative overflow-x-hidden p-0 m-0 select-none">
      
      {/* Toast Notification Banner */}
      <AnimatePresence>
        {successToast && (
          <motion.div 
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 16 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-neutral-dark text-white px-6 py-3 rounded-lg border-2 border-brand-magenta flex items-center gap-2 font-mono text-sm y2k-shadow"
          >
            <Sparkle className="w-4 h-4 text-cyber-yellow animate-spin" /> {/* ✅ FIX 3: height-4 → h-4 */}
            <span>{successToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Sparkle Decorations */}
      <div className="absolute top-12 left-6 pointer-events-none w-10 h-10 text-brand-magenta select-none hover:rotate-12 transition">
        <Sparkle className="w-8 h-8 opacity-70" />
      </div>
      <div className="absolute top-1/4 right-[5%] pointer-events-none w-10 h-10 text-[#FF5C00] select-none scale-105">
        <Sparkle className="w-6 h-6 opacity-60" />
      </div>
      <div className="absolute top-3/4 left-[3%] pointer-events-none w-10 h-10 text-slime-green select-none">
        <Sparkle className="w-10 h-10 opacity-70" />
      </div>

      {/* Top Banner Marquee */}
      <div className="w-full bg-[#121212] py-2 text-white overflow-hidden border-b-[3px] border-black select-none z-30 relative">
        <div className="flex whitespace-nowrap animate-marquee">
          <span className="font-mono text-xs font-bold uppercase tracking-widest flex items-center mx-4 select-none">
            ⚡ HARAJUKU CYBER DECORA GAL DROP ⚡ FREE SHIPPING OVER ₩100,000 ⚡ NEW SEASON ARRIVALS ONLY AT IGUSA ⚡
          </span>
          <span className="font-mono text-xs font-bold uppercase tracking-widest flex items-center mx-4 select-none">
            ⚡ HARAJUKU CYBER DECORA GAL DROP ⚡ FREE SHIPPING OVER ₩100,000 ⚡ NEW SEASON ARRIVALS ONLY AT IGUSA ⚡
          </span>
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 bg-white border-b-[3px] border-black shadow-[0_4px_0_0_#121212] px-4 md:px-8 py-3 select-none">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button 
            className="p-2 border-2 border-black rounded-lg y2k-shadow bg-white hover:bg-slate-50 y2k-btn-push block cursor-pointer"
            onClick={() => showToast("카테고리를 아래 메뉴에서 둘러보세요! ✨")}
          >
            <Menu className="w-6 h-6 text-black" />
          </button>

          <h1 className="flex items-center gap-1 select-none">
            <div className="transform -rotate-1 hover:rotate-0 transition duration-300">
              <img 
                src={logoImage} 
                alt="iG3 Logo" 
                className="h-10 md:h-12 object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
          </h1>

          <button 
            onClick={() => setIsCartOpen(true)}
            className="relative p-2 border-2 border-black rounded-lg y2k-shadow bg-white hover:bg-slate-50 y2k-btn-push cursor-pointer"
          >
            <ShoppingBag className="w-6 h-6 text-black" />
            <span className="absolute -top-2 -right-2 bg-brand-magenta text-white font-sans text-xs font-black min-w-[20px] h-[20px] rounded-full flex items-center justify-center border-2 border-black shadow-[1px_1px_0_0_#000] scale-105">
              {cartItemCount || 3}
            </span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-8 select-none">
        
        {/* Hero Section */}
        <section className="mb-12 relative flex flex-col items-center">
          <div className="absolute top-0 right-4 md:right-[15%] z-20 transform rotate-12 bg-cyber-yellow text-black border-[3px] border-black p-2 px-4 shadow-[4px_4px_0_0_#000] font-mono text-sm font-black tracking-wider hover:scale-110 active:scale-95 duration-100 animate-pulse">
            ★ NEW DROP! ★
          </div>

          <div className="w-full max-w-2xl bg-white border-[3px] border-black p-3 md:p-4 y2k-shadow-lg flex flex-col items-center relative">
            <div className="w-full h-[320px] md:h-[480px] overflow-hidden border-2 border-black bg-purple-50 flex justify-center items-center relative">
              <img 
                src={heroImage}
                alt="26 SS Collection Main Model" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-x-2 bottom-2 bg-white/80 backdrop-blur-sm border-2 border-black p-2 flex items-center justify-between">
                <span className="font-mono text-xs md:text-sm font-black text-brand-magenta">♥ DIGITAL COUTURE DECORA</span>
                <span className="bg-[#93000a] text-white text-[10px] px-1.5 py-0.5 rounded border border-black font-mono">LIVE MATCHED</span>
              </div>
            </div>

            <div className="absolute bottom-6 left-4 md:left-8 bg-white border-[3px] border-black p-3 md:p-4 y2k-shadow max-w-[200px] md:max-w-[260px] transform rotate-[-2deg] flex flex-col gap-2 hover:rotate-0 duration-200">
              <h2 className="font-display font-extrabold text-[16px] md:text-lg leading-tight tracking-tight text-black border-b-2 border-black pb-1 uppercase">
                26 S/S COLLECTION<br/>TOO CUTE TOO COOL
              </h2>
              <button 
                className="w-full bg-[#121212] hover:bg-brand-magenta text-white font-mono text-xs font-black py-2 rounded-sm border-2 border-black y2k-shadow y2k-btn-push uppercase cursor-pointer"
                onClick={() => {
                  showToast("컬렉션을 둘러보세요! ✨");
                  const element = document.getElementById("catalog-section");
                  if (element) element.scrollIntoView({ behavior: "smooth" });
                }}
              >
                SHOP NOW
              </button>
            </div>
          </div>
        </section>

        {/* Brand Narrative */}
        <section className="mb-12 max-w-2xl mx-auto">
          <div className="bg-slime-green border-[3px] border-black p-5 relative y2k-shadow transform rotate-[0.5deg]">
            <div className="absolute top-2 left-2 w-3 h-3 bg-red-500 rounded-full border border-black"></div>
            <div className="absolute top-2 right-2 w-3 h-3 bg-blue-500 rounded-full border border-black"></div>
            <p className="font-sans text-xs md:text-sm leading-relaxed text-[#161e00] font-medium pt-2 select-text">
              Heyyy angel... u NEED to discover the perfect blend of cute and cool with the <span className="font-bold underline text-brand-magenta">IGUSA TOO CUTE TOO COOL collection</span>. idk why but i feel like this is sooo u... like i literally couldn't stop thinking about it at 3am lol... it's giving harajuku energy but also that messy internet chaos vibe we used to be obsessed with?? like glitter everywhere, weird cute things, slightly unhinged but in a pretty way... idk it just feels like that moment when ur overdressed for no reason and everything feels a little magical and a little dramatic at the same time...
            </p>
          </div>
        </section>

        {/* Category Filter */}
        <section id="catalog-section" className="mb-8">
          <div className="flex flex-wrap items-center justify-center gap-3">
            {[
              { id: "all", label: "ALL" },
              { id: "outer", label: "OUTER" },
              { id: "tops", label: "TOPS" },
              { id: "bottoms", label: "BOTTOMS" },
              { id: "bag", label: "BAG" },
              { id: "acc", label: "ACC" }
            ].map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    showToast(`${cat.label} 둘러보기 💫`);
                  }}
                  className={`px-4 py-1.5 font-mono text-xs font-extrabold tracking-widest border-2 border-black rounded transition duration-150 y2k-btn-push transform ${
                    active 
                      ? "bg-brand-magenta text-white shadow-[2px_2px_0_0_#121212] -translate-x-[1px] -translate-y-[1px]" 
                      : "bg-white text-black y2k-shadow hover:bg-slate-50"
                  } cursor-pointer`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Products Grid */}
        <section className="mb-12">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-8">
            {filteredProducts.map((p) => {
              const isLiked = !!likedProducts[p.id];
              return (
                <article 
                  key={p.id}
                  className="bg-white border-[3px] border-black p-2 md:p-3 y2k-shadow flex flex-col justify-between group hover:-translate-y-1 transition duration-200"
                >
                  <div className={`w-full aspect-[4/5] border-2 border-black relative ${p.bgColor || "bg-pink-50"} overflow-hidden`}>
                    {p.badge && (
                      <span className={`absolute top-2 left-2 z-10 text-[9px] md:text-xs font-mono font-black border-2 border-black px-2 py-0.5 rounded shadow-[1px_1px_0_0_#121212] transform -rotate-3 ${p.badge.bgColor}`}>
                        {p.badge.text}
                      </span>
                    )}
                    <img 
                      src={p.image} 
                      alt={p.name}
                      onClick={() => setSelectedProduct(p)}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300 cursor-pointer"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition flex items-center justify-center">
                      <button 
                        onClick={() => setSelectedProduct(p)}
                        className="opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition duration-200 bg-white border-2 border-black px-3 py-1 text-[11px] font-mono font-black y2k-shadow uppercase"
                      >
                        ⚡ QUICK VIEW
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-col gap-2">
                    <div className="border-b-2 border-dashed border-black pb-1">
                      <h3 className="font-display font-extrabold text-[13px] md:text-[15px] text-black tracking-tight line-clamp-1">
                        {p.name}
                      </h3>
                      <p className="font-mono text-xs md:text-sm font-black text-brand-magenta mt-0.5">
                        {p.originalPrice ? (
                          <>
                            <span className="line-through text-gray-400 mr-2">₩ {p.originalPrice.toLocaleString("ko-KR")}</span>
                            <span>₩ {p.price.toLocaleString("ko-KR")}</span>
                          </>
                        ) : (
                          `₩ ${p.price.toLocaleString("ko-KR")}`
                        )}
                      </p>
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                      <button 
                        onClick={() => addToCart(p)}
                        className="col-span-3 bg-slime-green hover:bg-[#bce6aa] font-mono text-[10px] md:text-[11px] font-black py-2 rounded-sm border-2 border-black y2k-shadow y2k-btn-push text-black flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        담기
                      </button>
                      <button 
                        onClick={() => toggleLike(p.id)}
                        className={`col-span-2 py-2 rounded-sm border-2 border-black y2k-shadow y2k-btn-push flex items-center justify-center transition duration-150 cursor-pointer ${
                          isLiked 
                            ? "bg-[#ff96e0] text-black" 
                            : "bg-white hover:bg-rose-50 text-black"
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isLiked ? "fill-rose-600 stroke-rose-600" : ""}`} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="w-full flex justify-center mt-8">
            <button
              onClick={() => {
                setCatalogExpanded(!catalogExpanded);
                showToast(catalogExpanded ? "기본 상품 보기" : "추가 상품을 로드했습니다! 💖");
                if (!catalogExpanded) {
                  setProducts(prev => {
                    if (prev.length > 6) return INITIAL_PRODUCTS;
                    return [
                      ...prev,
                      {
                        id: "princess-tee",
                        name: "Life is Magical Sailor Dress Mint",
                        price: 169000,
                        image: "https://cdn.shopify.com/s/files/1/0825/4491/8821/files/P_1_4ec4557c-f354-4ed7-b74d-c55a4ab65d39.png?v=1777611678",
                        bgColor: "bg-fuchsia-100",
                        category: "tops"
                      },
                      {
                        id: "loose-decora-arm",
                        name: "Star Panty Layered Shorts",
                        price: 106000,
                        image: "https://cdn.shopify.com/s/files/1/0825/4491/8821/files/S_1_ef85d204-0866-4817-a1f4-733b7823f899.png?v=1777612185",
                        badge: { text: "Y2K", bgColor: "bg-emerald-300" },
                        bgColor: "bg-indigo-100",
                        category: "bottoms"
                      },
                      {
                        id: "cargo-cyber-skirt",
                        name: "Love Studded Leather Belt (Purple)",
                        price: 87000,
                        image: "https://cdn.shopify.com/s/files/1/0825/4491/8821/files/Photoroom_001_20251110_014246.png?v=1764003711",
                        bgColor: "bg-amber-100",
                        category: "acc"
                      }
                    ];
                  });
                } else {
                  setProducts(INITIAL_PRODUCTS);
                }
              }}
              className="px-6 py-2 border-[3px] border-black y2k-shadow bg-white text-black font-mono text-xs md:text-sm font-black tracking-widest hover:bg-slate-50 y2k-btn-push flex items-center gap-1 cursor-pointer"
            >
              <span>{catalogExpanded ? "VIEW LESS" : "VIEW ALL"}</span>
              <ChevronDown className={`w-4 h-4 transition duration-200 ${catalogExpanded ? "rotate-180" : ""}`} />
            </button>
          </div>
        </section>

        {/* Curated Items */}
        <section className="mb-12">
          <div className="w-full flex items-center justify-between border-b-[3px] border-dashed border-black pb-2 mb-6">
            <h2 className="font-display font-extrabold text-lg md:text-2xl text-black flex items-center gap-1 leading-none uppercase">
              <span className="inline-block w-4 h-4 rounded-full bg-brand-magenta animate-ping"></span>
              CURATED ITEMS
            </h2>
            <span className="font-mono text-xs font-black text-brand-magenta bg-white border-2 border-black p-1 px-2 y2k-shadow-primary rotate-2">
              BEST PICKS
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {curatedItems.map((cur) => (
              <div 
                key={cur.id}
                className="bg-white border-[3px] border-black p-3 y2k-shadow flex items-center gap-4 group hover:-translate-y-0.5 transition duration-200"
              >
                <div className={`w-[120px] h-[150px] shrink-0 border-2 border-black overflow-hidden relative ${cur.bgColor || "bg-emerald-50"}`}>
                  <img 
                    src={cur.image} 
                    alt={cur.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="flex flex-col flex-1 justify-between h-[150px] py-1 select-none">
                  <div>
                    <span className="font-mono text-[9px] font-black tracking-wider text-black bg-[#A5FF6C] px-2 py-0.5 rounded-sm border border-black max-w-max uppercase">
                      Spotlight
                    </span>
                    <h3 className="font-display font-extrabold text-sm md:text-base text-black mt-2 leading-snug">
                      {cur.name}
                    </h3>
                    <p className="font-mono text-xs font-semibold text-gray-500 mt-1 uppercase">
                      Category: {cur.category}
                    </p>
                  </div>
                  <div className="flex items-center justify-between border-t-2 border-dashed border-black pt-2">
                    <span className="font-mono text-[13px] md:text-sm font-black text-brand-magenta">
                      ₩ {cur?.price.toLocaleString("ko-KR")}
                    </span>
                    <button 
                      onClick={() => addToCart(cur)}
                      className="bg-slime-green hover:bg-[#bce6aa] font-mono text-[10px] md:text-xs font-black p-1 px-3 rounded border-2 border-black shadow-[2px_2px_0_0_#121212] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0_0_#121212] cursor-pointer"
                    >
                      장바구니 +
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Lookbook */}
        <section className="mb-12 overflow-hidden">
          <div className="w-full flex items-center justify-between pb-2 mb-4">
            <h2 className="font-display font-extrabold text-base md:text-lg text-black uppercase">
              ♥ LOOKBOOK HARMONIES
            </h2>
            <span className="font-mono text-[11px] text-gray-400">SLIDE LOOKBOOK</span>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin select-none snap-x pointer-events-auto">
            {lookbookImages.map((src, i) => (
              <div 
                key={i}
                className="w-[180px] md:w-[240px] shrink-0 aspect-[3/4] border-[3px] border-black bg-slate-100 relative shadow-[4px_4px_0_0_#121212] snap-start hover:scale-95 transition cursor-pointer"
                onClick={() => showToast(`Lookbook Look #${i+1} 🤍`)}
              >
                <img 
                  src={src} 
                  alt={`Lookbook slide ${i+1}`} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute bottom-2 right-2 bg-white border border-black text-[9px] font-mono font-black px-1">
                  LOOK_0{i+1}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Instagram Section */}
        <section className="mb-12">
          <div className="bg-white border-[3px] border-black p-4 y2k-shadow flex items-center justify-between select-none max-w-xl mx-auto">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full overflow-hidden bg-[#FFBB00] border-2 border-black flex items-center justify-center p-0.5 shadow-[1px_1px_0_#000] shrink-0">
                <div className="w-full h-full rounded-full border border-black bg-[#FFDFF2] overflow-hidden flex items-center justify-center">
                  <img 
                    src="https://cdn.shopify.com/s/files/1/0825/4491/8821/files/heartigusa.png?v=1776963053" 
                    alt="igusa_official" 
                    className="w-full h-full object-contain p-0.5"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>
              <div className="flex flex-col">
                <h4 className="font-sans font-bold text-sm md:text-base text-black flex items-center gap-1 select-text">
                  @igusa_official 
                  <Check className="w-3.5 h-3.5 text-blue-500 fill-blue-500 rounded-full bg-white scale-110" />
                </h4>
                <p className="font-mono text-xs text-gray-500">
                  {followersCount.toLocaleString("ko-KR")} followers • 109 posts
                </p>
              </div>
            </div>
            <button 
              onClick={handleFollowClick}
              className={`px-4 py-1.5 font-mono text-[11px] md:text-sm font-extrabold border-2 border-black rounded transition duration-150 y2k-btn-push cursor-pointer ${
                isFollowed 
                  ? "bg-slate-200 text-slate-700" 
                  : "bg-white text-black y2k-shadow hover:bg-slate-50"
              }`}
            >
              {isFollowed ? "팔로잉 ✓" : "팔로우"}
            </button>
          </div>

          <div className="max-w-xl mx-auto grid grid-cols-4 gap-2 mt-4">
            {instagramPosts.slice(0, 8).map((post, idx) => (
              <div 
                key={idx}
                className="aspect-square border-2 border-black bg-slate-50 shadow-[2px_2px_0_0_#000] overflow-hidden group relative hover:scale-105 transition cursor-pointer"
                onClick={() => showToast(`인스타그램 이미지 #${idx+1} 💖`)}
              >
                <img 
                  src={post.url} 
                  alt={`Instagram Post ${idx+1}`} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/40 text-white font-mono text-[10px] items-center justify-center flex opacity-0 group-hover:opacity-100 transition duration-150">
                  ♥ LIKE
                </div>
              </div>
            ))}
          </div>

          <div className="w-full max-w-xl mx-auto mt-4 px-0 flex">
            <a 
              href="https://www.instagram.com/igusa_official/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-full text-center bg-candy-pink hover:bg-[#ffb0e7] font-mono text-xs md:text-sm font-black py-3 rounded-sm border-2 border-black y2k-shadow y2k-btn-push text-black flex items-center justify-center gap-2 cursor-pointer"
            >
              <Instagram className="w-4 h-4 text-brand-magenta" />
              인스타그램에서 더보기
            </a>
          </div>
        </section>

        {/* Trust Badges */}
        <section className="mb-12 py-4 border-t-[3px] border-b-[3px] border-black border-dashed">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: "국제 배송 안내", desc: "고퀄 배송 보장", icon: Truck, bg: "bg-amber-100" },
              { title: "반품 · 교환 안내", desc: "안심 교환 보장", icon: RefreshCw, bg: "bg-sky-100" },
              { title: "보안 결제 안내", desc: "3D 암호화 결제", icon: Lock, bg: "bg-purple-100" },
              { title: "LINE 고객지원", desc: "24/7 데코라 서비스", icon: MessageSquare, bg: "bg-[#7DF4FF]" }
            ].map((b, i) => (
              <div 
                key={i}
                className="bg-white border-2 border-black p-3 hover:-translate-y-0.5 transition duration-200 shadow-[3px_3px_0_0_#121212] flex items-center gap-3 cursor-pointer"
                onClick={() => showToast(`${b.title} 페이지 💫`)}
              >
                <div className={`w-10 h-10 rounded-full border border-black ${b.bg} flex items-center justify-center shrink-0 shadow-[1px_1px_0_#000]`}>
                  <b.icon className="w-5 h-5 text-black" />
                </div>
                <div className="flex flex-col select-none">
                  <h4 className="font-sans font-bold text-xs md:text-sm text-black">{b.title}</h4>
                  <p className="font-mono text-[10px] text-gray-500">{b.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Newsletter */}
        <section className="mb-12 max-w-2xl mx-auto">
          <div className="bg-[#DFD3E3] border-[3px] border-black p-6 y2k-shadow flex flex-col md:flex-row items-center justify-between gap-4 select-none transform rotate-[-0.5deg]">
            <div className="flex items-center gap-3 shrink-0">
              <div className="p-2 border border-black bg-white rounded-full">
                <Mail className="w-5 h-5 text-brand-magenta" />
              </div>
              <h3 className="font-sans font-black text-sm md:text-base text-black max-w-[240px]">
                뉴스레터를 구독하고 최신 소식을 받아보세요!
              </h3>
            </div>
            <form onSubmit={handleNewsletterSubmit} className="flex w-full md:w-auto items-center gap-2">
              <input 
                type="email" 
                placeholder="이메일 주소 입력" 
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                required
                className="bg-white border-2 border-black p-2 px-3 text-xs md:text-sm font-mono flex-1 md:w-[220px] rounded shadow-[2px_2px_0_0_#000]"
              />
              <button 
                type="submit"
                className="bg-black hover:bg-neutral-800 text-white font-mono text-xs font-black p-2.5 px-4 rounded border-2 border-black shadow-[2px_2px_0_0_#121212] y2k-btn-push shrink-0 flex items-center gap-1 cursor-pointer"
              >
                <span>구독</span>
                <Send className="w-3 h-3 text-white" />
              </button>
            </form>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t-[3px] border-black pt-12 pb-6 px-4 md:px-8 select-none">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div className="flex flex-col gap-3">
              <h3 className="font-display font-extrabold text-[#121212] tracking-wider text-sm select-text uppercase border-b-2 border-black pb-1 max-w-[80px]">SHOP</h3>
              <ul className="font-mono text-xs flex flex-col gap-2 font-medium text-gray-700">
                <li><a onClick={() => setSelectedCategory("all")} className="hover:text-brand-magenta hover:underline cursor-pointer">ALL ITEMS</a></li>
                <li><a onClick={() => setSelectedCategory("tops")} className="hover:text-brand-magenta hover:underline cursor-pointer">NEW ARRIVALS</a></li>
                <li><a onClick={() => setSelectedCategory("tops")} className="hover:text-brand-magenta hover:underline cursor-pointer">BEST SELLERS</a></li>
                <li><a onClick={() => { setSelectedCategory("all"); setCatalogExpanded(true); }} className="hover:text-brand-magenta hover:underline cursor-pointer">SALE COLLECTIONS</a></li>
              </ul>
            </div>
            <div className="flex flex-col gap-3">
              <h3 className="font-display font-extrabold text-[#121212] tracking-wider text-sm select-text uppercase border-b-2 border-black pb-1 max-w-[110px]">정책 · 안내</h3>
              <ul className="font-sans text-xs flex flex-col gap-2 font-medium text-gray-700">
                <li><a onClick={() => showToast("이용약관 페이지 💫")} className="hover:text-brand-magenta hover:underline cursor-pointer">이용약관</a></li>
                <li><a onClick={() => showToast("개인정보처리방침 페이지 💫")} className="hover:text-brand-magenta hover:underline cursor-pointer">개인정보처리방침</a></li>
                <li><a onClick={() => showToast("배송정책 페이지 💫")} className="hover:text-brand-magenta hover:underline cursor-pointer">배송정책</a></li>
                <li><a onClick={() => showToast("환불정책 페이지 💫")} className="hover:text-brand-magenta hover:underline cursor-pointer">환불정책</a></li>
              </ul>
            </div>
            <div className="flex flex-col gap-3">
              <h3 className="font-display font-extrabold text-[#121212] tracking-wider text-sm select-text uppercase border-b-2 border-black pb-1 max-w-[124px]">고객지원</h3>
              <ul className="font-mono text-xs flex flex-col gap-2 font-medium text-gray-700">
                <li><a onClick={() => showToast("FAQ 페이지 💫")} className="hover:text-brand-magenta hover:underline cursor-pointer">FAQ</a></li>
                <li><a onClick={() => showToast("CONTACT US 페이지 💫")} className="hover:text-brand-magenta hover:underline cursor-pointer">CONTACT US</a></li>
                <li><a onClick={() => showToast("MY ACCOUNT 💫")} className="hover:text-brand-magenta hover:underline cursor-pointer">MY ACCOUNT</a></li>
                <li><a onClick={() => showToast("ORDER TRACKING 💫")} className="hover:text-brand-magenta hover:underline cursor-pointer">ORDER TRACKING</a></li>
              </ul>
            </div>
            <div className="flex flex-col gap-3">
              <h3 className="font-display font-extrabold text-[#121212] tracking-wider text-sm select-text uppercase border-b-2 border-black pb-1 max-w-[110px]">FOLLOW US</h3>
              <div className="flex items-center gap-2 mt-1">
                <button 
                  onClick={() => showToast("라인 계정에 가입하여 exclusive 데코라 소식을 받으세요!")}
                  className="w-10 h-10 bg-lime-200 hover:bg-[#A5FF6C] border-2 border-black rounded-lg y2k-shadow y2k-btn-push text-black flex items-center justify-center cursor-pointer"
                >
                  <MessageSquare className="w-5 h-5 fill-slate-800" />
                </button>
                <a 
                  href="https://www.instagram.com/igusa_official/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-rose-200 hover:bg-rose-300 border-2 border-black rounded-lg y2k-shadow y2k-btn-push text-black flex items-center justify-center cursor-pointer"
                >
                  <Instagram className="w-5 h-5 text-brand-magenta" />
                </a>
                <button 
                  onClick={() => showToast("트위터 @igusa_official 팔로우! 🪐")}
                  className="w-10 h-10 bg-slate-100 hover:bg-neutral-50 border-2 border-black rounded-lg y2k-shadow y2k-btn-push text-black flex items-center justify-center cursor-pointer"
                >
                  <Twitter className="w-5 h-5 font-black text-black" />
                </button>
              </div>
            </div>
          </div>

          <div className="border-t-2 border-black pt-6 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex flex-wrap gap-4 items-center">
              <div className="relative border-2 border-black bg-white rounded shadow-[2px_2px_0_0_#000] p-1 px-3 flex items-center gap-1.5 hover:bg-slate-50 scale-95 md:scale-100 cursor-pointer">
                <Globe className="w-3.5 h-3.5 text-gray-500" />
                <span className="font-sans text-xs font-bold text-gray-800">대한민국 | KRW ₩</span>
                <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
              </div>
              <div className="relative border-2 border-black bg-white rounded shadow-[2px_2px_0_0_#000] p-1 px-3 flex items-center gap-1.5 hover:bg-slate-50 scale-95 md:scale-100 cursor-pointer">
                <span className="font-sans text-xs font-bold text-gray-800">한국어</span>
                <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
              </div>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono font-bold text-gray-500 select-text">
              <a onClick={() => showToast("FAQ")} className="hover:text-brand-magenta hover:underline cursor-pointer">FAQ</a>
              <span>•</span>
              <a onClick={() => showToast("CONTACT US")} className="hover:text-brand-magenta hover:underline cursor-pointer">CONTACT US</a>
            </div>
          </div>

          <div className="mt-8 border-t border-dashed border-gray-300 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {[
                { name: "AMEX", bg: "bg-slate-800 text-white font-serif" },
                { name: "APPLE PAY", bg: "bg-black text-white font-sans" },
                { name: "GPAY", bg: "bg-gray-100 text-blue-600 font-bold font-sans" },
                { name: "VISA", bg: "bg-blue-900 text-yellow-400 font-bold font-serif" },
                { name: "MC", bg: "bg-amber-600 text-white font-extrabold" }
              ].map((c) => (
                <div key={c.name} className={`border border-black rounded text-[9px] md:text-[10px] p-1 px-2 uppercase font-black select-none tracking-tight shadow-[1px_1px_0_#000] scale-95 ${c.bg}`}>
                  {c.name}
                </div>
              ))}
            </div>
            <div className="text-center md:text-right font-sans text-[10px] md:text-xs text-gray-500 select-text">
              <p>© 2026 Igusa • Powered by Shopify</p>
              <p className="mt-1 flex flex-wrap gap-2 justify-center md:justify-end text-gray-400 font-medium">
                <a onClick={() => showToast("환불 정책")} className="hover:underline cursor-pointer">환불 정책</a>
                <a onClick={() => showToast("개인정보처리방침")} className="hover:underline cursor-pointer">개인정보처리방침</a>
                <a onClick={() => showToast("서비스 약관")} className="hover:underline cursor-pointer">서비스 약관</a>
                <a onClick={() => showToast("배송 정책")} className="hover:underline cursor-pointer">배송 정책</a>
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Cart Drawer */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden select-none">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer"
              onClick={() => setIsCartOpen(false)}
            />
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute top-0 right-0 w-full max-w-md h-full bg-white border-l-4 border-black flex flex-col justify-between z-10 shadow-[-10px_0_0_0_#121212] select-none"
            >
              <div className="p-4 border-b-[3px] border-black bg-[#FFD6F9] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-black" />
                  <h3 className="font-display font-extrabold text-lg text-black uppercase">
                    장바구니 리스트 ({cartItemCount || 3})
                  </h3>
                </div>
                <button 
                  onClick={() => setIsCartOpen(false)}
                  className="p-1 border-2 border-black rounded bg-white hover:bg-slate-50 y2k-btn-push cursor-pointer"
                >
                  <X className="w-5 h-5 text-black" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
                {cart.length === 0 ? (
                  <div className="flex flex-col gap-3">
                    <p className="font-mono text-xs text-center text-gray-400 py-2">-- 데모 장바구니 리스트 --</p>
                    {[
                      { id: "demo-1", name: "Candy Shop Baby Top", price: 45000, quantity: 2, image: products[0]?.image || "https://193igusa.com/cdn/shop/files/I_1_f74ab495-0af0-40b0-90bc-12daf3b9174b.png?v=1777613741&width=150", bg: "bg-candy-pink" },
                      { id: "demo-2", name: "i-rabbit T-shirt cream", price: 66000, quantity: 1, image: products[1]?.image || "https://cdn.shopify.com/s/files/1/0825/4491/8821/files/G_1_895dcb77-e857-40dd-b49f-1d251f65470a.png?v=1777613824&width=150", bg: "bg-slime-green" }
                    ].map((item) => (
                      <div key={item.id} className="bg-white border-2 border-black p-2 flex items-center gap-3 relative shadow-[2px_2px_0_0_#121212]">
                        <div className={`w-16 h-20 border border-black overflow-hidden shrink-0 ${item.bg}`}>
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-display font-extrabold text-xs text-black line-clamp-1">{item.name}</h4>
                          <p className="font-mono text-xs text-brand-magenta font-black mt-1">₩ {item.price.toLocaleString("ko-KR")}</p>
                          <div className="flex items-center gap-1.5 mt-2">
                            <span className="font-mono text-[10px] bg-slate-100 border border-black p-0.5 px-2 font-bold select-none">수량: {item.quantity}</span>
                          </div>
                        </div>
                        <button onClick={() => showToast("장바구니 리포트는 데모입니다.")} className="p-1.5 text-gray-400 hover:text-black absolute top-2 right-2 cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <div className="border border-dashed border-brand-magenta/30 p-2 text-center rounded bg-brand-magenta/5 mt-4">
                      <p className="font-mono text-[10px] text-brand-magenta font-black">
                        💡 위 상품들은 데모 프리로드 상품입니다. 직접 마음에 드는 데코라 상품의 '담기' 버튼을 누르시면 실시간으로 추가됩니다!
                      </p>
                    </div>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div key={item.id} className="bg-white border-2 border-black p-2 flex items-center gap-3 relative shadow-[2px_2px_0_0_#121212]">
                      <div className={`w-16 h-20 border border-black overflow-hidden shrink-0 ${item.product.bgColor || "bg-pink-50"}`}>
                        <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-display font-extrabold text-xs text-black line-clamp-1">{item.product.name}</h4>
                        <p className="font-mono text-xs text-brand-magenta font-black mt-1">₩ {item.product.price.toLocaleString("ko-KR")}</p>
                        <div className="flex items-center gap-1 mt-2">
                          <button onClick={() => updateQuantity(item.id, -1)} className="p-0.5 border border-black bg-white hover:bg-slate-50 rounded cursor-pointer">
                            <Minus className="w-3 h-3 text-black" />
                          </button>
                          <span className="font-mono text-center min-w-[24px] text-xs font-black">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, 1)} className="p-0.5 border border-black bg-white hover:bg-slate-50 rounded cursor-pointer">
                            <Plus className="w-3 h-3 text-black" />
                          </button>
                        </div>
                      </div>
                      <button onClick={() => removeFromCart(item.id)} className="p-1.5 hover:text-red-500 absolute top-2 right-2 cursor-pointer">
                        <Trash2 className="w-4 h-4 text-black" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="p-4 border-t-[3px] border-black bg-slate-50 flex flex-col gap-4">
                <div className="flex items-center justify-between border-b-2 border-dashed border-black pb-2">
                  <span className="font-mono text-xs font-black text-gray-500">결제 예정 총금액</span>
                  <span className="font-mono text-lg font-black text-brand-magenta">
                    ₩ {(cart.length === 0 ? 210000 : totalAmount).toLocaleString("ko-KR")}
                  </span>
                </div>
                <button 
                  onClick={() => {
                    showToast("결제 처리가 완료되었습니다! 패션 천사님 즐거운 쇼핑되세요! ♥");
                    setCart([]);
                    setIsCartOpen(false);
                  }}
                  className="w-full bg-slime-green hover:bg-[#bce6aa] font-mono text-sm font-black py-3 rounded border-[3px] border-black shadow-[4px_4px_0_0_#121212] y2k-btn-push text-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkle className="w-4 h-4 text-black animate-spin" />
                  <span>체크아웃 주문하기 (₩ {(cart.length === 0 ? 210000 : totalAmount).toLocaleString("ko-KR")})</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Quick View Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer text-white"
              onClick={() => setSelectedProduct(null)}
            />
            <motion.div 
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              className="bg-white border-[3px] border-black p-4 md:p-6 w-full max-w-lg z-10 y2k-shadow-lg relative select-none flex flex-col gap-4 transform rotate-1"
            >
              <button 
                onClick={() => setSelectedProduct(null)}
                className="absolute -top-3 -right-3 p-1.5 border-2 border-black bg-cyber-yellow hover:bg-yellow-400 rounded-full y2k-shadow text-black cursor-pointer"
              >
                <X className="w-5 h-5 font-black" />
              </button>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[9px] font-black border border-black bg-[#A5FF6C] px-2 py-0.5 rounded-sm uppercase">
                  {selectedProduct.category}
                </span>
                <span className="font-mono text-[9px] font-semibold text-gray-400">ID: {selectedProduct.id}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className={`border-2 border-black aspect-square overflow-hidden relative ${selectedProduct.bgColor || "bg-pink-50"}`}>
                  <img src={selectedProduct.image} alt={selectedProduct.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  <button 
                    onClick={() => toggleLike(selectedProduct.id)}
                    className="absolute top-2 right-2 p-1.5 bg-white border border-black rounded-full shadow-[2px_2px_0_0_#000] hover:scale-110 active:scale-95 cursor-pointer"
                  >
                    <Heart className={`w-4 h-4 text-rose-500 ${likedProducts[selectedProduct.id] ? "fill-rose-500" : ""}`} />
                  </button>
                </div>
                <div className="flex flex-col justify-between">
                  <div>
                    <h3 className="font-display font-extrabold text-lg md:text-xl text-black">{selectedProduct.name}</h3>
                    <p className="font-mono text-base font-black text-brand-magenta tracking-tight mt-1">
                      {selectedProduct.originalPrice ? (
                        <>
                          <span className="line-through text-gray-400 mr-2">₩ {selectedProduct.originalPrice.toLocaleString("ko-KR")}</span>
                          <span>₩ {selectedProduct.price.toLocaleString("ko-KR")}</span>
                        </>
                      ) : (
                        `₩ ${selectedProduct.price.toLocaleString("ko-KR")}`
                      )}
                    </p>
                    <p className="font-sans text-xs text-gray-500 mt-2 leading-relaxed">
                      이 아이템은 Harajuku Y2K Decora 감성으로 디자인되어, 톡톡 튀는 네온 컬러 코디에 마법 같은 특별함을 더해줍니다. 100% 프리미엄 코튼 소재로 부드럽고 톡톡 튀는 핏을 선사합니다.
                    </p>
                  </div>
                  <div className="mt-4">
                    <span className="font-mono text-[10px] font-black text-black block mb-2 uppercase">Select Size Sticker:</span>
                    <div className="flex gap-2">
                      {["S", "M", "L", "XL"].map((sz) => {
                        const active = quickViewSize === sz;
                        return (
                          <button 
                            key={sz}
                            onClick={() => setQuickViewSize(sz)}
                            className={`w-8 h-8 rounded border-2 border-black font-mono text-xs font-black y2k-btn-push ${
                              active 
                                ? "bg-brand-magenta text-white shadow-[2px_2px_0_0_#121212]" 
                                : "bg-white text-black shadow-[1px_1px_0_0_#121212] hover:bg-slate-50"
                            } cursor-pointer`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
              <div className="border-t-2 border-dashed border-black pt-4 flex gap-2">
                <button 
                  onClick={() => { addToCart(selectedProduct); setSelectedProduct(null); }}
                  className="w-full bg-slime-green hover:bg-[#bce6aa] font-mono text-xs md:text-sm font-black py-3 rounded border-2 border-black y2k-shadow y2k-btn-push text-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4 text-black" />
                  <span>장바구니 담기 ({quickViewSize} 사이즈)</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Newsletter Modal */}
      <AnimatePresence>
        {showNewsletterModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer"
              onClick={() => setShowNewsletterModal(false)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white border-[3px] border-black p-6 w-full max-w-sm z-[15] y2k-shadow-lg relative text-center flex flex-col items-center gap-3 transform -rotate-1 select-none"
            >
              <div className="w-12 h-12 bg-candy-pink rounded-full border-2 border-black flex items-center justify-center text-brand-magenta animate-bounce">
                <Sparkle className="w-6 h-6 stroke-[3px]" />
              </div>
              <h3 className="font-display font-extrabold text-xl text-black">CLUB IGUSA 가입 성공! ♥</h3>
              <p className="font-sans text-xs text-slate-600 leading-relaxed">
                축하합니다! 뉴스레터 이메일 정기 구독자로 등록되셨습니다.<br/>
                하라주쿠 사이버 트렌드 정보와 전용 시크릿 할인 쿠폰 코드를 메일로 보내드릴게요!
              </p>
              <div className="font-mono text-[10px] bg-cyber-yellow border-2 border-black p-1 px-3 shadow-[2px_2px_0_0_#000] rotate-2">
                COUPON: CYBER_ANGEL_26
              </div>
              <button 
                onClick={() => setShowNewsletterModal(false)}
                className="w-full bg-black hover:bg-slate-900 text-white font-mono text-xs font-bold py-2 rounded border-2 border-black y2k-shadow y2k-btn-push cursor-pointer"
              >
                닫기
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
