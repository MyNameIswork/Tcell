import axios from "axios";
import React, { useEffect, useState } from "react";

const listBrand = [
  "Nokia",
  "OnePlus",
  "Honor",
  "Realme",
  "Infinix",
  "Xiaomi",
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
  const [manutence, setManutence] = useState(""); // Garante que seja string
  const [manutenceOptions, setManutenceOptions] = useState([]); // Lista de opções de manutenção
  const [models, setModels] = useState([]); // Lista de modelos
  const [selectedManutence, setSelectedManutence] = useState("");
  const [details, setDetails] = useState({
    brand: "",
    manutence: "",
    models: "",
  });

  console.log("Details: ", details);

  // Atualiza o estado details
  useEffect(() => {
    setDetails({
      brand: brand,
      manutence: manutence,
      models: selectedManutence,
    });
  }, [brand, manutence, selectedManutence]);

  // Fetch quando brand muda
  useEffect(() => {
    if (brand) {
      fetchManutence();
    }
  }, [brand]);

  // Fetch quando manutence muda
  useEffect(() => {
    if (manutence) {
      fetchModels();
    }
  }, [manutence]);

  const fetchManutence = async () => {
    try {
      const response = await axios.get(
        `https://tcellecommerce.onrender.com/api/v1/manutence/list/manutence?brand=${brand}`
      );
      const list = response.data.list || [];
      setManutenceOptions(list); // Armazena todas as opções de manutenção
      setManutence(list.length > 0 ? list[0].manutence : ""); // Define o primeiro valor como string
    } catch (error) {
      console.error("Erro ao buscar manutence:", error.message);
    }
  };

  const fetchModels = async () => {
    try {
      const response = await axios.get(
        `https://tcellecommerce.onrender.com/api/v1/manutence/list/models?brand=${brand}&manutence=${manutence}`
      );
      setModels(response.data.list || []);
    } catch (error) {
      console.error("Erro ao buscar modelos:", error.message);
    }
  };

  return (
    <div className="flex flex-1 justify-center items-center">
      <div className="w-[300px] p-3 rounded-2xl border border-zinc-200 flex flex-col gap-2 justify-center items-center">
        <select
          value={brand}
          className="px-3 py-1 border border-zinc-200 rounded-sm bg-white font-medium hover:cursor-pointer"
          onChange={(e) => setBrand(e.target.value)}
        >
          <option value="">Selecione uma marca</option>
          {listBrand.map((item, index) => (
            <option key={index} value={item}>
              {item}
            </option>
          ))}
        </select>

        {manutenceOptions.length > 0 && (
          <select
            value={manutence}
            className="px-3 py-1 border border-zinc-200 rounded-sm bg-white font-medium hover:cursor-pointer"
            onChange={(e) => setManutence(e.target.value)}
          >
            <option value="">Selecione um tipo de manutenção</option>
            {manutenceOptions.map((item, index) => (
              <option key={index} value={item.manutence}>
                {item.manutence}
              </option>
            ))}
          </select>
        )}

        {models.length > 0 && (
          <select
            value={selectedManutence}
            className="px-3 py-1 border border-zinc-200 rounded-sm bg-white font-medium hover:cursor-pointer"
            onChange={(e) => setSelectedManutence(e.target.value)}
          >
            <option value="">Selecione um modelo</option>
            {models.map((item, index) => (
              <option key={index} value={item.model || item}>
                {item.model || item}
              </option>
            ))}
          </select>
        )}

        <div>
          <button className="px-3 py-1 rounded-md bg-black text-white font-bold">
            Consertar
          </button>
        </div>

        {/* Para depuração */}
        <pre>{JSON.stringify(details, null, 2)}</pre>
      </div>
    </div>
  );
}
