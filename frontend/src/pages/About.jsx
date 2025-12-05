import React from "react";
import Title from "../components/Title";
import about from "../assets/about_img.png";
import NewsletterBox from "../components/NewsletterBox";

const About = () => {
  return (
    <div className="pt-4 pb-12"> {/* Changed from pt-8 to pt-4 to reduce the top gap */}
      {/* Title outside content */}
      <div className="text-center mb-12">
        <h2 className="text-5xl md:text-3xl tracking-wide text-gray-800">
          <Title text1="ABOUT" text2="US" />
        </h2>
        <p className="mt-4 text-gray-500 max-w-2xl mx-auto text-sm md:text-base">
          Discover who we are, what we stand for, and how we bring authentic
          cottage industry products closer to you.
        </p>
      </div>

      {/* Content Section */}
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-12 px-6">
        {/* Image */}
        <div className="md:w-1/2">
          <img
            src={about}
            alt="About Craft Nest"
            className="rounded-2xl shadow-xl hover:scale-105 transition-transform duration-500"
          />
        </div>

        {/* Text */}
        <div className="md:w-1/2 flex flex-col gap-6 text-gray-700">
          <p className="text-base md:text-lg leading-relaxed">
            Welcome to{" "}
            <span className="font-semibold text-gray-700">Craft Nest</span>, a
            platform dedicated to celebrating the artistry and craftsmanship of
            cottage industries. Each product is carefully made, carrying with it
            the essence of tradition and authenticity.
          </p>

          <p className="text-base md:text-lg leading-relaxed">
            We believe in the power of handmade creations that tell a story—of
            skilled artisans, timeless techniques, and sustainable living. Every
            item we showcase is more than just a product; it’s a reflection of
            culture, creativity, and community.
          </p>

          <p className="text-base md:text-lg leading-relaxed">
            Our mission is simple: to empower artisans, preserve traditions, and
            promote sustainability. When you shop at{" "}
            <span className="font-semibold text-gray-700">Craft Nest</span>,
            you’re not just buying—you’re supporting communities and keeping
            heritage alive.
          </p>

          {/* Black Button */}
          <button className="mt-4 w-fit px-6 py-3 bg-black text-white font-medium rounded-xl shadow-md hover:bg-gray-800 transition duration-300">
            Learn More
          </button>
        </div>
      </div>

      {/* Why Choose Us Section */}
      <div className="max-w-6xl mx-auto mt-20 px-6 text-center">
        <h3 className="text-2xl font-semibold text-gray-800 mb-6">
          Why Choose Us?
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 bg-white rounded-xl shadow-md hover:shadow-lg transition duration-300">
            <h4 className="text-lg font-semibold text-gray-700 mb-2">
              Authentic Products
            </h4>
            <p className="text-gray-600 text-sm md:text-base">
              Every product is handmade by skilled artisans, carrying
              authenticity and cultural heritage.
            </p>
          </div>

          <div className="p-6 bg-white rounded-xl shadow-md hover:shadow-lg transition duration-300">
            <h4 className="text-lg font-semibold text-gray-700 mb-2">
              Sustainable Living
            </h4>
            <p className="text-gray-600 text-sm md:text-base">
              We focus on eco-friendly, sustainable practices that help protect
              the environment for future generations.
            </p>
          </div>

          <div className="p-6 bg-white rounded-xl shadow-md hover:shadow-lg transition duration-300">
            <h4 className="text-lg font-semibold text-gray-700 mb-2">
              Community Support
            </h4>
            <p className="text-gray-600 text-sm md:text-base">
              Your purchase directly supports artisans and their families,
              empowering rural communities.
            </p>
          </div>
        </div>
      </div>

      {/* Newsletter Section */}
      <div className="mt-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <NewsletterBox />
        </div>
      </div>
    </div>
  );
};

export default About;