import Banner from "../components/Banner";
import CardProduct from "../components/CardProduct";
import FilterProduct from "../components/FilterProduct";
import Loading from "../components/Loading";

import BannerOne from "../assets/img/Banner-servicos.jpg";
import BannerTwo from "../assets/img/Point-Mini-Cupom.jpg";
import BannerThree from "../assets/img/Banner-servicos-1.jpg";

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
    link: "https://swiperjs.com/get-started",
  },
];

export default function Store() {
  return (
    <Loading>
      <section>
        <div className="p-2">
          <Banner images={bannerOne} />
        </div>
      </section>
      <section>
        <div className="flex flex-1 p-2 gap-2">
          <FilterProduct />
          <div className="grid grid-cols-5 flex-wrap gap-2 w-full">
            {Array.from({ length: 15 }).map((_, index) => (
              <CardProduct key={index} />
            ))}
          </div>
        </div>
      </section>
    </Loading>
  );
}
