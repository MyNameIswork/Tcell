import "dotenv/config";
console.log("Front-end: ", process.env.FRONT_URl);
export const corsConfig = {
    origin: process.env.FRONT_URl,
    credentials: true,
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    //preflightContinue: false,
    //optionsSuccessStatus: 204,
};
