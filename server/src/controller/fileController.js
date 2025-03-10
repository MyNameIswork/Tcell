import { z } from "zod";
import fileModel from "../models/fileModel.js";
import { Types } from "mongoose";
import userModel from "../models/userModel.js";

export const listFiles = async (req, res) => {
    const { device } = req.query;

    try {
        const files = await fileModel.find({ device: device });
        if (files.length < 1) {
            return res
                .status(400)
                .json({ error: "Não foi possível encontrar nenhum produto" });
        }

        return res.status(200).json({ msg: "Lista de programas", list: files });
    } catch (error) {
        return res.status(500).json({
            error: "Não foi possível mostrar a lista de programas",
            details: error.message,
        });
    }
};

export const createFile = async (req, res) => {
    const bodySchema = z.array(
        z.object({
            adminId: z.coerce
                .string()
                .refine((val) => Types.ObjectId.isValid(val), {
                    message: "Id inválido",
                }),
            device: z.coerce.string(),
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

    try {
        const files = bodyValidation.data;
        const isAdmin = await userModel.findById(files[0].adminId);
        if (!isAdmin) {
            return res
                .status(400)
                .json({ error: "Não foi possível prosseguir" });
        }
        // Verificando duplicados e criando os arquivos
        for (const data of files) {
            const nameDuplicate = await fileModel.findOne({ name: data.name });
            if (nameDuplicate) {
                return res
                    .status(403)
                    .json({ error: `Já tem um link com o nome ${data.name}.` });
            }
            const linkDuplicate = await fileModel.findOne({ link: data.link });
            if (linkDuplicate) {
                return res.status(403).json({
                    error: `O arquivo com o link ${data.link} já foi cadastrado.`,
                });
            }

            const newFile = await fileModel.create({
                adminId: data.adminId,
                device: data.device,
                name: data.name,
                link: data.link,
            });

            await userModel.findByIdAndUpdate(
                data.adminId,
                {
                    $addToSet: { fileId: newFile._id },
                },
                { new: true }
            );
        }

        return res.status(201).json({ msg: "Arquivos criados com sucesso!" });
    } catch (error) {
        return res
            .status(500)
            .json({ error: "Error 500", details: "Erro desconhecido" });
    }
};

export const deleteFile = async (req, res) => {
    const bodySchema = z.object({
        adminId: z.coerce
            .string()
            .refine((val) => Types.ObjectId.isValid(val), {
                message: "Id inválido",
            }),
        fileId: z.coerce.string().refine((val) => Types.ObjectId.isValid(val), {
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

        const fileExist = await fileModel.findById(data.fileId);
        if (!fileExist) {
            return res
                .status(400)
                .json({ error: "Não foi possível localizar esse arquivo" });
        }
        await userModel.findByIdAndUpdate(
            data.adminId,
            {
                $pull: { fileId: data.fileId },
            },
            { new: true }
        );
        await fileModel.findByIdAndDelete(data.fileId);
        return res.status(200).json({ error: "Arquivo deletado com sucesso!" });
    } catch (error) {
        return res
            .status(500)
            .json({ error: "Error 500", details: "Erro desconhecido" });
    }
};
