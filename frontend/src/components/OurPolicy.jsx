import React from 'react'
import exchangeicon from '../assets/exchange_icon.png'
import qualityicon from '../assets/quality_icon.png'
import supporticon from '../assets/support_img.png'

const OurPolicy = () => {
  return (
    <section className='relative py-24 bg-white'>

      {/* Soft Decorative Glow */}
      <div className='absolute -top-16 -left-16 w-72 h-72 bg-amber-200 rounded-full blur-3xl opacity-20'></div>
      <div className='absolute -bottom-16 -right-16 w-72 h-72 bg-orange-200 rounded-full blur-3xl opacity-20'></div>

      <div className='relative z-10 max-w-6xl mx-auto px-6'>

        {/* Section Heading */}
        <div className='text-center mb-16'>
          <h2 className='text-3xl font-bold text-gray-800'>
            Our Promise To You
          </h2>
          <div className='w-16 h-[2px] bg-amber-600 mx-auto mt-4'></div>
        </div>

        {/* Policy Cards */}
        <div className='grid grid-cols-1 sm:grid-cols-3 gap-10'>

          {/* Card 1 */}
          <div className='bg-[#faf6f0] rounded-2xl p-8 shadow-md hover:shadow-2xl hover:-translate-y-2 transition duration-300'>
            <img src={exchangeicon} className='w-14 m-auto mb-6 transition-transform duration-300 hover:scale-110' alt="" />
            <p className='font-semibold text-lg text-gray-800'>
              Easy Exchange Policy
            </p>
            <p className='text-gray-500 mt-3 text-sm'>
              We offer hassle free exchange policy to ensure your complete satisfaction.
            </p>
          </div>

          {/* Card 2 */}
          <div className='bg-[#faf6f0] rounded-2xl p-8 shadow-md hover:shadow-2xl hover:-translate-y-2 transition duration-300'>
            <img src={qualityicon} className='w-14 m-auto mb-6 transition-transform duration-300 hover:scale-110' alt="" />
            <p className='font-semibold text-lg text-gray-800'>
              7 Days Return Policy
            </p>
            <p className='text-gray-500 mt-3 text-sm'>
              We provide 7 days free return policy for a worry-free shopping experience.
            </p>
          </div>

          {/* Card 3 */}
          <div className='bg-[#faf6f0] rounded-2xl p-8 shadow-md hover:shadow-2xl hover:-translate-y-2 transition duration-300'>
            <img src={supporticon} className='w-14 m-auto mb-6 transition-transform duration-300 hover:scale-110' alt="" />
            <p className='font-semibold text-lg text-gray-800'>
              Best Customer Support
            </p>
            <p className='text-gray-500 mt-3 text-sm'>
              Our dedicated team provides 24/7 customer support to assist you anytime.
            </p>
          </div>

        </div>

      </div>

    </section>
  )
}

export default OurPolicy