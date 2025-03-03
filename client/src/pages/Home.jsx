import { HelmetProvider, Helmet } from "react-helmet-async";
export default function Home() {
  return (
    <HelmetProvider>
      <Helmet>
        <title>Tcell - Início</title>
        <meta
          name="description"
          content="Veja todos os nossos produtos e serviços."
        />
      </Helmet>
      <main>
        <section>
          <div className="">
            <h1>Home</h1>
          </div>
        </section>
      </main>
    </HelmetProvider>
  );
}
