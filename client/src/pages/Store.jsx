import { useState } from "react";
import { MdOutlineChevronLeft, MdOutlineChevronRight } from "react-icons/md";
import CardProduct from "../components/CardProduct";
import BannerEcommerce from "../assets/img/ecommerce.jpg";
import StepBuy from "../assets/img/StepBuy.jpg";
import Banner from "../components/Banner";

const bannerOne = [
  {
    photo: "../src/assets/img/Banner-servicos.jpg",
    link: "https://images.pexels.com/photos/19165530/pexels-photo-19165530/free-photo-of-panorama-vista-paisagem-verao.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
  },
  {
    photo: "../src/assets/img/Point-Mini-Cupom.jpg",
    link: "https://images.pexels.com/photos/29078770/pexels-photo-29078770/free-photo-of-caminhante-na-dramatica-paisagem-de-trentino-alto-adige.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
  },
  {
    photo: "../src/assets/img/Banner-servicos-1.jpg",
    link: "https://swiperjs.com/get-started",
  },
];

const products = Array.from({ length: 50 }, (_, i) => ({
  id: i + 1,
  name: `Produto ${i + 1}`,
  price: (Math.random() * 500 + 50).toFixed(2),
  image: "https://via.placeholder.com/150",
}));

const ITEMS_PER_PAGE = 6;

export default function Store() {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.ceil(products.length / ITEMS_PER_PAGE);

  const paginatedProducts = products.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <div className="flex flex-1 justify-center items-center flex-col">
      <div className="p-2 w-full">
        <Banner images={bannerOne} />
      </div>
      <div className="md:w-3/4 w-full mx-auto flex md:flex-row flex-col gap-2 p-2">
        {/* Sidebar de Filtros */}
        <aside className="md:w-1/4 w-full border border-zinc-200 rounded-2xl p-3">
          <h2 className="text-xl font-bold mb-4">Filtrar</h2>
          <input
            type="text"
            placeholder="Buscar produtos..."
            className="w-full p-2 mb-4 bg-white border border-zinc-200 rounded-lg"
          />
          <button className="w-full p-2 bg-black rounded-lg text-white font-bold">
            Aplicar Filtros
          </button>
        </aside>

        {/* Grid de Produtos */}
        <main className="flex-1">
          <div className="flex flex-wrap gap-2">
            {paginatedProducts.map((product) => (
              <CardProduct key={product.id} product={product} />
            ))}
          </div>

          {/* Paginação */}
          <div className="flex justify-center md:mt-4 mt-2 md:gap-4 gap-2">
            <button
              className="p-2 bg-black text-white rounded-lg disabled:opacity-50"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            >
              <MdOutlineChevronLeft />
            </button>
            <span className="px-4 py-2 bg-zinc-800 text-zinc-100 rounded-lg">
              Página {currentPage} de {totalPages}
            </span>
            <button
              className="p-2 bg-black text-white rounded-lg disabled:opacity-50"
              disabled={currentPage === totalPages}
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
            >
              <MdOutlineChevronRight />
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
