import React from "react";
import { FaFacebookF, FaInstagram, FaTwitter, FaLinkedinIn } from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="relative bg-[#faf6f0] text-gray-700 pt-12 pb-4 px-6 sm:px-16 mt-20">

      {/* Decorative Glow (slightly smaller) */}
      <div className="absolute -top-16 -left-16 w-60 h-60 bg-amber-200 rounded-full blur-3xl opacity-20"></div>
      <div className="absolute -bottom-16 -right-16 w-60 h-60 bg-orange-200 rounded-full blur-3xl opacity-20"></div>

      <div className="relative z-10 max-w-6xl mx-auto">

        {/* Main Grid */}
        <div className="grid sm:grid-cols-3 gap-8 mb-8">

          {/* Brand + About */}
          <div>
            <h1 className="mb-4 text-2xl font-bold text-gray-800 tracking-wide font-serif">
              Craft<span className="text-amber-600">Nest</span>
            </h1>

            <p className="text-gray-600 leading-relaxed text-xs max-w-sm">
              CraftNest brings you closer to traditional craftsmanship.
              Every product is handmade with love by local artisans.
            </p>

            {/* Social Icons (smaller) */}
            <div className="flex gap-3 mt-5">
              {[FaFacebookF, FaInstagram, FaTwitter, FaLinkedinIn].map(
                (Icon, index) => (
                  <a
                    key={index}
                    href="#"
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-white shadow-sm hover:bg-amber-600 hover:text-white transition duration-300"
                  >
                    <Icon size={12} />
                  </a>
                )
              )}
            </div>
          </div>

          {/* Company */}
          <div>
            <p className="text-sm font-semibold mb-4 text-gray-800 tracking-wide">
              COMPANY
            </p>

            <ul className="flex flex-col gap-2 text-gray-600 text-xs">
              {["Home", "About Us", "Delivery", "Privacy Policy"].map(
                (item, i) => (
                  <li
                    key={i}
                    className="hover:text-amber-600 cursor-pointer transition duration-300"
                  >
                    {item}
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <p className="text-sm font-semibold mb-4 text-gray-800 tracking-wide">
              GET IN TOUCH
            </p>

            <ul className="flex flex-col gap-2 text-gray-600 text-xs leading-relaxed">
              <li>📍 123 Craft Street, Kochi, Kerala, India</li>
              <li>📞 +91 98765 43210</li>
              <li>📧 support@craftnest.com</li>
            </ul>
          </div>

        </div>

        {/* Bottom Section */}
        <div className="border-t border-gray-300 pt-4 text-center text-gray-500 text-[11px]">
          © {new Date().getFullYear()} CraftNest. All rights reserved.
        </div>

      </div>
    </footer>
  );
};

export default Footer;