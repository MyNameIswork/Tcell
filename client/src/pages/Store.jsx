import Banner from "../components/Banner";
import CardProduct from "../components/CardProduct";
import FilterProduct from "../components/FilterProduct";
import Loading from "../components/Loading";

import BannerOne from "../assets/img/Banner-servicos.jpg";
import BannerTwo from "../assets/img/Point-Mini-Cupom.jpg";
import BannerThree from "../assets/img/Banner-servicos-1.jpg";
import { useEffect, useState } from "react";
import axios from "axios";
import api from "../api/api";

const bannerOne = [
  {
    photo: BannerOne,
    link: "https://images.pexels.com/photos/19165530/pexels-photo-19165530/free-photo-of-panorama-vista-paisagem-verao.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
  },
  {
    photo: BannerTwo,
    link: "https://images.pexels.com/photos/29078770/pexels-photo-29078770/free-photo-of-caminhante-na-dramatica-paisagem-de-trentino-alto-adige.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
  },
  {
    photo: BannerThree,
    link: "https://wa.me/5521964424229?text=A%20tela%20do%20meu%20celular%20quebrou.%20Preciso%20trocar!",
  },
];

export default function Store() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    handleDataProduct();
  }, []);

  const handleDataProduct = async () => {
    try {
      const response = await api.get("/api/v1/product/store/1");

      if (!response.data.list || response.data.list.length === 0) {
        console.warn("Nenhum produto encontrado.");
        setProducts([]); // Garante que não haverá erro ao mapear os produtos
        return;
      }

      setProducts(response.data.list);
    } catch (error) {
      console.error("Erro ao carregar produtos:", error.message);
      setProducts([]); // Evita um crash no frontend
    }
  };

  return (
    <Loading>
      <section>
        <div className="p-2">
          <Banner images={bannerOne} />
        </div>
      </section>
      <section>
        <div className="flex flex-1 md:flex-row flex-col p-2 gap-2">
          {/*<FilterProduct />*/}
          <div className="grid lg:grid-cols-5 md:grid-cols-4 grid-cols-1 flex-wrap gap-2 w-full">
            {products &&
              products.length > 0 &&
              products.map((item) => <CardProduct product={item} />)}
          </div>
        </div>
      </section>
    </Loading>
  );
}
