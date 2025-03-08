import React from "react";
import { IoCart } from "react-icons/io5";

export default function CardProduct({ index }) {
  return (
    <div
      key={index}
      className="h-auto md:w-auto w-full rounded-2xl flex flex-col justify-between items-center hover:cursor-pointer hover:shadow-sm transition-all ease-in duration-150 bg-white"
    >
      <div className="flex-grow w-full relative flex justify-center items-center">
        <span className="absolute top-0 right-0 m-3 font-semibold text-zinc-100 bg-black px-3 py-0.5 rounded-full">
          R$ 300
        </span>
        <img
          className="object-cover w-full rounded-t-2xl aspect-video"
          src="https://images.pexels.com/photos/30135207/pexels-photo-30135207/free-photo-of-vista-urbana-da-arquitetura-classica-de-nova-york.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
          alt="foto"
        />
      </div>
      <div className="w-full p-3 flex flex-col gap-2 rounded-b-2xl border border-zinc-200">
        <h2 className="font-bold text-zinc-800 line-clamp-2 leading-5 text-center">
          Comedouro Bebedouro Gato e Cachorro Elevado Pet Mdf
        </h2>
        <button className="bg-black flex items-center justify-center gap-1 text-zinc-100 font-bold px-3 py-1 w-full rounded-full">
          <IoCart />
          Comprar
        </button>
      </div>
    </div>
  );
}
