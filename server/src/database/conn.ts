import "dotenv/config";
import mongoose from "mongoose";

const conn = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI as string, {
            dbName: process.env.MONGO_NAME as string,
        });
        console.log("Banco de dados sincronizado com sucesso!");
    } catch (error: unknown) {
        if (error instanceof Error) {
            return { details: error.message };
        }
        return { details: "Erro desconhecido" }; // Fallback para casos inesperados
    }
};

export default conn;
