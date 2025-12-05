import React, { useContext } from "react";
import { ShopContext } from "../context/ShopContext";
import { Link } from "react-router-dom";

const ProductItem = ({ id, image, name, price }) => {
  const { currency } = useContext(ShopContext);

  return (
    <Link
      to={`/product/${id}`}
      className="block group cursor-pointer rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition duration-300 bg-white"
    >
      {/* Product Image */}
      <div className="relative overflow-hidden">
        <img
          className="w-full h-56 object-cover group-hover:scale-110 transition-transform duration-500"
          src={image[0]}
          alt={name}
        />
        {/* Overlay on Hover */}
        <div className="absolute inset-0 bg-black bg-opacity-20 opacity-0 group-hover:opacity-100 transition duration-300"></div>
      </div>

      {/* Product Info */}
      <div className="p-3">
        <p className="text-gray-800 font-medium text-base group-hover:text-blue-600 transition">
          {name}
        </p>
        <p className="text-gray-900 font-semibold mt-1 text-sm">
          {currency}{price}
        </p>
      </div>
    </Link>
  );
};

export default ProductItem;
