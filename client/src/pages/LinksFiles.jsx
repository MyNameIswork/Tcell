import axios from "axios";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { IoMdDownload } from "react-icons/io";
import api from "../api/api";

const listDevices = ["Pc", "Impressora", "Celular"];

export default function LinksFiles() {
  const [selectedOption, setSelectedOption] = useState("Files");
  const [device, setDevice] = useState("");
  const [links, setLinks] = useState([]);
  const [files, setFiles] = useState([]);

  useEffect(() => {
    fetchLinks();
  }, [selectedOption]);

  useEffect(() => {
    if (device) {
      // Only fetch when device is selected
      fetchFiles();
    }
  }, [selectedOption, device]);

  const fetchLinks = async () => {
    // Removed unused event parameter
    try {
      const response = await api.get("/api/v1/link/list");
      setLinks(response.data.list);
      console.log(links);
    } catch (error) {
      console.error("Não foi possível mostrar os links", error.message);
    }
  };
  //https://tcellecommerce.onrender.com
  const fetchFiles = async () => {
    // Removed unused event parameter
    try {
      const response = await api.get(`/api/v1/file/list?device=${device}`);
      setFiles(response.data.list);
    } catch (error) {
      console.error("Não foi possível mostrar os arquivos", error.message);
    }
  };

  return (
    <div className="flex flex-1 justify-center items-center flex-col md:gap-5 gap-2 md:p-5 p-3">
      <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-full">
        <span
          className={`px-3 py-1 rounded-full font-semibold text-xl hover:cursor-pointer transition-colors ease-linear duration-150
            ${
              selectedOption === "Files"
                ? "bg-zinc-200"
                : "bg-zinc-50 hover:bg-zinc-200"
            }`}
          onClick={() => setSelectedOption("Files")}
        >
          Programas
        </span>
        <span
          className={`px-3 py-1 rounded-full font-semibold text-xl hover:cursor-pointer transition-colors ease-linear duration-150
            ${
              selectedOption === "Links"
                ? "bg-zinc-200"
                : "bg-zinc-50 hover:bg-zinc-200"
            }`}
          onClick={() => setSelectedOption("Links")}
        >
          Links
        </span>
      </div>
      <div className="flex justify-center items-center w-full">
        <div className="p-3 h-auto md:w-3/4 w-full flex justify-center items-center flex-wrap gap-2">
          {selectedOption === "Links" ? (
            links.length > 0 ? (
              <div className="flex justify-center items-center flex-wrap gap-2">
                {links.map((item) => (
                  <div
                    key={item._id}
                    className="text-center p-3 rounded-md border border-zinc-200"
                  >
                    <h3 className="font-medium text-lg">{item.name}</h3>
                    <span className="text-sm font-light">{item.link}</span>
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-lg text-blue-500 hover:underline"
                    >
                      Acessar Link
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center">
                <span className="font-medium text-xl">
                  Sem links disponíveis
                </span>
              </div>
            )
          ) : (
            <div className="flex flex-col gap-4 justify-center items-center h-full">
              <select
                className="px-3 py-1 rounded-md bg-white border border-zinc-200 outline-none hover:cursor-pointer font-medium"
                value={device}
                onChange={(e) => setDevice(e.target.value)}
              >
                <option value="" disabled>
                  Selecione um dispositivo
                </option>
                {listDevices.map((deviceItem, index) => (
                  <option key={index} value={deviceItem}>
                    {deviceItem}
                  </option>
                ))}
              </select>
              {device && files.length > 0 ? (
                <div className="flex flex-col gap-2 w-full">
                  {files.map((item, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center gap-2"
                    >
                      <h3 className="font-medium text-lg">{item.name}</h3>
                      <a
                        className="px-2 py-1 rounded-md bg-black text-white font-bold flex items-center gap-1 whitespace-nowrap"
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <IoMdDownload />
                        Baixar
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                device && (
                  <span className="font-medium text-xl text-center leading-6">
                    Sem arquivos disponíveis
                  </span>
                )
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
