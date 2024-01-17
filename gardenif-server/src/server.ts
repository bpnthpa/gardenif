import path from "path";
import express, { Express, Request, Response } from "express";
import "./websocket";

const app: Express = express();

app.use(express.json());

app.use(
    "/",
    express.static(
        path.join(
            __dirname,
            "../../gardenif-client/dist"
        )
    )
);


app.post(
    "/register",
    async (inRequest: Request, inResponse: Response) => {
        try {
            const { username, email, password } = inRequest.body.json();
            //validate username email password

            //check if user email already exists
            //check if username already taken

            //insert into database
            //send success response
        }
        catch (err) {
            //send error code and message response
        }
    }
);

app.post(
    "/login",
    async (inRequest: Request, inResponse: Response) => {
        try {
            //validate tokens, check does not exist or expired else give already logged in message
            const { email, password } = inRequest.body.json();
            //validate email, password
            //check user exists  and get user
            //generate accessToken and refreshToken
            //send success with accessToken and refreshToken
        }
        catch (err) {
            //send error code and message response
        }
    }
);

app.delete(
    "/logout",
    async (inRequest: Request, inResponse: Response) => {
        try {
            //validate tokens, check exists and not expired else give already logged out message
            //remove token
        }
        catch (err) {

        }
    }
);

app.get(
    "/devices",
    async (inRequest: Request, inResponse: Response) => {
        try {
            //validate tokens
            //retrieve all device ids associated to user
        }
        catch (err) {

        }
    }
);

app.post(
    "/device/add",
    async (inRequest: Request, inResponse: Response) => {
        try {
            //validate tokens
            //generate a new device id
            //insert device id
            //send device id
        }
        catch (err) {

        }
    }
);

app.delete(
    "/device/remove",
    async (inRequest: Request, inResponse: Response) => {
        try {
            //validate tokens
            //check device exists
            //remove device
        }
        catch (err) {

        }
    }
);

app.listen(
    80,
    () => {
        console.log("Gardenif server ready");
    }
);
