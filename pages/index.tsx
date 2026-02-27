import { useEffect, useRef } from "react";
import Head from "next/head";

export default function Home() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mx = 0, my = 0, rx = 0, ry = 0;
    const cursor = cursorRef.current;
    const ring = ringRef.current;

    const onMove = (e: MouseEvent) => {
      mx = e.clientX; my = e.clientY;
      if (cursor) { cursor.style.left = mx + "px"; cursor.style.top = my + "px"; }
    };
    document.addEventListener("mousemove", onMove);

    let raf: number;
    const animRing = () => {
      rx += (mx - rx) * 0.12; ry += (my - ry) * 0.12;
      if (ring) { ring.style.left = rx + "px"; ring.style.top = ry + "px"; }
      raf = requestAnimationFrame(animRing);
    };
    animRing();

    const hoverEls = document.querySelectorAll("a,button,.gallery-item,.tag,.tool-chip,.thought-react,.stat-box");
    hoverEls.forEach(el => {
      el.addEventListener("mouseenter", () => {
        if (cursor) cursor.style.transform = "translate(-50%,-50%) scale(2)";
        if (ring) { ring.style.opacity = "0.25"; ring.style.transform = "translate(-50%,-50%) scale(1.6)"; }
      });
      el.addEventListener("mouseleave", () => {
        if (cursor) cursor.style.transform = "translate(-50%,-50%) scale(1)";
        if (ring) { ring.style.opacity = "0.45"; ring.style.transform = "translate(-50%,-50%) scale(1)"; }
      });
    });

    // Nav scroll
    const onScroll = () => {
      const nav = document.getElementById("navbar");
      if (nav) nav.classList.toggle("scrolled", window.scrollY > 60);
    };
    window.addEventListener("scroll", onScroll);

    // Scroll reveal
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("visible"); });
    }, { threshold: 0.1 });
    document.querySelectorAll(".reveal").forEach(el => obs.observe(el));

    // Counters
    const cObs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target as HTMLElement;
        const target = +(el.dataset.count || 0);
        let cur = 0; const step = target / 45;
        const t = setInterval(() => {
          cur = Math.min(cur + step, target);
          el.textContent = Math.floor(cur) + (el.dataset.count === "100" ? "%" : "");
          if (cur >= target) clearInterval(t);
        }, 28);
        cObs.unobserve(el);
      });
    }, { threshold: 0.5 });
    document.querySelectorAll("[data-count]").forEach(el => cObs.observe(el));

    return () => {
      document.removeEventListener("mousemove", onMove);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const openLightbox = (emoji: string, label: string, caption: string) => {
    const canvas = document.createElement("canvas");
    canvas.width = 800; canvas.height = 500;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#dce8f8"; ctx.fillRect(0, 0, 800, 500);
    ctx.strokeStyle = "rgba(59,125,216,0.06)"; ctx.lineWidth = 1;
    for (let i = -500; i < 1300; i += 12) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 500, 500); ctx.stroke(); }
    ctx.font = "120px serif"; ctx.textAlign = "center"; ctx.fillText(emoji, 400, 300);
    ctx.font = "500 22px sans-serif"; ctx.fillStyle = "#4A5568"; ctx.fillText(label, 400, 390);
    const img = document.getElementById("lightbox-img") as HTMLImageElement;
    const cap = document.getElementById("lightbox-caption")!;
    if (img) img.src = canvas.toDataURL();
    if (cap) cap.textContent = caption;
    document.getElementById("lightbox")?.classList.add("open");
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    document.getElementById("lightbox")?.classList.remove("open");
    document.body.style.overflow = "";
  };

  const toggleLike = (e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = e.currentTarget;
    const liked = btn.classList.toggle("liked");
    const n = parseInt(btn.textContent?.replace(/\D/g, "") || "0");
    btn.textContent = "👍 " + (liked ? n + 1 : n - 1);
  };

  return (
    <>
      <Head>
        <title>Uncle Lim Is Here</title>
        <meta name="description" content="Finance, life and everything in between. Unit Trust Consultant, Malaysia." />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,600;1,400;1,600&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap" rel="stylesheet" />
      </Head>

      <style jsx global>{`
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        :root{
          --blue:#3B7DD8;--blue-l:#5B97F0;--blue-d:#2A5FA8;--blue-faint:#EBF2FF;
          --ink:#1A1F2E;--ink2:#4A5568;--ink3:#8A96A8;
          --cream:#F4F7FF;--white:#fff;--border:#DDE8F8;
          --gold:#E8973A;--green:#5A8A52;
        }
        html{scroll-behavior:smooth}
        body{
          font-family:'DM Sans',sans-serif;
          background-color:var(--cream);
          background-image:repeating-linear-gradient(-45deg,transparent,transparent 6px,rgba(59,125,216,0.04) 6px,rgba(59,125,216,0.04) 7px);
          background-attachment:fixed;
          color:var(--ink);overflow-x:hidden;cursor:none;
        }
        #cursor{position:fixed;width:10px;height:10px;background:var(--blue);border-radius:50%;pointer-events:none;z-index:9999;transform:translate(-50%,-50%);transition:transform 0.1s;mix-blend-mode:multiply}
        #cursor-ring{position:fixed;width:32px;height:32px;border:1.5px solid var(--blue);border-radius:50%;pointer-events:none;z-index:9998;transform:translate(-50%,-50%);transition:all 0.13s ease;opacity:0.45}
        nav{position:fixed;top:0;left:0;right:0;z-index:300;display:flex;align-items:center;justify-content:space-between;padding:1.1rem 3rem;background:rgba(244,247,255,0.82);backdrop-filter:blur(18px);border-bottom:1px solid rgba(221,232,248,0.6);transition:padding 0.3s,box-shadow 0.3s}
        nav.scrolled{padding:0.7rem 3rem;box-shadow:0 4px 24px rgba(59,125,216,0.09)}
        .nav-logo{font-family:'Lora',serif;font-size:1.12rem;color:var(--ink);font-weight:600;letter-spacing:-0.02em;text-decoration:none}
        .nav-logo span{color:var(--blue);font-style:italic}
        .nav-links{display:flex;gap:2rem;list-style:none;align-items:center}
        .nav-links a{font-size:0.84rem;font-weight:500;color:var(--ink2);text-decoration:none;position:relative;padding-bottom:2px;transition:color 0.2s}
        .nav-links a::after{content:'';position:absolute;bottom:0;left:0;width:0;height:1.5px;background:var(--blue);transition:width 0.25s}
        .nav-links a:hover{color:var(--blue)}
        .nav-links a:hover::after{width:100%}
        .nav-cta{background:var(--blue)!important;color:white!important;padding:0.42rem 1.1rem!important;border-radius:2rem!important;font-size:0.8rem!important}
        .nav-cta::after{display:none!important}
        .nav-cta:hover{background:var(--blue-d)!important;transform:translateY(-1px)!important}

        /* HERO */
        .hero-banner{position:relative;width:100%;height:100vh;min-height:600px;overflow:hidden;background:linear-gradient(160deg,#1a3a6e 0%,#1e4fa8 35%,#2d6fd4 65%,#4a8ee8 100%)}
        .wave-container{position:absolute;inset:0;width:100%;height:100%}
        .wave-container svg{position:absolute;width:200%;height:100%;top:0;left:0}
        .wave1{animation:waveFlow 18s linear infinite;opacity:0.18}
        .wave2{animation:waveFlow 24s linear infinite reverse;opacity:0.13;animation-delay:-6s}
        .wave3{animation:waveFlow 14s linear infinite;opacity:0.22;animation-delay:-3s}
        .wave4{animation:waveFlow 20s linear infinite reverse;opacity:0.1;animation-delay:-10s}
        @keyframes waveFlow{from{transform:translateX(0)}to{transform:translateX(-50%)}}
        .orb{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(91,151,240,0.35),transparent 70%);pointer-events:none}
        .orb1{width:500px;height:500px;top:-100px;right:-80px;animation:orbFloat 12s ease-in-out infinite}
        .orb2{width:350px;height:350px;bottom:-50px;left:-60px;animation:orbFloat 16s ease-in-out infinite;animation-delay:-5s}
        .orb3{width:250px;height:250px;top:40%;left:40%;animation:orbFloat 10s ease-in-out infinite;animation-delay:-2s}
        @keyframes orbFloat{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(20px,-30px) scale(1.05)}66%{transform:translate(-15px,20px) scale(0.95)}}
        .hero-grid-overlay{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.04) 1px,transparent 1px);background-size:60px 60px}
        .hero-content{position:absolute;inset:0;display:flex;align-items:center;max-width:1200px;margin:0 auto;left:0;right:0;padding:0 3rem;gap:4rem}
        .hero-left{flex:1;z-index:2}
        .hero-eyebrow{display:inline-flex;align-items:center;gap:0.6rem;font-size:0.74rem;font-weight:500;letter-spacing:0.12em;text-transform:uppercase;color:rgba(255,255,255,0.75);margin-bottom:1.4rem;opacity:0;animation:fadeUp 0.8s 0.3s ease forwards}
        .hero-eyebrow .dot{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,0.9);animation:pulse 2s infinite}
        @keyframes pulse{0%,100%{box-shadow:0 0 0 0 rgba(255,255,255,0.4)}50%{box-shadow:0 0 0 7px rgba(255,255,255,0)}}
        .hero-title{font-family:'Lora',serif;font-size:clamp(2.4rem,4vw,4rem);line-height:1.15;letter-spacing:-0.03em;color:white;margin-bottom:1.4rem}
        .hero-title .line{display:block;overflow:hidden}
        .hero-title .line span{display:block;animation:slideUp 0.9s ease both}
        .hero-title .line:nth-child(1) span{animation-delay:0.4s}
        .hero-title .line:nth-child(2) span{animation-delay:0.55s}
        .hero-title .line:nth-child(3) span{animation-delay:0.7s}
        .hero-title em{font-style:italic;color:rgba(180,210,255,0.95)}
        @keyframes slideUp{from{transform:translateY(110%);opacity:0}to{transform:translateY(0);opacity:1}}
        .hero-desc{font-size:1rem;line-height:1.8;color:rgba(255,255,255,0.72);max-width:440px;margin-bottom:2.2rem;opacity:0;animation:fadeUp 0.8s 0.9s ease forwards}
        .hero-actions{display:flex;gap:1rem;flex-wrap:wrap;opacity:0;animation:fadeUp 0.8s 1.05s ease forwards}
        .btn{display:inline-flex;align-items:center;gap:0.5rem;padding:0.82rem 1.8rem;border-radius:0.55rem;font-size:0.9rem;font-weight:500;text-decoration:none;transition:all 0.25s}
        .btn-white{background:white;color:var(--blue);box-shadow:0 4px 20px rgba(0,0,0,0.2)}
        .btn-white:hover{transform:translateY(-2px);box-shadow:0 8px 28px rgba(0,0,0,0.25)}
        .btn-ghost{border:1.5px solid rgba(255,255,255,0.45);color:white}
        .btn-ghost:hover{background:rgba(255,255,255,0.12);transform:translateY(-2px)}
        .hero-right{flex-shrink:0;z-index:2;opacity:0;animation:fadeUp 0.9s 0.5s ease forwards}
        .profile-card{background:rgba(255,255,255,0.1);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,0.2);border-radius:1.5rem;padding:2rem;width:320px;box-shadow:0 20px 60px rgba(0,0,0,0.2)}
        .card-top{display:flex;align-items:center;gap:1rem;margin-bottom:1.2rem;border-bottom:1px solid rgba(255,255,255,0.15);padding-bottom:1.2rem}
        .avatar{width:60px;height:60px;border-radius:50%;flex-shrink:0;background:rgba(255,255,255,0.2);border:2px solid rgba(255,255,255,0.4);display:flex;align-items:center;justify-content:center;font-family:'Lora',serif;font-size:1.4rem;color:white;font-weight:600}
        .card-name{font-family:'Lora',serif;font-size:1.15rem;font-weight:600;color:white;margin-bottom:0.2rem}
        .card-role{font-size:0.75rem;color:rgba(255,255,255,0.65);line-height:1.4}
        .card-tags{display:flex;flex-wrap:wrap;gap:0.4rem;margin-bottom:1.2rem}
        .tag{font-size:0.72rem;background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.2);color:rgba(255,255,255,0.85);padding:0.25rem 0.65rem;border-radius:2rem;font-weight:500;transition:all 0.2s;cursor:default}
        .tag:hover{background:rgba(255,255,255,0.22);color:white;transform:scale(1.05)}
        .card-stats{display:grid;grid-template-columns:1fr 1fr;gap:0.7rem}
        .stat-box{background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.12);border-radius:0.7rem;padding:0.75rem;text-align:center;transition:all 0.2s;cursor:default}
        .stat-box:hover{background:rgba(255,255,255,0.15);transform:translateY(-2px)}
        .stat-num{font-family:'Lora',serif;font-size:1.4rem;font-weight:600;color:white;display:block}
        .stat-label{font-size:0.68rem;color:rgba(255,255,255,0.6);margin-top:0.1rem}
        .hero-bottom-wave{position:absolute;bottom:-1px;left:0;right:0;z-index:10}
        .hero-bottom-wave svg{display:block;width:100%}

        /* REVEAL */
        .reveal{opacity:0;transform:translateY(28px);transition:opacity 0.7s ease,transform 0.7s ease}
        .reveal.visible{opacity:1;transform:translateY(0)}

        /* SECTIONS */
        .section{max-width:1200px;margin:0 auto;padding:5rem 3rem}
        .section-head{display:flex;align-items:center;gap:1.2rem;margin-bottom:3rem}
        .section-head h2{font-family:'Lora',serif;font-size:1.75rem;font-weight:600;letter-spacing:-0.02em;white-space:nowrap}
        .section-line{flex:1;height:1px;background:var(--border)}
        .section-head a{font-size:0.81rem;color:var(--blue);text-decoration:none;white-space:nowrap;font-weight:500}
        .section-alt{background:white;background-image:repeating-linear-gradient(-45deg,transparent,transparent 6px,rgba(59,125,216,0.03) 6px,rgba(59,125,216,0.03) 7px)}
        .section-alt-inner{max-width:1200px;margin:0 auto;padding:5rem 3rem}

        /* POSTS */
        .posts-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1.5rem}
        .post-card{background:white;border:1px solid var(--border);border-radius:1.1rem;overflow:hidden;text-decoration:none;color:inherit;transition:transform 0.3s,box-shadow 0.3s;display:block}
        .post-card:hover{transform:translateY(-5px);box-shadow:0 16px 44px rgba(59,125,216,0.13)}
        .post-img{width:100%;height:175px;background:linear-gradient(135deg,#dce8f8,#c8dcf4);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0.4rem;font-size:2.8rem}
        .post-img small{font-size:0.72rem;color:var(--ink3)}
        .post-body{padding:1.3rem}
        .post-cat{font-size:0.7rem;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:0.55rem;display:inline-block}
        .cat-finance{color:var(--blue)}.cat-life{color:var(--gold)}.cat-thoughts{color:var(--green)}
        .post-title{font-family:'Lora',serif;font-size:1rem;font-weight:600;line-height:1.4;color:var(--ink);margin-bottom:0.55rem}
        .post-excerpt{font-size:0.82rem;line-height:1.65;color:var(--ink2);margin-bottom:0.85rem}
        .post-meta{font-size:0.73rem;color:var(--ink3);display:flex;align-items:center;gap:0.5rem}
        .post-meta::before{content:'';width:14px;height:1px;background:var(--border)}

        /* THOUGHTS */
        .thoughts-list{display:flex;flex-direction:column;gap:0.85rem}
        .thought{background:white;border:1px solid var(--border);border-radius:0.9rem;padding:1.2rem 1.5rem;display:flex;gap:1.2rem;align-items:flex-start;transition:border-color 0.2s,transform 0.2s,box-shadow 0.2s;cursor:default}
        .thought:hover{border-color:var(--blue-l);transform:translateX(5px);box-shadow:0 4px 18px rgba(59,125,216,0.08)}
        .thought-bar{width:3px;border-radius:2px;background:linear-gradient(to bottom,var(--blue-l),var(--blue-d));align-self:stretch;flex-shrink:0;min-height:20px}
        .thought-text{font-size:0.94rem;line-height:1.72;color:var(--ink2)}
        .thought-text strong{color:var(--ink);font-weight:500}
        .thought-footer{display:flex;justify-content:space-between;align-items:center;margin-top:0.55rem}
        .thought-date{font-size:0.72rem;color:var(--ink3)}
        .thought-react{font-size:0.74rem;color:var(--ink3);background:var(--cream);border:1px solid var(--border);padding:0.2rem 0.6rem;border-radius:1rem;cursor:pointer;transition:all 0.2s}
        .thought-react:hover,.thought-react.liked{background:var(--blue-faint);color:var(--blue);border-color:var(--blue-l)}

        /* GALLERY */
        .gallery-grid{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:180px;gap:0.85rem}
        .gallery-item{border-radius:0.85rem;overflow:hidden;cursor:pointer;position:relative;background:linear-gradient(135deg,#dce8f8,#c8dcf4);transition:transform 0.3s}
        .gallery-item:nth-child(1){grid-column:span 2;grid-row:span 2}
        .gallery-item:nth-child(4){grid-column:span 2}
        .gallery-item:hover{transform:scale(1.02);z-index:2}
        .gallery-placeholder{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0.4rem;font-size:2.5rem}
        .gallery-placeholder span{font-size:0.72rem;color:var(--ink3)}
        .gallery-overlay{position:absolute;inset:0;background:rgba(26,31,46,0);display:flex;align-items:center;justify-content:center;transition:background 0.3s}
        .gallery-overlay-icon{color:white;font-size:1.4rem;opacity:0;transform:scale(0.7);transition:all 0.3s}
        .gallery-item:hover .gallery-overlay{background:rgba(26,31,46,0.38)}
        .gallery-item:hover .gallery-overlay-icon{opacity:1;transform:scale(1)}
        .gallery-label{position:absolute;bottom:0;left:0;right:0;padding:0.6rem 0.9rem;background:linear-gradient(transparent,rgba(26,31,46,0.6));color:white;font-size:0.72rem;font-weight:500;opacity:0;transform:translateY(5px);transition:all 0.3s}
        .gallery-item:hover .gallery-label{opacity:1;transform:translateY(0)}

        /* LIGHTBOX */
        #lightbox{position:fixed;inset:0;z-index:1000;background:rgba(8,12,24,0.96);display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;transition:opacity 0.3s;backdrop-filter:blur(10px)}
        #lightbox.open{opacity:1;pointer-events:all}
        #lightbox-inner{position:relative;display:flex;flex-direction:column;align-items:center;gap:1rem}
        #lightbox-img{max-width:82vw;max-height:80vh;border-radius:1rem;object-fit:contain;transform:scale(0.88);transition:transform 0.35s;box-shadow:0 30px 80px rgba(0,0,0,0.6)}
        #lightbox.open #lightbox-img{transform:scale(1)}
        #lightbox-close{position:fixed;top:1.5rem;right:1.5rem;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);color:white;font-size:1rem;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background 0.2s}
        #lightbox-caption{color:rgba(255,255,255,0.6);font-size:0.83rem}

        /* TOOLS */
        .tools-banner{background:linear-gradient(135deg,var(--blue) 0%,var(--blue-d) 100%);border-radius:1.5rem;padding:3rem;display:flex;align-items:center;justify-content:space-between;gap:2rem;overflow:hidden;position:relative}
        .tools-banner::before{content:'';position:absolute;top:-100px;right:-100px;width:400px;height:400px;border-radius:50%;border:1px solid rgba(255,255,255,0.07)}
        .tools-banner-bg{position:absolute;inset:0;background-image:repeating-linear-gradient(-45deg,transparent,transparent 10px,rgba(255,255,255,0.025) 10px,rgba(255,255,255,0.025) 11px);border-radius:1.5rem}
        .tools-text{position:relative;z-index:1}
        .tools-text h3{font-family:'Lora',serif;font-size:1.65rem;color:white;margin-bottom:0.6rem;font-style:italic}
        .tools-text p{font-size:0.88rem;color:rgba(255,255,255,0.78);line-height:1.7;max-width:420px}
        .tools-cards{display:flex;gap:0.85rem;flex-shrink:0;position:relative;z-index:1}
        .tool-chip{background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.18);border-radius:0.85rem;padding:1rem 1.2rem;color:white;text-align:center;cursor:default;transition:all 0.2s;min-width:105px}
        .tool-chip:hover{background:rgba(255,255,255,0.2);transform:translateY(-4px)}
        .tool-chip-icon{font-size:1.6rem;display:block;margin-bottom:0.3rem}
        .tool-chip-label{font-size:0.72rem;font-weight:500}
        .tool-chip-status{font-size:0.63rem;background:rgba(255,255,255,0.15);border-radius:1rem;padding:0.15rem 0.5rem;margin-top:0.4rem;display:inline-block}

        /* FOOTER */
        footer{border-top:1px solid var(--border);background:white;padding:2.5rem 3rem}
        .footer-inner{max-width:1200px;margin:0 auto;display:flex;align-items:center;justify-content:space-between}
        .footer-logo{font-family:'Lora',serif;font-size:1rem;color:var(--blue);font-style:italic}
        .footer-links{display:flex;gap:1.5rem}
        .footer-links a{font-size:0.79rem;color:var(--ink3);text-decoration:none;transition:color 0.2s}
        .footer-links a:hover{color:var(--blue)}
        .footer-note{font-size:0.77rem;color:var(--ink3)}

        @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}

        @media(max-width:900px){
          nav{padding:1rem 1.5rem}
          .hero-right{display:none}
          .hero-content{padding:0 1.5rem}
          .section,.section-alt-inner{padding:3.5rem 1.5rem}
          .posts-grid{grid-template-columns:1fr}
          .gallery-grid{grid-template-columns:repeat(2,1fr)}
          .gallery-item:nth-child(1){grid-column:span 2}
          .gallery-item:nth-child(4){grid-column:span 2}
          .tools-banner{flex-direction:column}
          .footer-inner{flex-direction:column;gap:1rem;text-align:center}
          .footer-links{justify-content:center}
        }
      `}</style>

      {/* CURSOR */}
      <div id="cursor" ref={cursorRef}></div>
      <div id="cursor-ring" ref={ringRef}></div>

      {/* LIGHTBOX */}
      <div id="lightbox" onClick={(e) => { if (e.target === e.currentTarget) closeLightbox(); }}>
        <button id="lightbox-close" onClick={closeLightbox}>✕</button>
        <div id="lightbox-inner">
          <img id="lightbox-img" src="" alt="" />
          <div id="lightbox-caption"></div>
        </div>
      </div>

      {/* NAV */}
      <nav id="navbar">
        <a href="#" className="nav-logo">uncle<span>lim</span>ishere</a>
        <ul className="nav-links">
          <li><a href="#blog">Blog</a></li>
          <li><a href="#thoughts">Thoughts</a></li>
          <li><a href="#gallery">Gallery</a></li>
          <li><a href="#tools">Tools</a></li>
          <li><a href="#contact" className="nav-cta">Say Hi →</a></li>
        </ul>
      </nav>

      {/* HERO BANNER */}
      <section className="hero-banner">
        <div className="wave-container">
          <svg className="wave1" viewBox="0 0 1440 560" preserveAspectRatio="none">
            <path d="M0,280 C120,340 240,180 360,260 C480,340 600,200 720,280 C840,360 960,200 1080,260 C1200,320 1320,180 1440,260 L1440,560 L0,560 Z" fill="rgba(100,170,255,1)"/>
            <path d="M1440,280 C1560,340 1680,180 1800,260 C1920,340 2040,200 2160,280 C2280,360 2400,200 2520,260 C2640,320 2760,180 2880,260 L2880,560 L1440,560 Z" fill="rgba(100,170,255,1)"/>
          </svg>
          <svg className="wave2" viewBox="0 0 1440 560" preserveAspectRatio="none">
            <path d="M0,320 C180,260 300,420 480,340 C660,260 780,400 960,320 C1140,240 1260,380 1440,300 L1440,560 L0,560 Z" fill="rgba(150,200,255,1)"/>
            <path d="M1440,320 C1620,260 1740,420 1920,340 C2100,260 2220,400 2400,320 C2580,240 2700,380 2880,300 L2880,560 L1440,560 Z" fill="rgba(150,200,255,1)"/>
          </svg>
          <svg className="wave3" viewBox="0 0 1440 560" preserveAspectRatio="none">
            <path d="M0,360 C160,300 320,440 480,380 C640,320 800,440 960,360 C1120,280 1280,400 1440,340 L1440,560 L0,560 Z" fill="rgba(60,120,220,1)"/>
            <path d="M1440,360 C1600,300 1760,440 1920,380 C2080,320 2240,440 2400,360 C2560,280 2720,400 2880,340 L2880,560 L1440,560 Z" fill="rgba(60,120,220,1)"/>
          </svg>
          <svg className="wave4" viewBox="0 0 1440 560" preserveAspectRatio="none">
            <path d="M0,400 C200,360 400,460 600,400 C800,340 1000,460 1200,380 C1300,340 1380,400 1440,380 L1440,560 L0,560 Z" fill="rgba(30,90,180,1)"/>
            <path d="M1440,400 C1640,360 1840,460 2040,400 C2240,340 2440,460 2640,380 C2740,340 2820,400 2880,380 L2880,560 L1440,560 Z" fill="rgba(30,90,180,1)"/>
          </svg>
        </div>
        <div className="orb orb1"></div>
        <div className="orb orb2"></div>
        <div className="orb orb3"></div>
        <div className="hero-grid-overlay"></div>
        <div className="hero-content">
          <div className="hero-left">
            <div className="hero-eyebrow"><span className="dot"></span> Unit Trust Consultant · Malaysia</div>
            <h1 className="hero-title">
              <span className="line"><span>Hi, I&apos;m Uncle Lim.</span></span>
              <span className="line"><span>Finance, life & <em>everything</em></span></span>
              <span className="line"><span>in between.</span></span>
            </h1>
            <p className="hero-desc">From managing a listed company to exploring unit trusts — and everything else in between. Serious when it matters, chill when it doesn&apos;t.</p>
            <div className="hero-actions">
              <a href="#blog" className="btn btn-white">Read the Blog →</a>
              <a href="#gallery" className="btn btn-ghost">See My World</a>
            </div>
          </div>
          <div className="hero-right">
            <div className="profile-card">
              <div className="card-top">
                <div className="avatar">L</div>
                <div>
                  <div className="card-name">Uncle Lim</div>
                  <div className="card-role">Unit Trust Consultant<br/>Ex-Listed Co. Manager</div>
                </div>
              </div>
              <div className="card-tags">
                {["Unit Trust","Finance","Investing","Malaysia","Life","Exploring"].map(t => (
                  <span key={t} className="tag">{t}</span>
                ))}
              </div>
              <div className="card-stats">
                {[{n:"12",l:"Articles written"},{n:"8",l:"Years corporate"},{n:"24",l:"Places explored"},{n:"100",l:"% Honest sharing"}].map(s => (
                  <div key={s.l} className="stat-box">
                    <span className="stat-num" data-count={s.n}>0</span>
                    <div className="stat-label">{s.l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="hero-bottom-wave">
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none">
            <path d="M0,40 C240,80 480,0 720,40 C960,80 1200,10 1440,40 L1440,80 L0,80 Z" fill="#F4F7FF"/>
          </svg>
        </div>
      </section>

      {/* BLOG */}
      <section className="section" id="blog">
        <div className="section-head reveal">
          <h2>Latest Posts</h2>
          <div className="section-line"></div>
          <a href="#">View all →</a>
        </div>
        <div className="posts-grid">
          {[
            {icon:"📈",cat:"cat-finance",catLabel:"Unit Trust",title:"Why I Chose Unit Trust Consulting (And What I Didn't Expect)",excerpt:"From managing a team in a listed company to explaining funds over teh tarik — the real story.",date:"Feb 20, 2025",time:"5 min read"},
            {icon:"💰",cat:"cat-finance",catLabel:"Finance",title:"Ringgit Reality: What Most Malaysians Get Wrong About Investing",excerpt:"No jargon. Just things I wish someone told me earlier — and now tell everyone who asks.",date:"Feb 14, 2025",time:"7 min read"},
            {icon:"🏙️",cat:"cat-life",catLabel:"Life",title:"One Weekend in Ipoh and a Few Thoughts on Slowing Down",excerpt:"White coffee, old shophouses, and a reminder that not everything needs to be optimised.",date:"Feb 8, 2025",time:"4 min read"},
          ].map((p,i) => (
            <a href="#" key={i} className="post-card reveal" style={{transitionDelay:`${i*0.1}s`}}>
              <div className="post-img">{p.icon}<small>{p.catLabel}</small></div>
              <div className="post-body">
                <span className={`post-cat ${p.cat}`}>{p.catLabel}</span>
                <div className="post-title">{p.title}</div>
                <div className="post-excerpt">{p.excerpt}</div>
                <div className="post-meta">{p.date} · {p.time}</div>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* THOUGHTS */}
      <div className="section-alt">
        <div className="section-alt-inner" id="thoughts">
          <div className="section-head reveal">
            <h2>Quick Thoughts</h2>
            <div className="section-line"></div>
            <a href="#">All thoughts →</a>
          </div>
          <div className="thoughts-list">
            {[
              {text:<>People ask me if unit trusts are <strong>&quot;safe.&quot;</strong> I always say: safer than not doing anything with your money while inflation quietly eats it every year.</>,date:"Feb 23, 2025",likes:3},
              {text:<>The best thing about being a manager in a listed company? You learn that <strong>most big decisions are made with incomplete information.</strong> Investing is exactly the same.</>,date:"Feb 17, 2025",likes:7},
              {text:<>Explored Cameron Highlands last weekend. <strong>Cold air and slow pace</strong> resets the brain better than any productivity hack. Highly recommend doing nothing productive for 48 hours.</>,date:"Feb 10, 2025",likes:11},
            ].map((t,i) => (
              <div key={i} className="thought reveal" style={{transitionDelay:`${i*0.07}s`}}>
                <div className="thought-bar"></div>
                <div style={{flex:1}}>
                  <div className="thought-text">{t.text}</div>
                  <div className="thought-footer">
                    <span className="thought-date">{t.date}</span>
                    <button className="thought-react" onClick={toggleLike}>👍 {t.likes}</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* GALLERY */}
      <section className="section" id="gallery">
        <div className="section-head reveal">
          <h2>My World</h2>
          <div className="section-line"></div>
          <a href="#">Full gallery →</a>
        </div>
        <div className="gallery-grid reveal">
          {[
            {emoji:"🏔️",label:"Cameron Highlands",caption:"Cameron Highlands 🏔️"},
            {emoji:"☕",label:"Ipoh Morning",caption:"Ipoh white coffee ☕"},
            {emoji:"🌆",label:"KL Skyline",caption:"KL skyline at dusk 🌆"},
            {emoji:"🍜",label:"Penang Food",caption:"Penang hawker food 🍜"},
            {emoji:"🌊",label:"East Coast",caption:"East Coast escape 🌊"},
            {emoji:"🌿",label:"Jungle Trail",caption:"Jungle trails 🌿"},
          ].map((g,i) => (
            <div key={i} className="gallery-item" onClick={() => openLightbox(g.emoji, g.label, g.caption)}>
              <div className="gallery-placeholder">{g.emoji}<span>{g.label}</span></div>
              <div className="gallery-overlay"><span className="gallery-overlay-icon">⊕</span></div>
              <div className="gallery-label">{g.label}</div>
            </div>
          ))}
        </div>
        <p style={{fontSize:"0.78rem",color:"var(--ink3)",marginTop:"1.2rem",textAlign:"center"}}>📷 Placeholders — swap in your real photos later</p>
      </section>

      {/* TOOLS */}
      <div className="section-alt">
        <div className="section-alt-inner" id="tools">
          <div className="section-head reveal">
            <h2>Tools</h2>
            <div className="section-line"></div>
          </div>
          <div className="tools-banner reveal">
            <div className="tools-banner-bg"></div>
            <div className="tools-text">
              <h3>Unit Trust Tools — Coming Soon</h3>
              <p>Calculators, fund comparisons, and smart tools built for everyday Malaysians who want to invest smarter — without needing a finance degree.</p>
            </div>
            <div className="tools-cards">
              {[{icon:"📊",label:"Fund Compare"},{icon:"🧮",label:"Return Calc"},{icon:"📅",label:"Goal Planner"}].map(t => (
                <div key={t.label} className="tool-chip">
                  <span className="tool-chip-icon">{t.icon}</span>
                  <div className="tool-chip-label">{t.label}</div>
                  <div className="tool-chip-status">Soon</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <footer id="contact">
        <div className="footer-inner">
          <div className="footer-logo">unclelimishere</div>
          <div className="footer-links">
            <a href="#blog">Blog</a>
            <a href="#thoughts">Thoughts</a>
            <a href="#gallery">Gallery</a>
            <a href="#tools">Tools</a>
          </div>
          <div className="footer-note">No ads · Just honest sharing · Malaysia 🇲🇾</div>
        </div>
      </footer>
    </>
  );
}
