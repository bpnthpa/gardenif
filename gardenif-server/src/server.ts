import path from "path";
import express, { Express, Request, Response } from "express";
import "./websocket";
import { verifyParameters } from "./utilities";
import { createParameterToVerify } from "./interfaces/utilities";
import { insertUser, verifyValueExistsInColumnOfTable } from "./database";
import { createUserData } from "./interfaces/database";
import validator from "validator";
import bcrypt from "bcrypt";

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
    "/user/register",
    async (inRequest: Request, inResponse: Response) => {
        try {
            let { username, email, password } = inRequest.body;
            //validate username email password
            if (!verifyParameters([
                createParameterToVerify(username, "username"),
                createParameterToVerify(email, "email"),
                createParameterToVerify(password, "password")
            ])) return inResponse.status(400).json({ message: "invalid parameters" });

            email = validator.normalizeEmail(email);

            //check if user email already exists
            const emailExistsVerificationResult = await verifyValueExistsInColumnOfTable(email, "email", "users");
            if (emailExistsVerificationResult.errorOccurred) return inResponse.status(500).json({ message: "error during email verification" });
            if (emailExistsVerificationResult.exists) return inResponse.status(400).json({ message: "email already exists" });

            //check if username already exists
            const usernameExistsVerificationResult = await verifyValueExistsInColumnOfTable(username, "username", "users");
            if (usernameExistsVerificationResult.errorOccurred) return inResponse.status(500).json({ message: "error during username verification" });
            if (usernameExistsVerificationResult.exists) return inResponse.status(400).json({ message: "username already exists" });

            let salt: string;
            let hashedPassword: string;
            try {
                salt = await bcrypt.genSalt();
                hashedPassword = await bcrypt.hash(password, salt);
            }
            catch (e) {
                return inResponse.status(500).json({ message: "could not hash password" });
            }

            const insertUserResult = await insertUser(createUserData(username, email, hashedPassword));
            if (insertUserResult.error || !insertUserResult.success) return inResponse.status(500).json({ message: "insertion failed" });

            return inResponse.status(200).json({ message: "inserted successfully" });
        }
        catch (err) {
            //send error code and message response
            console.log(err);
            return inResponse.status(500).json({ message: "something went wrong! unknown state" });
        }
        return;
    }
);

app.post(
    "/user/login",
    async (inRequest: Request, inResponse: Response) => {
        try {
            //validate tokens, check does not exist or expired else give already logged in message
            const { email, password } = inRequest.body.json();
            if (!verifyParameters([
                createParameterToVerify(email, "email"),
                createParameterToVerify(password, "password")
            ])) inResponse.sendStatus(400).send("i")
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
    "/user/logout",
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
