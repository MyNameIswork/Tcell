import axios from "axios";
import React, { useEffect, useState } from "react";
import { GrConfigure } from "react-icons/gr";

const listBrand = [
  "Nokia",
  "OnePlus",
  "Honor",
  "Realme",
  "Infinix",
  //"Xiaomi",
  "Apple",
  "Samsung",
  "Motorola",
  "LG",
  "MI",
  "REDMI",
  "NOTE",
];

export default function Manutence() {
  const [brand, setBrand] = useState("");
  const [manutence, setManutence] = useState("");
  const [manutenceOptions, setManutenceOptions] = useState([]);
  const [models, setModels] = useState([]); // Array de { model, price }
  const [selectedModel, setSelectedModel] = useState("");
  const [selectedPrice, setSelectedPrice] = useState(null);

  useEffect(() => {
    if (brand) {
      setManutence(""); // Resetar manutenção
      setManutenceOptions([]);
      setModels([]); // Resetar modelos
      setSelectedModel("");
      setSelectedPrice(null);
      fetchManutence();
    }
  }, [brand]);

  useEffect(() => {
    if (manutence) {
      setModels([]); // Resetar modelos ao trocar manutenção
      setSelectedModel("");
      setSelectedPrice(null);
      fetchModels();
    }
  }, [manutence]);

  const fetchManutence = async () => {
    try {
      const response = await axios.get(
        `https://tcellecommerce.onrender.com/api/v1/manutence/list/manutence?brand=${brand}`
      );
      const list = response.data.list || [];
      setManutenceOptions(list);
      setManutence(list.length > 0 ? list[0].manutence : "");
    } catch (error) {
      console.error("Erro ao buscar manutenção:", error.message);
    }
  };

  const fetchModels = async () => {
    try {
      const response = await axios.get(
        `https://tcellecommerce.onrender.com/api/v1/manutence/list/models?brand=${brand}&manutence=${manutence}`
      );
      const list = response.data.list || [];
      const modelList =
        list.length > 0 && Array.isArray(list[0].models) ? list[0].models : [];
      setModels(modelList);
    } catch (error) {
      console.error("Erro ao buscar modelos:", error.message);
    }
  };

  // Atualiza o modelo e define o preço
  const handleModelChange = (e) => {
    const modelName = e.target.value;
    setSelectedModel(modelName);
    const modelData = models.find((item) => item.model === modelName);
    setSelectedPrice(modelData ? modelData.price : null);
  };

  // Função para enviar mensagem no WhatsApp
  const handleSendWhatsApp = () => {
    if (!brand || !manutence || !selectedModel) {
      alert("Por favor, selecione todas as opções antes de continuar.");
      return;
    }

    const message = `Olá! Gostaria de solicitar um conserto para:
*Marca:* ${brand}
*Serviço:* ${manutence}
*Modelo:* ${selectedModel}
*Preço:* R$ ${selectedPrice?.toFixed(2) || "N/A"}`;

    const whatsappNumber = "5521984940065"; // Substituir pelo número real
    const whatsappLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
      message
    )}`;

    window.open(whatsappLink, "_blank");
  };

  return (
    <div className="flex flex-1 justify-center items-center flex-col md:gap-5 gap-3 p-3">
      <div className="flex flex-col justify-center items-center">
        <h1 className="font-bold text-4xl text-center outline-none break-words">
          Conserte o seu aparelho
        </h1>
        <p className="text-pretty text-zinc-700 font-light text-center">
          Faça a troca da tela, bateria do seu celular, iPad ou tablet
        </p>
      </div>
      <div className="w-auto p-3 rounded-2xl flex flex-col gap-2 justify-center items-center">
        <select
          value={brand}
          className="px-3 py-1 border border-zinc-200 rounded-sm bg-white font-medium hover:cursor-pointer text-center outline-none"
          onChange={(e) => setBrand(e.target.value)}
        >
          <option value="" disabled>
            Selecione uma marca
          </option>
          {listBrand.map((item, index) => (
            <option key={index} value={item}>
              {item}
            </option>
          ))}
        </select>

        {manutenceOptions.length > 0 && (
          <select
            value={manutence}
            className="px-3 py-1 border border-zinc-200 rounded-sm bg-white font-medium hover:cursor-pointer text-center outline-none"
            onChange={(e) => setManutence(e.target.value)}
          >
            <option value="" disabled>
              Selecione um tipo de manutenção
            </option>
            {manutenceOptions.map((item, index) => (
              <option key={index} value={item.manutence}>
                {item.manutence}
              </option>
            ))}
          </select>
        )}

        {models.length > 0 && (
          <select
            value={selectedModel}
            className="px-3 py-1 border border-zinc-200 rounded-sm bg-white font-medium hover:cursor-pointer text-center outline-none"
            onChange={handleModelChange}
          >
            <option value="" disabled>
              Selecione um modelo
            </option>
            {models.map((item, index) => (
              <option key={index} value={item.model}>
                {item.model}
              </option>
            ))}
          </select>
        )}

        {selectedPrice !== null && (
          <span className="text-lg font-bold">
            Preço: R$ {selectedPrice.toFixed(2)}
          </span>
        )}

        <div>
          <button
            onClick={handleSendWhatsApp}
            className="px-3 py-1 rounded-md bg-black text-white font-bold flex justify-center items-center gap-1"
          >
            <GrConfigure />
            Consertar
          </button>
        </div>
      </div>
    </div>
  );
}
