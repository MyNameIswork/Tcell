import "dotenv/config";
export const corsConfig = {
    origin: process.env.FRONT_URL as string | "*",
    credentials: true,
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    preflightContinue: false,
    optionsSuccessStatus: 204,
};
