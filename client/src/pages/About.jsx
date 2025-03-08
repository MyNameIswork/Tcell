import videoFile from "../assets/videos/Tcell.mp4";
import { FaFileVideo } from "react-icons/fa";
import Loading from "../components/Loading";
export default function About() {
  return (
    <Loading>
      <section>
        <div className="flex flex-1 justify-center items-center md:gap-3 gap-2 md:p-5 p-3 flex-wrap">
          <div className="md:w-[500px] w-full md:min-h-min h-auto flex justify-center md:items-start items-center flex-col gap-1 md:order-1 order-2">
            <h2 className="font-bold text-2xl animate-zoomInLeft">
              Quem Somos
            </h2>
            <p className="font-light text-pretty leading-5 text-zinc-700 md:text-left text-center animate-zoomInLeft">
              A Tcell Celulares e Informática foi fundada no Ceará, mais
              precisamente na cidade de Ipu, que possui menos de 45 mil
              habitantes. Desde o início, nosso objetivo sempre foi oferecer o
              melhor atendimento e os produtos de maior qualidade aos nossos
              clientes. Após alguns anos, com o propósito de expandir nosso
              alcance e levar esse padrão de excelência a mais pessoas,
              decidimos transferir a empresa para o Rio de Janeiro. Há mais de
              20 anos, estamos proporcionando qualidade e um atendimento
              excepcional na cidade. Agora, com o lançamento do nosso site,
              nosso objetivo é atender todo o Brasil.
            </p>
          </div>
          <div className="md:min-h-min h-auto flex justify-center items-center flex-col gap-2 md:order-2 order-1">
            <div className="flex flex-col gap-1 justify-center items-center">
              <h1 className="font-bold text-4xl animate-zoomInRight">
                Sobre Nós
              </h1>
              <p className="font-light text-pretty leading-5 text-zinc-700 w-3/4 text-center animate-zoomInRight">
                Tenha a garantia de um excelente serviço que concilia preço e
                qualidade.
              </p>
            </div>
            <video
              className="rounded-2xl flex-grow aspect-video animate-zoomIn"
              src={videoFile}
              autoPlay // Reproduz automaticamente
              loop // Repete indefinidamente
              muted // Sem som (necessário para autoPlay em alguns navegadores)
              controls={true} // Remove os controles
            />
          </div>
          <hr className="md:hidden block order-3 w-full" />
          <div className="md:w-[500px] w-full md:min-h-min h-auto flex justify-center md:items-end items-center flex-col gap-1 order-4">
            <h2 className="font-bold text-2xl animate-fadeInRight">
              Nossos Serviços
            </h2>
            <p className="font-light text-pretty leading-5 text-zinc-700 md:text-right text-center animate-zoomInRight">
              Na Tcell Celulares e Informática, somos especialistas em troca de
              tela e bateria, oferecendo soluções rápidas e confiáveis para que
              seu dispositivo volte a funcionar como novo. Utilizamos apenas
              peças originais ou de alta compatibilidade, garantindo a melhor
              performance e durabilidade. Nossa equipe técnica, com mais de 20
              anos de experiência, realiza cada reparo com precisão, seguindo
              padrões rigorosos de qualidade. Além disso, priorizamos um
              atendimento ágil e transparente: desde o diagnóstico inicial até a
              entrega do aparelho, você é informado sobre cada etapa do
              processo. Seja para uma tela quebrada ou uma bateria que não
              segura carga, estamos preparados para resolver o problema com
              eficiência, seja no Rio de Janeiro ou em qualquer canto do Brasil,
              graças ao nosso novo site que facilita o acesso aos nossos
              serviços.
            </p>
          </div>
        </div>
      </section>
    </Loading>
  );
}
