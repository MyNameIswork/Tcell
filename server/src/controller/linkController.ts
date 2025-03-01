import { z } from "zod";
import type { Request, Response } from "express";
import linkModel from "../models/linkModel.ts";
import { Types } from "mongoose";
import userModel from "../models/userModel.ts";

export const createLink = async (req: Request, res: Response): Promise<any> => {
  const bodySchema = z.object({
    name: z.coerce.string(),
    link: z.coerce.string(),
  });
  const bodyValidation = bodySchema.safeParse(req.body);
  if (!bodyValidation.success) {
    return res
      .status(400)
      .json({ error: "Dados inválidos", details: bodyValidation.error.errors });
  }
  const { ...data } = bodyValidation.data;
  try {
    const nameDuplicate = await linkModel.findOne({ name: data.name });
    if (nameDuplicate) {
      return res.status(403).json({ error: "Já tem um link com esse nome." });
    }
    const linkDuplicate = await linkModel.findOne({ link: data.link });
    if (linkDuplicate) {
      return res.status(403).json({ error: "Esse link já foi cadastrado" });
    }

    await linkModel.create({
      ...data,
    });
    return res.status(201).json({ msg: "Link criado com sucesso!" });
  } catch (error) {
    return res.status(500).json({
      error: "Não foi possível criar um link",
      details: error.message,
    });
  }
};

export const deleteLink = async (req: Request, res: Response): Promise<any> => {
  const bodySchema = z.object({
    adminId: z.coerce.string().refine((val) => Types.ObjectId.isValid(val), {
      message: "Id inválido",
    }),
    linkId: z.coerce.string().refine((val) => Types.ObjectId.isValid(val), {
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
  } catch (error: any) {
    return res.status(500).json({
      error: "Não foi possível deletar o link",
      details: error.message,
    });
  }
};
