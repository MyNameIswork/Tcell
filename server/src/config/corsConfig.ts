import "dotenv/config";
console.log("Front-end: ", process.env.FRONT_URL as string);
export const corsConfig = {
    origin: "*",
    credentials: true,
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    preflightContinue: false,
    optionsSuccessStatus: 204,
};
