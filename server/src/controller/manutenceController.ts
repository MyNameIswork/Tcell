import { Types } from "mongoose";
import type { Request, Response } from "express";
import { z } from "zod";
import userModel from "../models/userModel.js";
import manutenceModel from "../models/manutenceModel.js";

/*export const createManutence = async (
    req: Request,
    res: Response
): Promise<any> => {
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

export const createManutence = async (
    req: Request,
    res: Response
): Promise<any> => {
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
    } catch (error: unknown) {
        if (error instanceof Error) {
            return { details: error.message };
        }
        return { details: "Erro desconhecido" }; // Fallback para casos inesperados
    }
};
