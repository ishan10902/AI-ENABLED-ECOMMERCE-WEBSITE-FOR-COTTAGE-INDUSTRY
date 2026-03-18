import React from 'react'

const NewsletterBox = () => {

    const onSubmitHandler = (event) => {
        event.preventDefault()
    }

    return (
        <section className="relative py-16 bg-[#faf6f0]">

            {/* Subtle Glow */}
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-[350px] h-[200px] bg-amber-200 rounded-full blur-3xl opacity-20"></div>

            <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">

                <h2 className="text-2xl sm:text-3xl font-semibold text-gray-800">
                    Subscribe & Get 20% Off
                </h2>

                <div className="w-12 h-[2px] bg-amber-600 mx-auto mt-3 mb-4"></div>

                <p className="max-w-xl mx-auto text-sm text-gray-600 leading-relaxed">
                    Join our community and enjoy exclusive handcrafted collections
                    with a special welcome discount.
                </p>

                {/* Form */}
                <form
                    onSubmit={onSubmitHandler}
                    className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 max-w-xl mx-auto"
                >
                    <input
                        type="email"
                        placeholder="Enter your email"
                        required
                        className="w-full px-5 py-3 rounded-full border border-gray-300 focus:ring-2 focus:ring-amber-500 focus:outline-none transition text-sm"
                    />

                    <button
                        type="submit"
                        className="bg-amber-600 text-white px-8 py-3 rounded-full text-sm font-medium hover:bg-amber-700 transition duration-300"
                    >
                        Subscribe
                    </button>
                </form>

                <p className="text-xs text-gray-400 mt-4">
                    No spam. Only handcrafted goodness.
                </p>

            </div>

        </section>
    )
}

export default NewsletterBox