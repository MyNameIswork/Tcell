import { z } from "zod";
import type { Request, Response } from "express";
import fileModel from "../models/fileModel.ts";
import { Types } from "mongoose";
import userModel from "../models/userModel.ts";

export const createFile = async (req: Request, res: Response): Promise<any> => {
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
    const nameDuplicate = await fileModel.findOne({ name: data.name });
    if (nameDuplicate) {
      return res.status(403).json({ error: "Já tem um link com esse nome." });
    }
    const linkDuplicate = await fileModel.findOne({ link: data.link });
    if (linkDuplicate) {
      return res.status(403).json({ error: "Esse arquivo já foi cadastrado" });
    }

    await fileModel.create({
      ...data,
    });
    return res.status(201).json({ msg: "Arquivo criado com sucesso!" });
  } catch (error) {
    return res.status(500).json({
      error: "Não foi possível criar um arquivo",
      details: error.message,
    });
  }
};

export const deleteFile = async (req: Request, res: Response): Promise<any> => {
  const bodySchema = z.object({
    adminId: z.coerce.string().refine((val) => Types.ObjectId.isValid(val), {
      message: "Id inválido",
    }),
    fileId: z.coerce.string().refine((val) => Types.ObjectId.isValid(val), {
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

    const fileExist = await fileModel.findById(data.fileId);
    if (!fileExist) {
      return res
        .status(400)
        .json({ error: "Não foi possível localizar esse arquivo" });
    }
    await fileModel.findByIdAndDelete(data.fileId);
    return res.status(200).json({ error: "Arquivo deletado com sucesso!" });
  } catch (error: any) {
    return res.status(500).json({
      error: "Não foi possível deletar o arquivo",
      details: error.message,
    });
  }
};
