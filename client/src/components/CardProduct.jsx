import { IoCart } from "react-icons/io5";
import PropTypes from "prop-types";

export default function CardProduct({ product }) {
  return (
    <div className="border border-zinc-200 rounded-t-2xl flex flex-col bg-white w-[300px]">
      <div className="relative flex justify-center items-center">
        <div className="absolute top-0 right-0 m-3 rounded-md text-white bg-red-500 px-3 max-w-full p-0.5 shadow-sm">
          <h3 className="font-medium text-sm truncate uppercase">
            R$ {product.price}
          </h3>
        </div>
        <img
          className="border-b border-zinc-200 md:h-[300px] md:w-[300px] h-auto w-full aspect-square object-cover rounded-2xl"
          src={product.photos}
          alt={product.product}
        />
      </div>
      <div className="flex justify-between items-center gap-1 px-2 py-1">
        <h2
          className="font-medium text-lg truncate uppercase w-4/5"
          title={product.product}
        >
          {product.product}
        </h2>
        <IoCart className="text-xl hover:cursor-pointer" />
      </div>
    </div>
  );
}

CardProduct.propTypes = {
  product: PropTypes.shape({
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    price: PropTypes.string.isRequired,
    image: PropTypes.string.isRequired,
  }).isRequired,
};
