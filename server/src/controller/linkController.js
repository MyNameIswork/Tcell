import { z } from "zod";
import linkModel from "../models/linkModel.js";
import { Types } from "mongoose";
import userModel from "../models/userModel.js";

export const listLinks = async (req, res) => {
    try {
        const links = await linkModel.find().select("name links");
        if (links.length < 1) {
            return res.status(400).json({ error: "Não achamos nenhum link" });
        }

        return res.status(200).json({ msg: "Lista de links", list: links });
    } catch (error) {
        return res.status(500).json({
            error: "Não consigo mostrar a lista de links",
            details: error.message,
        });
    }
};

export const createLink = async (req, res) => {
    const bodySchema = z.array(
        z.object({
            adminId: z.coerce
                .string()
                .refine((val) => Types.ObjectId.isValid(val), {
                    message: "Id inválido",
                }),
            name: z.coerce.string(),
            link: z.coerce.string(),
        })
    );
    const bodyValidation = bodySchema.safeParse(req.body);
    if (!bodyValidation.success) {
        return res.status(400).json({
            error: "Dados inválidos",
            details: bodyValidation.error.errors,
        });
    }
    const links = bodyValidation.data;
    try {
        const isAdmin = await userModel.findById(links[0].adminId);
        if (!isAdmin) {
            return res
                .status(400)
                .json({ error: "Não foi possível prosseguir" });
        }
        // Verificar duplicidade de links e nomes antes de começar a criação
        const existingLinks = await linkModel.find({
            $or: [
                { name: { $in: links.map((link) => link.name) } },
                { link: { $in: links.map((link) => link.link) } },
            ],
        });

        if (existingLinks.length > 0) {
            // Se houver duplicados, retornar erro informando
            const existingNames = existingLinks.map((link) => link.name);
            const existingLinksUrls = existingLinks.map((link) => link.link);
            return res.status(403).json({
                error: `Já existem links com os seguintes nomes: ${existingNames.join(", ")} ou links já cadastrados: ${existingLinksUrls.join(", ")}`,
            });
        }

        // Criando os links
        for (const data of links) {
            const newLink = await linkModel.create({
                ...data,
            });
            await userModel.findByIdAndUpdate(
                data.adminId,
                {
                    $addToSet: { linkId: newLink._id },
                },
                { new: true }
            );
        }
        return res.status(201).json({ msg: "Link criado com sucesso!" });
    } catch (error) {
        return res
            .status(500)
            .json({ error: "Error 500", details: "Erro desconhecido" });
    }
};

export const deleteLink = async (req, res) => {
    const bodySchema = z.object({
        adminId: z.coerce
            .string()
            .refine((val) => Types.ObjectId.isValid(val), {
                message: "Id inválido",
            }),
        linkId: z.coerce.string().refine((val) => Types.ObjectId.isValid(val), {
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
        const isAdmin = await userModel.findById(data.adminId);
        if (!isAdmin || isAdmin.role !== "admin") {
            return res.status(400).json({ error: "Você não tem permissão" });
        }

        const linkExist = await linkModel.findById(data.linkId);
        if (!linkExist) {
            return res
                .status(400)
                .json({ error: "Não foi possível localizar esse link" });
        }
        await linkModel.findByIdAndDelete(data.linkId);
        return res.status(200).json({ error: "Link deletado com sucesso!" });
    } catch (error) {
        return res
            .status(500)
            .json({ error: "Error 500", details: "Erro desconhecido" });
    }
};
