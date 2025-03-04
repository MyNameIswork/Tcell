import { Types } from "mongoose";
import { z } from "zod";
import type { Request, Response } from "express";
import userModel from "../models/userModel.js";
import productModel from "../models/productModel.js";
import cloudinary from "../config/cloudinary.js";
import multer from "multer";

const storage = multer.memoryStorage(); // Armazena a imagem na memória para upload direto

const upload = multer({ storage });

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

export const listProducts = async (
    req: Request,
    res: Response
): Promise<any> => {
    try {
        const countProducts = await productModel.countDocuments();
        if (countProducts < 1) {
            return res
                .status(400)
                .json({ error: "Não tem nenhum produto no momento" });
        }

        const products = await productModel
            .find({ blocked: { $ne: true } })
            .select("_id product photos mode categorie price stock blocked");
        if (!products) {
            return res.status(400).json({
                error: "Não encontrei nenhum produto desbloqueado pra mostrar",
            });
        }

        return res
            .status(200)
            .json({ msg: "Aqui está todos os produtos", list: products });
    } catch (error: unknown) {
        if (error instanceof Error) {
            return { details: error.message };
        }
        return { details: "Erro desconhecido" }; // Fallback para casos inesperados
    }
};

/*export const createProduct = async (
    req: Request,
    res: Response
): Promise<any> => {
    // Validação do body (dados do produto)
    const bodySchema = z.array(
        z.object({
            adminId: z.coerce
                .string()
                .refine((val) => Types.ObjectId.isValid(val), {
                    message: "Id inválido",
                }),
            product: z.coerce.string(),
            description: z.coerce
                .string()
                .max(350, { message: "A descrição está grande demais" })
                .optional(),
            mode: z.coerce.string(),
            categorie: z.coerce.string(),
            price: z.coerce.number(),
            stock: z.coerce.number().default(0).optional(),
        })
    );

    const bodyValidation = bodySchema.safeParse(req.body);
    if (!bodyValidation.success) {
        return res.status(400).json({
            error: "Dados inválidos",
            details: bodyValidation.error.errors,
        });
    }

    // Verificação de arquivos de imagem
    if (!req.files || !(req.files as Express.Multer.File[]).length) {
        return res
            .status(400)
            .json({ error: "É necessário enviar pelo menos uma imagem" });
    }

    const bodyData = bodyValidation.data;

    try {
        // Verificação do admin
        const isAdmin = await userModel.findById(bodyData[0].adminId);
        if (!isAdmin || isAdmin.role !== "admin") {
            return res
                .status(400)
                .json({ error: "Não foi possível prosseguir" });
        }

        // Verificação de duplicação do nome do produto
        const nameDuplicate = await productModel.findOne({
            product: bodyData[1].product,
        });
        if (nameDuplicate) {
            return res
                .status(403)
                .json({ error: "Esse produto já foi cadastrado" });
        }
        for (const data of bodyData) {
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

            await userModel.findByIdAndUpdate(
                data.adminId,
                {
                    $addToSet: { productId: newProduct._id },
                },
                { new: true }
            );
        }

        return res.status(201).json({ msg: "Produto criado com sucesso!" });
    } catch (error: any) {
        console.error("Erro ao criar o produto:", error);
        return res.status(500).json({
            error: "Não foi possível criar o produto",
            details: error.message,
        });
    }
};*/

export const createProduct = async (
    req: Request,
    res: Response
): Promise<any> => {
    // Validação do body (dados do produto)
    const bodySchema = z.array(
        z.object({
            adminId: z.coerce
                .string()
                .refine((val) => Types.ObjectId.isValid(val), {
                    message: "Id inválido",
                }),
            product: z.coerce.string(),
            description: z.coerce
                .string()
                .max(350, { message: "A descrição está grande demais" })
                .optional(),
            mode: z.coerce.string(),
            categorie: z.coerce
                .string()
                .array()
                .min(1, { message: "Informe pelo menos 1 categoria" })
                .max(3, { message: "O limite é 3 categorias por produto" }),
            price: z.coerce.number(),
            stock: z.coerce.number().default(1).optional(),
        })
    );

    const bodyValidation = bodySchema.safeParse(req.body);
    if (!bodyValidation.success) {
        return res.status(400).json({
            error: "Dados inválidos",
            details: bodyValidation.error.errors,
        });
    }

    // Verificação de arquivos de imagem
    /*if (!req.files || !(req.files as Express.Multer.File[]).length) {
        return res
            .status(400)
            .json({ error: "É necessário enviar pelo menos uma imagem" });
    }*/

    const bodyData = bodyValidation.data;

    try {
        // Verificação do admin
        const isAdmin = await userModel.findById(bodyData[0].adminId);
        if (!isAdmin || isAdmin.role !== "admin") {
            return res
                .status(400)
                .json({ error: "Não foi possível prosseguir" });
        }

        for (const data of bodyData) {
            // Verificação de duplicação do nome do produto
            const nameDuplicate = await productModel.findOne({
                product: data.product,
            });
            if (nameDuplicate) {
                console.warn(
                    `Produto "${data.product}" já existe. Pulando criação.`
                );
                continue; // Evita erro, mas não interrompe o loop
            }

            if (!req.files || !(req.files as Express.Multer.File[]).length) {
                const newProduct = await productModel.create({
                    ...data,
                    photos: "https://res.cloudinary.com/dl2ss9ya0/image/upload/v1741048415/products/pzwert9hiwwgf744anna.webp",
                });
                await userModel.findByIdAndUpdate(
                    data.adminId,
                    {
                        $addToSet: { productId: newProduct._id },
                    },
                    { new: true }
                );
            } else {
                // Upload das imagens para o Cloudinary usando upload_stream
                const imageFiles = req.files as Express.Multer.File[];
                const uploadedImages = await Promise.all(
                    imageFiles.map(async (file) => {
                        try {
                            return await streamUpload(file.buffer, "products");
                        } catch (error) {
                            console.error(
                                "Erro ao fazer upload da imagem:",
                                error
                            );
                            return null; // Evita falha completa caso uma imagem falhe
                        }
                    })
                );

                // Filtrando imagens com erro no upload
                const validImages = uploadedImages.filter(
                    (url) => url !== null
                );

                // Criando o produto no banco de dados
                const newProduct = await productModel.create({
                    ...data,
                    photos: validImages,
                });
                await userModel.findByIdAndUpdate(
                    data.adminId,
                    {
                        $addToSet: { productId: newProduct._id },
                    },
                    { new: true }
                );
            }
        }

        return res.status(201).json({ msg: "Processamento concluído!" });
    } catch (error: unknown) {
        if (error instanceof Error) {
            return { details: error.message };
        }
        return { details: "Erro desconhecido" }; // Fallback para casos inesperados
    }
};

export const alterNameProduct = async (
    req: Request,
    res: Response
): Promise<any> => {
    const bodySchema = z.object({
        adminId: z.coerce
            .string()
            .refine((val) => Types.ObjectId.isValid(val), {
                message: "Id inválido",
            }),
        productId: z.coerce
            .string()
            .refine((val) => Types.ObjectId.isValid(val), {
                message: "Id inválido",
            }),
        newProduct: z.coerce.string(),
    });

    const bodyValidation = bodySchema.safeParse(req.body);
    if (!bodyValidation.success) {
        return res.status(400).json({
            error: "Dados inválidos",
            details: bodyValidation.error.errors,
        });
    }

    const { ...data } = bodyValidation.data;
    try {
        const isAdmin = await userModel.findById(data.adminId);
        if (!isAdmin) {
            return res
                .status(400)
                .json({ error: "Não foi possível prosseguir" });
        }

        const product = await productModel
            .findById(data.productId)
            .select("_id product");
        if (!product) {
            return res
                .status(400)
                .json({ error: "Não foi possível localizar o produto" });
        }

        const nameDuplicate = await productModel
            .findOne({ product: data.newProduct })
            .select("_id product");

        if (nameDuplicate) {
            return res
                .status(403)
                .json({ error: "Já tem um produto com esse nome" });
        }

        await productModel.findByIdAndUpdate(
            data.productId,
            {
                $set: { product: data.newProduct },
            },
            { new: true }
        );

        return res.status(200).json({ msg: "O nome do produto foi alterado" });
    } catch (error: unknown) {
        if (error instanceof Error) {
            return { details: error.message };
        }
        return { details: "Erro desconhecido" }; // Fallback para casos inesperados
    }
};

export const deleteProduct = async (
    req: Request,
    res: Response
): Promise<any> => {
    const bodySchema = z.object({
        adminId: z.coerce
            .string()
            .refine((val) => Types.ObjectId.isValid(val), {
                message: "Id inválido",
            }),
        productId: z.coerce
            .string()
            .refine((val) => Types.ObjectId.isValid(val), {
                message: "Id inválido",
            }),
    });
    const bodyValidation = bodySchema.safeParse(req.body);
    if (!bodyValidation.success) {
        return res.status(400).json({
            error: "Dados inválidos",
            details: bodyValidation.error.errors,
        });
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
                                console.log(
                                    `Imagem ${publicId} deletada do Cloudinary.`
                                );
                            }
                        }
                    } catch (error) {
                        console.error(
                            "Erro ao deletar imagem do Cloudinary:",
                            error
                        );
                    }
                })
            );
        }

        // Deleta o produto do banco de dados
        await productModel.findByIdAndDelete(data.productId);

        return res.status(200).json({ msg: "Produto excluído com sucesso!" });
    } catch (error: unknown) {
        if (error instanceof Error) {
            return { details: error.message };
        }
        return { details: "Erro desconhecido" }; // Fallback para casos inesperados
    }
};
