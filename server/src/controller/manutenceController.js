import { Types } from "mongoose";
import { z } from "zod";
import userModel from "../models/userModel.js";
import manutenceModel from "../models/manutenceModel.js";

/*export const createManutence = async (
    req,
    res
) => {
    const bodySchema = z.array(
        z.object({
            adminId: z.coerce
                .string()
                .refine((val) => Types.ObjectId.isValid(val), {
                    message: "Id inválido",
                }),
            manutence: z.coerce.string(),
            brand: z.coerce.string(),
            models: z.array(
                z.object({
                    model: z.coerce.string(),
                    price: z.coerce.number(),
                })
            ),
        })
    );

    const bodyValidation = bodySchema.safeParse(req.body);
    if (!bodyValidation.success) {
        return res.status(400).json({
            error: "Dados inválidos",
            details: bodyValidation.error.errors,
        });
    }
    // Extraímos o primeiro item do array (já que temos um array de objetos)
    const data = bodyValidation.data[0];
    try {
        const isAdmin = await userModel.findById(data.adminId);
        if (!isAdmin) {
            return res
                .status(400)
                .json({ error: "Não foi possível prosseguir" });
        }

        const duplicateManutence = await manutenceModel.findOne({
            manutence: data.manutence,
        });
        if (duplicateManutence) {
            return res.status(400).json({
                error: `Já tem um problema com esse nome: ${data.manutence}`,
            });
        }

        const brandRegistered = await manutenceModel.findOne({
            brand: data.brand,
        });
        if (brandRegistered) {
            return res
                .status(400)
                .json({ error: `Essa marca ${data.brand} já foi cadastrada` });
        }

        const searchModel = await manutenceModel.findOne({
            models: data.models,
        });
        if (searchModel) {
            return res.status(403).json({
                error: `Esse modelo ${data.models} já foi cadastrado`,
            });

        const newManutence = await manutenceModel.create({
            adminId: data.adminId,
            manutence: data.manutence,
            brand: data.brand,
            models: data.models,
        });

        await userModel.findByIdAndUpdate(
            data.adminId,
            {
                $addToSet: { manutenceId: newManutence },
            },
            { new: true }
        );

        return res.status(201).json({
            msg: "Mais uma manutenção cadastrada",
            result: newManutence,
        });
    } catch (error: any) {
        return res.status(500).json({
            error: "Não foi possível criar uma nova manutenção",
            details: error.message,
        });
    }
};*/

export const getListManutence = async (req, res) => {
    const { brand } = req.query;
    const searchManutence = await manutenceModel
        .find({ brand: brand })
        .select("_id manutence");

    return res
        .status(200)
        .json({ msg: "Aqui está a lista", list: searchManutence });
};

export const getListModels = async (req, res) => {
    const { brand, manutence } = req.query;
    const searchAllModels = await manutenceModel
        .find({
            brand: brand,
            manutence: manutence,
        })
        .select("_id models");

    return res
        .status(200)
        .json({ msg: "Aqui está todos os modelos", list: searchAllModels });
};

export const createManutence = async (req, res) => {
    const bodySchema = z.array(
        z.object({
            adminId: z.coerce
                .string()
                .refine((val) => Types.ObjectId.isValid(val), {
                    message: "Id inválido",
                }),
            manutence: z.coerce.string(),
            brand: z.coerce.string(),
            models: z.array(
                z.object({
                    model: z.coerce.string(),
                    price: z.coerce.number(),
                })
            ),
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
        const isAdmin = await userModel.findById(
            bodyValidation.data[0].adminId
        );
        if (!isAdmin) {
            return res
                .status(400)
                .json({ error: "Não foi possível prosseguir" });
        }

        const manutencesToCreate = bodyValidation.data;
        let createdCount = 0;

        for (const data of manutencesToCreate) {
            const searchModel = await manutenceModel.findOne({
                manutence: data.manutence,
                brand: data.brand,
                "models.model": { $in: data.models.map((m) => m.model) },
            });

            if (searchModel) {
                // Caso o modelo já exista, não cria a manutenção e pula para o próximo
                console.log(
                    `Modelo já cadastrado: ${data.brand} - ${data.manutence}`
                );
                continue;
            }

            const newManutence = await manutenceModel.create({
                adminId: data.adminId,
                manutence: data.manutence,
                brand: data.brand,
                models: data.models,
            });

            await userModel.findByIdAndUpdate(
                data.adminId,
                {
                    $addToSet: { manutenceId: newManutence },
                },
                { new: true }
            );
            createdCount++;
        }

        return res.status(201).json({
            msg: `${createdCount} manutenções cadastradas`,
        });
    } catch (error) {
        return res
            .status(500)
            .json({ error: "Error 500", details: error.message });
    }
};

export const deleteManutence = async (req, res) => {
    const bodySchema = z.object({
        adminId: z.coerce
            .string()
            .refine((val) => Types.ObjectId.isValid(val), {
                message: "Id inválido",
            }),
        manutenceId: z.coerce
            .string()
            .refine((val) => Types.ObjectId.isValid(val), {
                message: "Id inválido",
            }),
    });

    const bodyValidation = bodySchema.safeParse(req.body);
    if (!bodyValidation.success) {
        return res
            .status(400)
            .json({ error: "Dados inválidos", details: error.message });
    }
    const { ...data } = bodyValidation.data;
    try {
        const isAdmin = await userModel.findById({ _id: data.adminId });

        if (!isAdmin || isAdmin.role !== "admin") {
            return res
                .status(400)
                .json({ error: "Não foi possível prosseguir" });
        }

        const searchManutence = await manutenceModel.findById({
            _id: data.manutenceId,
        });

        if (!searchManutence) {
            return res
                .status(400)
                .json({ error: "Não foi possível localizar essa manutenção" });
        }

        await manutenceModel
            .findByIdAndDelete(data.manutenceId)
            .then(async () => {
                await userModel.findByIdAndUpdate(
                    data.adminId,
                    { $pull: { manutenceId: data.manutenceId } },
                    { new: true }
                );
                return res
                    .status(200)
                    .json({ msg: "Manutenção deletada com sucesso!" });
            })
            .catch((error) => {
                return res.status(409).json({
                    error: "Deu um error na hora deletar a manutenção",
                    details: error.message,
                });
            });
    } catch (error) {
        return res.status(500).json({
            error: "Não foi possível deletar essa manutenção",
            details: error.message,
        });
    }
};
