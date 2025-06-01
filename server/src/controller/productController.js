import { Types } from "mongoose";
import { z } from "zod";
import userModel from "../models/userModel.js";
import productModel from "../models/productModel.js";
import cloudinary from "../config/cloudinary.js";
import multer from "multer";

const storage = multer.memoryStorage(); // Armazena a imagem na memória para upload direto

const upload = multer({ storage });

// Função para upload de imagens usando stream
const streamUpload = (buffer, folder) => {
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

export const listLimitedProducts = async (req, res) => {
    const { page: pageParam = "1" } = req.params; // Pega como string, padrão "1"
    const page = parseInt(pageParam) || 1; // Converte para número, padrão 1

    // Validação para página negativa
    if (page < 1) {
        return res.status(400).json({
            error: "A página deve ser um número positivo",
        });
    }

    try {
        const countProducts = await productModel.countDocuments({
            blocked: { $ne: true },
        });
        if (countProducts < 1) {
            return res.status(400).json({
                error: "Não tem nenhum produto disponível no momento",
            });
        }

        const limit = 500;
        const skip = (page - 1) * limit; // Calcula quantos produtos pular

        const products = await productModel
            .find({ blocked: { $ne: true } })
            .select("_id product photos mode categorie price stock")
            .skip(skip) // Pula os produtos das páginas anteriores
            .limit(limit); // Limita a 15 produtos por página

        if (!products || products.length === 0) {
            return res.status(400).json({
                error: "Não há mais produtos desbloqueados para exibir nesta página",
            });
        }

        const totalPages = Math.ceil(countProducts / limit); // Calcula o total de páginas

        return res.status(200).json({
            msg: `Produtos da página ${page}`,
            list: products,
            pagination: {
                currentPage: page,
                totalPages: totalPages,
                totalProducts: countProducts,
                productsPerPage: limit,
            },
        });
    } catch (error) {
        return res.status(500).json({
            error: "Erro interno no servidor",
            details: error.message,
        });
    }
};

export const listProducts = async (req, res) => {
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
    } catch (error) {
        return res
            .status(500)
            .json({ error: "Error 500", details: error.message });
    }
};

export const listDigital = async (req, res) => {
    try {
        const productType = req.params.type;
        if (!productType || productType !== "digital") {
            return res
                .status(400)
                .json({
                    error: "Não foi possível receber o tipo de produto correto.",
                });
        }

        const searchProduct = await productModel.find({
            mode: "Digital",
            blocked: false,
        });
        if (!searchProduct) {
            return res.status(400).json({
                error: "Não foi possível localizar todos os produtos digitais",
            });
        }

        return res.status(200).json({
            msg: "Aqui está os produtos digitais",
            list: searchProduct,
        });
    } catch (error) {
        return res.status(500).json({
            error: "Não foi possível te mostrar os produtos digitais",
            details: error.message,
        });
    }
};

export const uploadImgProduct = async (req, res) => {
    try {
        const { productId, adminId } = req.body;

        // Verifica se o admin existe e tem permissão
        const isAdmin = await userModel.findById(adminId);
        if (!isAdmin || isAdmin.role !== "admin") {
            return res.status(403).json({ error: "Você não tem permissão!" });
        }

        // Verifica se o produto existe
        const productExist = await productModel.findById(productId);
        if (!productExist) {
            return res.status(404).json({ error: "Produto não encontrado!" });
        }

        // Verifica se o arquivo foi enviado corretamente
        if (!req.file) {
            return res
                .status(400)
                .json({ error: "Nenhuma imagem foi enviada!" });
        }

        // Faz o upload da imagem para o Cloudinary
        const streamUpload = (fileBuffer) => {
            return new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    { folder: "products" },
                    (error, result) => {
                        if (result) resolve(result);
                        else reject(error);
                    }
                );
                stream.end(fileBuffer);
            });
        };

        const result = await streamUpload(req.file.buffer);
        const newImage = result.secure_url;

        // Remove todas as fotos antes de adicionar a nova
        await productModel.findByIdAndUpdate(productId, {
            $set: { photos: [] },
        });

        // Adiciona a nova imagem ao array de fotos
        const updatedProduct = await productModel.findByIdAndUpdate(
            productId,
            { $push: { photos: newImage } },
            { new: true }
        );

        return res
            .status(200)
            .json({ msg: "Foto adicionada com sucesso!", imageUrl: newImage });
    } catch (error) {
        return res.status(500).json({
            error: "Não foi possível adicionar uma imagem no produto.",
            details: error.message,
        });
    }
};

/*export const createProduct = async (
    req,
    res
) => {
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

export const createProduct = async (req, res) => {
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

            if (!req.files || !req.files.length) {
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
                const imageFiles = req.files;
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
    } catch (error) {
        return res
            .status(500)
            .json({ error: "Error 500", details: error.message });
    }
};

export const alterNameProduct = async (req, res) => {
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
    } catch (error) {
        return res
            .status(500)
            .json({ error: "Error 500", details: error.message });
    }
};

export const deleteProduct = async (req, res) => {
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
    } catch (error) {
        return res
            .status(500)
            .json({ error: "Error 500", details: error.message });
    }
};
