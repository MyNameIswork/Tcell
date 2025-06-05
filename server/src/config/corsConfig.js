import "dotenv/config";
console.log("Front-end: ", process.env.FRONT_URL);
export const corsConfig = {
    /*origin: [
        "https://tcellcelulares.com",
        "tcellcelulares.com",
        "https://www.tcellcelulares.com",
    ],*/
    origin: true,
    credentials: true,
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    //preflightContinue: false,
    //optionsSuccessStatus: 204,
};
