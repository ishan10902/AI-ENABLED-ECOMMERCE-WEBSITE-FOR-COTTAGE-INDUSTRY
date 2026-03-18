import React, { useState } from "react";
import Title from "../components/Title";
import contact from "../assets/contact_img.png";
import NewsletterBox from "../components/NewsletterBox";

/* ── Info Card ── */
const InfoCard = ({ icon, title, lines }) => (
  <div className="group relative bg-white rounded-2xl p-7 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 overflow-hidden flex flex-col gap-3">
    {/* decorative blob */}
    <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-amber-100 opacity-60 group-hover:scale-150 transition-transform duration-700" />
    {/* bottom accent */}
    <div className="absolute bottom-0 left-0 h-1 w-0 group-hover:w-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500 rounded-b-2xl" />
    <div className="relative text-4xl">{icon}</div>
    <h4 className="relative text-lg font-bold text-gray-800">{title}</h4>
    <div className="relative flex flex-col gap-1">
      {lines.map((line, i) => (
        <p key={i} className="text-gray-500 text-sm leading-relaxed">{line}</p>
      ))}
    </div>
  </div>
);

/* ════════════════════════════════════════════════════ */
const Contact = () => {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="overflow-hidden">

      {/* ── HERO BANNER ─────────────────────────────── */}
      <section className="relative bg-gradient-to-br from-stone-900 via-amber-950 to-stone-900 py-24 px-6 text-center overflow-hidden">
        {/* decorative circles */}
        <div className="absolute top-0 left-0 w-72 h-72 bg-amber-500 opacity-10 rounded-full -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-orange-400 opacity-10 rounded-full translate-x-1/3 translate-y-1/3" />

        <div className="relative z-10 max-w-3xl mx-auto">
          <span className="inline-block px-4 py-1.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold tracking-widest uppercase mb-6 border border-amber-500/30">
            Get In Touch
          </span>
          <h1 className="text-5xl md:text-6xl font-extrabold text-white leading-tight mb-6">
            We'd Love to{" "}
            <span className="bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">
              Hear From You
            </span>
          </h1>
          <p className="text-stone-300 text-lg md:text-xl leading-relaxed max-w-xl mx-auto">
            Have a question, feedback, or a partnership idea? Reach out to our
            friendly team and we'll get back to you shortly.
          </p>
        </div>
      </section>

      {/* ── CONTACT INFO CARDS ───────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <Title text1={"CONTACT"} text2={"US"} />
          <h2 className="text-3xl font-extrabold text-gray-900 mt-2">Find Us, Write Us, Call Us</h2>
          <p className="mt-3 text-gray-500 max-w-xl mx-auto">
            Our team is here to support you — whether it's about an order, a product, or a new collaboration.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          <InfoCard
            icon="📍"
            title="Our Store"
            lines={["123 Craft Street", "Kochi, Kerala, India – 682001"]}
          />
          <InfoCard
            icon="📞"
            title="Call Us"
            lines={["Tel: +91 98765 43210", "Mon – Sat, 10 AM – 6 PM IST"]}
          />
          <InfoCard
            icon="✉️"
            title="Email Us"
            lines={["admin@craftnest.com", "support@craftnest.com"]}
          />
        </div>
      </section>

      {/* ── IMAGE + CAREERS ───────────────────────────── */}
      <section className="bg-gradient-to-b from-amber-50 to-orange-50 py-20 px-6">
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center gap-16">

          {/* image with badge */}
          <div className="lg:w-1/2 relative">
            <div className="absolute -inset-4 bg-gradient-to-br from-amber-200 to-orange-100 rounded-3xl -z-10" />
            <img
              src={contact}
              alt="CraftNest Store"
              className="rounded-2xl shadow-2xl w-full object-cover hover:scale-[1.02] transition-transform duration-700"
            />
            <div className="absolute -bottom-5 -right-5 bg-white rounded-2xl shadow-xl px-5 py-4 flex items-center gap-3 border border-amber-100">
              <span className="text-3xl">💼</span>
              <div>
                <p className="text-xs text-gray-400 font-medium">Now Hiring</p>
                <p className="text-lg font-bold text-gray-800">Join Us!</p>
              </div>
            </div>
          </div>

          {/* careers text */}
          <div className="lg:w-1/2 flex flex-col gap-6">
            <Title text1={"CAREERS AT"} text2={"CRAFTNEST"} />
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight">
              Grow With a Purpose&#8209;Driven{" "}
              <span className="text-amber-500">Team</span>
            </h2>
            <div className="flex flex-col gap-4">
              {[
                { icon: "🌟", text: "Be part of a team that empowers thousands of artisans and preserves India's rich cultural heritage." },
                { icon: "🚀", text: "We offer exciting roles in tech, marketing, operations, and community outreach with real-world impact." },
                { icon: "🤝", text: "We believe in a collaborative, inclusive workspace where every voice matters and growth is celebrated." },
              ].map(({ icon, text }, i) => (
                <div key={i} className="flex gap-4 items-start">
                  <span className="text-2xl mt-0.5">{icon}</span>
                  <p className="text-gray-600 text-base leading-relaxed">{text}</p>
                </div>
              ))}
            </div>
            <div className="flex gap-4 mt-2 flex-wrap">
              <button className="px-7 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold rounded-xl shadow-lg hover:shadow-amber-200 hover:scale-105 transition-all duration-300">
                Explore Jobs
              </button>
              <button className="px-7 py-3 border-2 border-amber-500 text-amber-600 font-semibold rounded-xl hover:bg-amber-50 transition-all duration-300">
                Learn More
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── CONTACT FORM ─────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <Title text1={"SEND US A"} text2={"MESSAGE"} />
          <h2 className="text-3xl font-extrabold text-gray-900 mt-2">We Reply Within 24 Hours</h2>
          <p className="mt-3 text-gray-500 max-w-xl mx-auto">
            Fill out the form below and our team will get back to you as soon as possible.
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col lg:flex-row">
          {/* left decorative panel */}
          <div className="lg:w-2/5 bg-gradient-to-br from-stone-900 via-amber-950 to-stone-900 p-10 flex flex-col justify-between gap-8 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-48 h-48 bg-amber-500 opacity-10 rounded-full -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-orange-400 opacity-10 rounded-full translate-x-1/3 translate-y-1/3" />
            <div className="relative z-10">
              <span className="inline-block px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold tracking-widest uppercase mb-4 border border-amber-500/30">
                Contact Info
              </span>
              <h3 className="text-2xl font-extrabold text-white leading-snug mb-4">
                Let's start a conversation
              </h3>
              <p className="text-stone-300 text-sm leading-relaxed">
                Whether you're curious about a product, need help with an order, or want to partner with us — we're ready to answer any and all questions.
              </p>
            </div>
            <div className="relative z-10 flex flex-col gap-5">
              {[
                { icon: "📍", label: "123 Craft Street, Kochi, Kerala" },
                { icon: "📞", label: "+91 98765 43210" },
                { icon: "✉️", label: "admin@craftnest.com" },
                { icon: "🕘", label: "Mon – Sat, 10 AM – 6 PM IST" },
              ].map(({ icon, label }, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xl">{icon}</span>
                  <span className="text-stone-300 text-sm">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* right form panel */}
          <div className="lg:w-3/5 p-10">
            {submitted ? (
              <div className="h-full flex flex-col items-center justify-center gap-4 text-center py-16">
                <div className="text-6xl">🎉</div>
                <h3 className="text-2xl font-extrabold text-gray-800">Thanks for reaching out!</h3>
                <p className="text-gray-500 max-w-sm">
                  We've received your message and will get back to you within 24 hours.
                </p>
                <button
                  onClick={() => { setSubmitted(false); setForm({ name: "", email: "", subject: "", message: "" }); }}
                  className="mt-4 px-7 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold rounded-xl shadow-lg hover:scale-105 transition-all duration-300"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-6 h-full">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-semibold text-gray-700">Full Name <span className="text-amber-500">*</span></label>
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                      placeholder="John Doe"
                      className="border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-semibold text-gray-700">Email Address <span className="text-amber-500">*</span></label>
                    <input
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      required
                      placeholder="john@example.com"
                      className="border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-gray-700">Subject <span className="text-amber-500">*</span></label>
                  <input
                    name="subject"
                    value={form.subject}
                    onChange={handleChange}
                    required
                    placeholder="How can we help you?"
                    className="border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all"
                  />
                </div>
                <div className="flex flex-col gap-1.5 flex-1">
                  <label className="text-sm font-semibold text-gray-700">Message <span className="text-amber-500">*</span></label>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    required
                    rows={5}
                    placeholder="Write your message here..."
                    className="border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all resize-none"
                  />
                </div>
                <button
                  type="submit"
                  className="self-start px-8 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold rounded-xl shadow-lg hover:shadow-amber-200 hover:scale-105 transition-all duration-300"
                >
                  Send Message →
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ── FAQ STRIP ──────────────────────────────────── */}
      <section className="bg-gradient-to-b from-amber-50 to-orange-50 py-20 px-6">
        <div className="max-w-4xl mx-auto text-center mb-12">
          <Title text1={"QUICK"} text2={"ANSWERS"} />
          <h2 className="text-3xl font-extrabold text-gray-900 mt-2">Frequently Asked Questions</h2>
        </div>
        <div className="max-w-3xl mx-auto flex flex-col gap-4">
          {[
            { q: "How long does shipping take?", a: "Standard delivery takes 5–7 business days. Express options are available at checkout." },
            { q: "Can I return or exchange a product?", a: "Yes! We offer hassle-free returns within 15 days of delivery for most items." },
            { q: "How do I track my order?", a: "After dispatch you'll receive a tracking link via email and SMS." },
            { q: "Do you ship internationally?", a: "Yes, we ship to 30+ countries. International delivery takes 10–14 business days." },
          ].map(({ q, a }, i) => (
            <details
              key={i}
              className="group bg-white rounded-2xl shadow-md px-6 py-5 cursor-pointer hover:shadow-lg transition-all duration-300 overflow-hidden"
            >
              <summary className="flex justify-between items-center font-semibold text-gray-800 list-none">
                {q}
                <span className="ml-4 text-amber-500 text-xl group-open:rotate-45 transition-transform duration-300">+</span>
              </summary>
              <p className="mt-3 text-gray-500 text-sm leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ── NEWSLETTER ─────────────────────────────────── */}
      <section className="bg-gradient-to-br from-stone-900 via-amber-950 to-stone-900 py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <NewsletterBox />
        </div>
      </section>

    </div>
  );
};

export default Contact;