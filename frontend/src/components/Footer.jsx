import React from "react";
import { FaFacebookF, FaInstagram, FaTwitter, FaLinkedinIn } from "react-icons/fa";

const Footer = () => {
  return (
    <div className="bg-white text-gray-700 pt-10 pb-4 px-6 sm:px-16 shadow-inner mt-16">
      <div className="flex flex-col sm:grid grid-cols-[2fr_1fr_1fr] gap-10 mb-6 text-sm">
        
        {/* Brand Name + About */}
        <div>
          <h1 className="mb-4 text-3xl font-bold text-gray-800 tracking-wide font-serif">
            Craft<span className="text-gray-500">Nest</span>
          </h1>
          <p className="w-full md:w-3/4 text-gray-600 leading-relaxed text-sm">
            CraftNest brings you closer to the heart of traditional craftsmanship. 
            Every product is handmade with love by local artisans, supporting cottage 
            industries and preserving cultural heritage.
          </p>

          {/* Social Media Icons */}
          <div className="flex gap-3 mt-4">
            <a
              href="#"
              className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-200 text-gray-700 hover:bg-blue-600 hover:text-white transition"
            >
              <FaFacebookF size={14} />
            </a>
            <a
              href="#"
              className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-200 text-gray-700 hover:bg-pink-500 hover:text-white transition"
            >
              <FaInstagram size={14} />
            </a>
            <a
              href="#"
              className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-200 text-gray-700 hover:bg-sky-500 hover:text-white transition"
            >
              <FaTwitter size={14} />
            </a>
            <a
              href="#"
              className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-200 text-gray-700 hover:bg-blue-700 hover:text-white transition"
            >
              <FaLinkedinIn size={14} />
            </a>
          </div>
        </div>

        {/* Company Links */}
        <div>
          <p className="text-base font-semibold mb-3 text-gray-800">COMPANY</p>
          <ul className="flex flex-col gap-1 text-gray-600 text-sm">
            {["Home", "About Us", "Delivery", "Privacy Policy"].map((item, i) => (
              <li
                key={i}
                className="hover:text-gray-900 cursor-pointer transition"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Get in Touch */}
        <div>
          <p className="text-base font-semibold mb-3 text-gray-800">GET IN TOUCH</p>
          <ul className="flex flex-col gap-2 text-gray-600 text-sm">
            <li>📍 123 Craft Street, Kochi, Kerala, India</li>
            <li>📞 +91 98765 43210</li>
            <li>📧 support@craftnest.com</li>
          </ul>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="border-t border-gray-200 pt-4 text-center text-gray-500 text-xs">
        © {new Date().getFullYear()} CraftNest. All rights reserved.
      </div>
    </div>
  );
};

export default Footer;
