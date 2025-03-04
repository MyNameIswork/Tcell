import "dotenv/config";
import type { Request, Response } from "express";
import { z } from "zod";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";
import { Types } from "mongoose";

interface IPayload {
    _id: Types.ObjectId;
    email: string;
    role: string;
}

interface ICookieOptions {
    httpOnly: boolean;
    maxAge: number;
    secure: boolean;
}

export const registerUser = async (
    req: Request,
    res: Response
): Promise<any> => {
    const bodySchema = z.object({
        username: z.coerce.string().min(3, {
            message: "É necessário que o nome tenha pelo menos 3 caracteres",
        }),
        email: z.coerce.string().email({ message: "Digite um email válido" }),
        password: z.coerce
            .string()
            .min(6, { message: "A senha é curta demais" })
            .max(16, { message: "A senha é grande demais" }),
    });
    const bodyValidation = bodySchema.safeParse(req.body);
    if (!bodyValidation.success) {
        return res.status(400).json({
            error: "Dados inválidos",
            details: bodyValidation.error.errors,
        });
    }
    const { username, email, password } = bodyValidation.data;
    try {
        const limitAdmin = await userModel.countDocuments();
        if (limitAdmin > 2) {
            return res
                .status(403)
                .json({ error: "Já tem um admin cadastrado" });
        }

        const emailDuplicate = await userModel.findOne({ email });
        if (emailDuplicate) {
            return res
                .status(403)
                .json({ error: "Esse email já foi cadastrado" });
        }

        const createPasswordWithHash = await bcrypt.hash(password, 10);
        const newUser = await userModel.create({
            username,
            email,
            password: createPasswordWithHash,
        });

        const payload: IPayload = {
            _id: newUser._id,
            email: newUser.email,
            role: newUser.role,
        };

        const token = jwt.sign(payload, process.env.JWT_SECRET as string, {
            expiresIn: "7d",
        });

        const sevenDays: number = 1000 * 60 * 60 * 24 * 7;

        const cookieOptions: ICookieOptions = {
            httpOnly: true,
            maxAge: sevenDays,
            secure: false,
        };

        return res
            .status(201)
            .cookie("access_token", `Bearer ${token}`, cookieOptions)
            .json({ msg: "Conta criada com sucesso!", token });
    } catch (error: unknown) {
        if (error instanceof Error) {
            return { details: error.message };
        }
        return { details: "Erro desconhecido" }; // Fallback para casos inesperados
    }
};

export const loginUser = async (req: Request, res: Response): Promise<any> => {
    const bodySchema = z.object({
        email: z.coerce.string().email({ message: "Digite um email válido" }),
        password: z.coerce
            .string()
            .min(6, { message: "A senha é curta demais" })
            .max(16, { message: "A senha é grande demais" }),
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
        const newEmail = await userModel.findOne({ email: data.email });
        if (!newEmail) {
            return res
                .status(400)
                .json({ error: "Não foi possível fazer login" });
        }

        const verifyPassword = await bcrypt.compare(
            data.password,
            newEmail.password
        );
        if (!verifyPassword) {
            return res
                .status(403)
                .json({ error: "Não foi possível fazer login" });
        }

        const payload = {
            _id: newEmail._id,
            email: newEmail.email,
            role: newEmail.role,
        };

        const token = jwt.sign(payload, process.env.JWT_SECRET as string, {
            expiresIn: "7d",
        });

        const sevenDays = 1000 * 60 * 60 * 24 * 7;

        const cookieOptions = {
            httpOnly: true,
            maxAge: sevenDays,
            secure: false,
        };
        console.log("Login feito com sucesso!");
        return res
            .status(200)
            .cookie("access_token", `Bearer ${token}`, cookieOptions)
            .json({ msg: "Login feito com sucesso!", token });
    } catch (error: unknown) {
        if (error instanceof Error) {
            return { details: error.message };
        }
        return { details: "Erro desconhecido" }; // Fallback para casos inesperados
    }
};

export const alterEmail = async (req: Request, res: Response): Promise<any> => {
    const bodySchema = z.object({
        email: z.coerce.string().email({ message: "Digite um email válido" }),
        newEmail: z.coerce
            .string()
            .email({ message: "Digite um email válido" }),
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
        const admin = await userModel.findOne({ email: data.email });
        if (!admin) {
            return res.status(404).json({ error: "Usuário não encontrado" });
        }
        const emailRegistered = await userModel.findOne({
            email: data.newEmail,
        });
        if (emailRegistered) {
            return res
                .status(403)
                .json({ error: "Esse email já foi cadastrado" });
        }

        await userModel.findByIdAndUpdate(
            admin._id,
            {
                $set: { email: data.newEmail },
            },
            { new: true }
        );
        return res
            .status(200)
            .json({ msg: "O email foi alterado com sucesso!" });
    } catch (error: unknown) {
        if (error instanceof Error) {
            return { details: error.message };
        }
        return { details: "Erro desconhecido" }; // Fallback para casos inesperados
    }
};

export const deleteUser = async (req: Request, res: Response): Promise<any> => {
    const querySchema = z.object({
        adminId: z.coerce
            .string()
            .refine((val) => Types.ObjectId.isValid(val), {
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
    const { adminId } = queryValidation.data;
    try {
        const admin = await userModel.findById(adminId);
        if (!admin) {
            return res
                .status(400)
                .json({ error: "Não foi possível localizar o admin" });
        }

        await userModel.findByIdAndDelete(adminId);
        return res.status(200).json({ msg: "Conta deletada com sucesso!" });
    } catch (error: unknown) {
        if (error instanceof Error) {
            return { details: error.message };
        }
        return { details: "Erro desconhecido" }; // Fallback para casos inesperados
    }
};
