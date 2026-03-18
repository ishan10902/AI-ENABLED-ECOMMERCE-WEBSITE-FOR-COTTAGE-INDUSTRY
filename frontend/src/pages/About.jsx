import React, { useEffect, useRef, useState } from "react";
import Title from "../components/Title";
import about from "../assets/about_img.png";
import NewsletterBox from "../components/NewsletterBox";

/* ── tiny hook: count up when element enters viewport ── */
function useCountUp(target, duration = 1800) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        let start = 0;
        const step = Math.ceil(target / (duration / 16));
        const id = setInterval(() => {
          start += step;
          if (start >= target) { setCount(target); clearInterval(id); }
          else setCount(start);
        }, 16);
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target, duration]);
  return [count, ref];
}

/* ── stat card ── */
const Stat = ({ value, suffix = "+", label }) => {
  const [count, ref] = useCountUp(value);
  return (
    <div ref={ref} className="flex flex-col items-center">
      <span className="text-4xl md:text-5xl font-bold text-white">
        {count.toLocaleString()}{suffix}
      </span>
      <span className="mt-1 text-sm md:text-base text-amber-200 tracking-widest uppercase">
        {label}
      </span>
    </div>
  );
};

/* ── feature card ── */
const FeatureCard = ({ icon, title, description, delay }) => (
  <div
    className="group relative bg-white rounded-2xl p-7 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 overflow-hidden"
    style={{ animationDelay: delay }}
  >
    {/* decorative gradient blob */}
    <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-amber-100 opacity-60 group-hover:scale-150 transition-transform duration-700" />
    <div className="relative text-4xl mb-4">{icon}</div>
    <h4 className="relative text-lg font-bold text-gray-800 mb-2">{title}</h4>
    <p className="relative text-gray-500 text-sm leading-relaxed">{description}</p>
    {/* bottom accent bar */}
    <div className="absolute bottom-0 left-0 h-1 w-0 group-hover:w-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500 rounded-b-2xl" />
  </div>
);

/* ── timeline item ── */
const TimelineItem = ({ year, title, description, align }) => (
  <div className={`flex gap-8 items-start ${align === "right" ? "flex-row-reverse" : ""}`}>
    <div className="flex-shrink-0 flex flex-col items-center">
      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold shadow-lg text-sm">
        {year}
      </div>
      <div className="w-0.5 h-16 bg-amber-200 mt-2" />
    </div>
    <div className={`bg-white rounded-2xl shadow-md p-5 mb-4 max-w-sm ${align === "right" ? "text-right" : ""}`}>
      <h5 className="font-bold text-gray-800 mb-1">{title}</h5>
      <p className="text-gray-500 text-sm leading-relaxed">{description}</p>
    </div>
  </div>
);

/* ════════════════════════════════════════════════════ */
const About = () => {
  return (
    <div className="overflow-hidden">

      {/* ── HERO BANNER ─────────────────────────────── */}
      <section className="relative bg-gradient-to-br from-stone-900 via-amber-950 to-stone-900 py-24 px-6 text-center overflow-hidden">
        {/* decorative circles */}
        <div className="absolute top-0 left-0 w-72 h-72 bg-amber-500 opacity-10 rounded-full -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-orange-400 opacity-10 rounded-full translate-x-1/3 translate-y-1/3" />

        <div className="relative z-10 max-w-3xl mx-auto">
          <span className="inline-block px-4 py-1.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold tracking-widest uppercase mb-6 border border-amber-500/30">
            Our Story
          </span>
          <h1 className="text-5xl md:text-6xl font-extrabold text-white leading-tight mb-6">
            Crafted with{" "}
            <span className="bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">
              Heart &amp; Heritage
            </span>
          </h1>
          <p className="text-stone-300 text-lg md:text-xl leading-relaxed max-w-xl mx-auto">
            Discover who we are, what we stand for, and how we bring authentic
            cottage industry products closer to you.
          </p>
        </div>
      </section>

      {/* ── STATS BAR ────────────────────────────────── */}
      <section className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 py-12 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <Stat value={1200} label="Artisans" />
          <Stat value={8500} label="Products" />
          <Stat value={60} label="Villages" />
          <Stat value={95} suffix="%" label="Happy Buyers" />
        </div>
      </section>

      {/* ── WHO WE ARE ───────────────────────────────── */}
      <section className="max-w-6xl mx-auto py-20 px-6">
        <div className="flex flex-col lg:flex-row items-center gap-16">

          {/* image with floating badge */}
          <div className="lg:w-1/2 relative">
            <div className="absolute -inset-4 bg-gradient-to-br from-amber-200 to-orange-100 rounded-3xl -z-10" />
            <img
              src={about}
              alt="About Craft Nest"
              className="rounded-2xl shadow-2xl w-full object-cover hover:scale-[1.02] transition-transform duration-700"
            />
            {/* floating badge */}
            <div className="absolute -bottom-5 -right-5 bg-white rounded-2xl shadow-xl px-5 py-4 flex items-center gap-3 border border-amber-100">
              <span className="text-3xl">🏆</span>
              <div>
                <p className="text-xs text-gray-400 font-medium">Trusted Since</p>
                <p className="text-lg font-bold text-gray-800">2018</p>
              </div>
            </div>
          </div>

          {/* text */}
          <div className="lg:w-1/2 flex flex-col gap-6">
            <div>
              <Title text1="ABOUT" text2="US" />
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight">
              Bridging Artisans &amp;<br />
              <span className="text-amber-500">Modern Buyers</span>
            </h2>

            {[
              {
                icon: "🌿",
                text: "Welcome to <b>Craft Nest</b> — a platform dedicated to celebrating the artistry and craftsmanship of cottage industries. Each product is carefully made, carrying the essence of tradition and authenticity.",
              },
              {
                icon: "🤝",
                text: "We believe in handmade creations that tell a story — of skilled artisans, timeless techniques, and sustainable living. Every item is more than just a product; it's a reflection of culture, creativity, and community.",
              },
              {
                icon: "🎯",
                text: "Our mission: empower artisans, preserve traditions, and promote sustainability. When you shop at <b>Craft Nest</b>, you support communities and keep heritage alive.",
              },
            ].map(({ icon, text }, i) => (
              <div key={i} className="flex gap-4 items-start">
                <span className="text-2xl mt-0.5">{icon}</span>
                <p
                  className="text-gray-600 text-base leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: text }}
                />
              </div>
            ))}

            <div className="flex gap-4 mt-2 flex-wrap">
              <button className="px-7 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold rounded-xl shadow-lg hover:shadow-amber-200 hover:scale-105 transition-all duration-300">
                Shop Now
              </button>
              <button className="px-7 py-3 border-2 border-amber-500 text-amber-600 font-semibold rounded-xl hover:bg-amber-50 transition-all duration-300">
                Meet Artisans
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── OUR JOURNEY (TIMELINE) ───────────────────── */}
      <section className="bg-gradient-to-b from-amber-50 to-orange-50 py-20 px-6">
        <div className="max-w-4xl mx-auto text-center mb-12">
          <Title text1="OUR" text2="JOURNEY" />
          <h2 className="text-3xl font-extrabold text-gray-900 mt-2">Milestones That Define Us</h2>
        </div>
        <div className="max-w-2xl mx-auto flex flex-col gap-2">
          <TimelineItem year="'18" title="Founded with a Vision" description="Craft Nest was born with the mission to connect rural artisans with urban buyers across India." align="left" />
          <TimelineItem year="'20" title="100+ Artisans Onboarded" description="Reached our first major milestone, bringing over a hundred craftspeople onto the platform." align="right" />
          <TimelineItem year="'22" title="Nationwide Shipping" description="Expanded our logistics to deliver handcrafted goods to every corner of the country." align="left" />
          <TimelineItem year="'24" title="Global Community" description="Over 8,500 products and customers from 30+ countries celebrating Indian craftsmanship." align="right" />
        </div>
      </section>

      {/* ── WHY CHOOSE US ────────────────────────────── */}
      <section className="max-w-6xl mx-auto py-20 px-6">
        <div className="text-center mb-12">
          <Title text1="WHY" text2="CHOOSE US" />
          <h2 className="text-3xl font-extrabold text-gray-900 mt-2">The Craft Nest Difference</h2>
          <p className="mt-3 text-gray-500 max-w-xl mx-auto">
            We go beyond a marketplace — we're a movement for sustainable, artisan-led commerce.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          <FeatureCard
            icon="🏺"
            title="Authentic Products"
            description="Every product is handcrafted by skilled artisans, carrying authenticity and rich cultural heritage."
            delay="0ms"
          />
          <FeatureCard
            icon="🌱"
            title="Sustainable Living"
            description="We champion eco-friendly, sustainable practices that protect the environment for future generations."
            delay="100ms"
          />
          <FeatureCard
            icon="❤️"
            title="Community Support"
            description="Your purchase directly supports artisans and their families, empowering rural communities."
            delay="200ms"
          />
          <FeatureCard
            icon="🚚"
            title="Fast & Safe Delivery"
            description="Carefully packaged and swiftly delivered. Every order is handled with love and professionalism."
            delay="300ms"
          />
          <FeatureCard
            icon="🔒"
            title="Secure Shopping"
            description="Shop with confidence through our end-to-end encrypted, safe and reliable payment gateways."
            delay="400ms"
          />
          <FeatureCard
            icon="🌟"
            title="Quality Assured"
            description="Each item passes our quality checks to ensure you receive only the best handmade creations."
            delay="500ms"
          />
        </div>
      </section>

      {/* ── NEWSLETTER ───────────────────────────────── */}
      <section className="bg-gradient-to-br from-stone-900 via-amber-950 to-stone-900 py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <NewsletterBox />
        </div>
      </section>

    </div>
  );
};

export default About;