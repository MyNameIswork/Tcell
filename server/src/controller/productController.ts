import { Types } from "mongoose";
import { z } from "zod";
import type { Request, Response } from "express";
import userModel from "../models/userModel.ts";
import productModel from "../models/productModel.ts";
import cloudinary from "../config/cloudinary.ts";

// Função para upload de imagens usando stream
const streamUpload = (buffer: Buffer, folder: string) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, result) => {
        if (result) resolve(result.secure_url);
        else reject(error);
      }
    );
    uploadStream.end(buffer);
  });
};

export const createProduct = async (
  req: Request,
  res: Response
): Promise<any> => {
  // Validação do query (adminId)
  const querySchema = z.object({
    adminId: z.coerce.string().refine((val) => Types.ObjectId.isValid(val), {
      message: "Id inválido",
    }),
  });
  const queryValidation = querySchema.safeParse(req.query);
  if (!queryValidation.success) {
    return res.status(400).json({
      error: "Dados inválidos",
      details: queryValidation.error.errors,
    });
  }

  // Validação do body (dados do produto)
  const bodySchema = z.object({
    product: z.coerce.string(),
    description: z.coerce
      .string()
      .max(350, { message: "A descrição está grande demais" })
      .optional(),
    mode: z.coerce.string(),
    categorie: z.coerce.string(),
    price: z.coerce.number(),
    stock: z.coerce.number().optional(),
  });

  const bodyValidation = bodySchema.safeParse(req.body);
  if (!bodyValidation.success) {
    return res
      .status(400)
      .json({ error: "Dados inválidos", details: bodyValidation.error.errors });
  }

  // Verificação de arquivos de imagem
  if (!req.files || !(req.files as Express.Multer.File[]).length) {
    return res
      .status(400)
      .json({ error: "É necessário enviar pelo menos uma imagem" });
  }

  const { adminId } = queryValidation.data;
  const { ...data } = bodyValidation.data;

  try {
    // Verificação do admin
    const isAdmin = await userModel.findById(adminId);
    if (!isAdmin || isAdmin.role !== "admin") {
      return res.status(400).json({ error: "Não foi possível prosseguir" });
    }

    // Verificação de duplicação do nome do produto
    const nameDuplicate = await productModel.findOne({ product: data.product });
    if (nameDuplicate) {
      return res.status(403).json({ error: "Esse produto já foi cadastrado" });
    }

    // Upload das imagens para o Cloudinary usando upload_stream
    const imageFiles = req.files as Express.Multer.File[];
    const uploadedImages = await Promise.all(
      imageFiles.map(async (file) => {
        try {
          const url = await streamUpload(file.buffer, "products");
          return url;
        } catch (error) {
          console.error("Erro ao fazer upload da imagem:", error);
          throw new Error("Falha ao fazer upload da imagem");
        }
      })
    );

    // Criação do produto no banco de dados
    const newProduct = await productModel.create({
      ...data,
      photos: uploadedImages,
    });

    return res
      .status(201)
      .json({ msg: "Produto criado com sucesso!", product: newProduct });
  } catch (error: any) {
    console.error("Erro ao criar o produto:", error);
    return res.status(500).json({
      error: "Não foi possível criar o produto",
      details: error.message,
    });
  }
};

export const deleteProduct = async (
  req: Request,
  res: Response
): Promise<any> => {
  const bodySchema = z.object({
    adminId: z.coerce.string().refine((val) => Types.ObjectId.isValid(val), {
      message: "Id inválido",
    }),
    productId: z.coerce.string().refine((val) => Types.ObjectId.isValid(val), {
      message: "Id inválido",
    }),
  });
  const bodyValidation = bodySchema.safeParse(req.body);
  if (!bodyValidation.success) {
    return res
      .status(400)
      .json({ error: "Dados inválidos", details: bodyValidation.error.errors });
  }
  const { ...data } = bodyValidation.data;

  try {
    // Verificação do admin
    const isAdmin = await userModel.findById(data.adminId);
    if (!isAdmin || isAdmin.role !== "admin") {
      return res.status(403).json({ error: "Você não pode prosseguir" });
    }

    // Busca o produto no banco de dados
    const searchProduct = await productModel.findById(data.productId);
    if (!searchProduct) {
      return res
        .status(400)
        .json({ error: "Não foi possível localizar o produto" });
    }

    // Extrai os links das imagens do produto
    const imageUrls = searchProduct.photos;

    // Deleta as imagens do Cloudinary
    if (imageUrls && imageUrls.length > 0) {
      await Promise.all(
        imageUrls.map(async (imageUrl) => {
          try {
            // Extrai o public_id completo da URL da imagem
            const urlParts = imageUrl.split("/upload/");
            if (urlParts.length > 1) {
              const publicIdWithVersion = urlParts[1]
                .split("/")
                .slice(1)
                .join("/"); // Remove a versão (v1740800489)
              const publicId = publicIdWithVersion.split(".")[0]; // Remove a extensão do arquivo
              if (publicId) {
                await cloudinary.uploader.destroy(publicId);
                console.log(`Imagem ${publicId} deletada do Cloudinary.`);
              }
            }
          } catch (error) {
            console.error("Erro ao deletar imagem do Cloudinary:", error);
          }
        })
      );
    }

    // Deleta o produto do banco de dados
    await productModel.findByIdAndDelete(data.productId);

    return res.status(200).json({ msg: "Produto excluído com sucesso!" });
  } catch (error: any) {
    return res.status(500).json({
      error: "Não foi possível deletar esse produto",
      details: error.message,
    });
  }
};
