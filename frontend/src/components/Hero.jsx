import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import hero1 from '../assets/hero.png'
import hero2 from '../assets/hero2.png'
import hero3 from '../assets/hero3.png'

const slides = [
  {
    image: hero1,
    title: "Discover Handmade Elegance",
    subtitle: "Crafted With Passion & Tradition"
  },
  {
    image: hero2,
    title: "Authentic Cottage Creations",
    subtitle: "Support Local Artisans"
  },
  {
    image: hero3,
    title: "Pure & Traditional Food Products",
    subtitle: "Homemade • Organic • Freshly Crafted"
  }
]

const Hero = () => {

  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent(prev => (prev + 1) % slides.length)
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const nextSlide = () => {
    setCurrent((current + 1) % slides.length)
  }

  const prevSlide = () => {
    setCurrent((current - 1 + slides.length) % slides.length)
  }

  return (
    <section className='relative z-0 w-full h-[85vh] overflow-hidden bg-white'>

      {/* Decorative Glow Shapes */}
      <div className='absolute -top-32 -left-32 w-96 h-96 bg-amber-200 rounded-full blur-3xl opacity-20'></div>
      <div className='absolute -bottom-32 -right-32 w-96 h-96 bg-orange-200 rounded-full blur-3xl opacity-20'></div>

      {/* Slides */}
      <div
        className='flex transition-transform duration-700 ease-in-out h-full'
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {slides.map((slide, index) => (
          <div key={index} className='min-w-full h-full relative flex items-center justify-center overflow-hidden'>

            {/* Image with Soft Zoom */}
            <img
              src={slide.image}
              alt=""
              className={`absolute w-full h-full object-cover transition-transform duration-[5000ms] ${
                current === index ? 'scale-110' : 'scale-100'
              }`}
            />

            {/* Light Gradient Overlay */}
            <div className='absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-black/60'></div>

            {/* Content */}
            <div
              className={`relative z-10 text-center text-white px-6 max-w-3xl transition-all duration-700 ${
                current === index
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-10'
              }`}
            >
              <h1 className='text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight'>
                {slide.title}
              </h1>

              <p className='mt-5 text-base sm:text-lg text-gray-200'>
                {slide.subtitle}
              </p>

              <Link
                to="/collection"
                className='inline-block mt-10 bg-amber-600 px-10 py-3 rounded-full font-semibold tracking-wide hover:bg-amber-700 hover:scale-105 transition duration-300 shadow-xl'
              >
                Explore Now
              </Link>
            </div>

          </div>
        ))}
      </div>

      {/* Bottom White Fade (Blend into page) */}
      <div className='absolute bottom-0 left-0 w-full h-40 bg-gradient-to-t from-white to-transparent'></div>

      {/* Navigation Buttons */}
      <button
        onClick={prevSlide}
        className='absolute left-6 top-1/2 -translate-y-1/2 bg-white/20 text-white w-10 h-10 rounded-full flex items-center justify-center backdrop-blur hover:bg-white/40 transition'
      >
        ❮
      </button>

      <button
        onClick={nextSlide}
        className='absolute right-6 top-1/2 -translate-y-1/2 bg-white/20 text-white w-10 h-10 rounded-full flex items-center justify-center backdrop-blur hover:bg-white/40 transition'
      >
        ❯
      </button>

      {/* Modern Dots */}
      <div className='absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3'>
        {slides.map((_, index) => (
          <div
            key={index}
            onClick={() => setCurrent(index)}
            className={`h-2 rounded-full cursor-pointer transition-all duration-300 ${
              current === index
                ? 'w-8 bg-amber-500'
                : 'w-3 bg-white/60'
            }`}
          ></div>
        ))}
      </div>

    </section>
  )
}

export default Hero