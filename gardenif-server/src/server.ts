import path from "path";
import express, { Express, Request, Response } from "express";
import "./websocket";
import { verifyParameter, verifyParameters } from "./utilities";
import { createParameterToVerify } from "./interfaces/utilities";
import { insertUser, verifyUniqueValueExistsInColumnOfTable, verifyValueExistsInColumnOfTable } from "./database";
import { UserModel, createUserData } from "./interfaces/database";
import validator from "validator";
import bcrypt from "bcrypt";
import { generateAccessToken, verifyAccessToken } from "./auth";
import { IDecodedAccessToken, createJwtPayload } from "./interfaces/auth";
import cookieParser from "cookie-parser";




const app: Express = express();

app.use(express.json());
app.use(cookieParser());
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
            if (emailExistsVerificationResult.error) return inResponse.status(500).json({ message: "error during email verification" });
            if (emailExistsVerificationResult.success) return inResponse.status(400).json({ message: "email already exists" });

            //check if username already exists
            const usernameExistsVerificationResult = await verifyValueExistsInColumnOfTable(username, "username", "users");
            if (usernameExistsVerificationResult.error) return inResponse.status(500).json({ message: "error during username verification" });
            if (usernameExistsVerificationResult.success) return inResponse.status(400).json({ message: "username already exists" });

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
    }
);

app.post(
    "/user/login",
    async (inRequest: Request, inResponse: Response) => {
        try {
            inResponse.clearCookie("accessToken");
            let { email, password } = inRequest.body;
            //validate username email password
            if (!verifyParameters([
                createParameterToVerify(email, "email"),
                createParameterToVerify(password, "password")
            ])) return inResponse.status(400).json({ message: "invalid parameters" });

            email = validator.normalizeEmail(email);

            //verify email exists
            const emailExistsVerificationResult = await verifyUniqueValueExistsInColumnOfTable(email, "email", "users");
            if (emailExistsVerificationResult.error) return inResponse.status(500).json({ message: "error during email verification" });
            if (emailExistsVerificationResult.result!.length > 1) return inResponse.status(500).json({ message: "database error: multiple users" });
            if (!emailExistsVerificationResult.success) return inResponse.status(400).json({ message: "user does not exist" });

            const user: UserModel = emailExistsVerificationResult.result![0] as UserModel;

            //verify password
            try {
                if (!(await bcrypt.compare(password, user.password))) {
                    return inResponse.status(400).json({ message: "wrong password" });
                }
            }
            catch (e) {
                return inResponse.status(500).json({ message: "could not compare password" });
            }

            //generate accessToken
            try {
                const accessToken = generateAccessToken(createJwtPayload(user.id));
                return inResponse.status(200).cookie("accessToken", accessToken).json({ message: "logged in successfully" });
            }
            catch (e) {
                return inResponse.status(500).json({ message: "could not generate access token" });
            }

        }
        catch (err) {
            //send error code and message response
            console.log(err);
            return inResponse.status(500).json({ message: "something went wrong! unknown state" });
        }
    }
);

/*app.post("/user/testAPI",
    async (inRequest: Request, inResponse: Response) => {

        //verify accessToken a valid string 
        const accessToken = inRequest.cookies.accessToken;
        if (!verifyParameter(createParameterToVerify(accessToken, "string"))) {
            return inResponse.status(400).json({ message: "invalid parameter. Login again!" });
        }

        //verify accessToken signature
        const accessTokenVerificationResult = verifyAccessToken(accessToken);
        if (!accessTokenVerificationResult.success) {
            return inResponse.status(400).clearCookie("accessToken").json({ message: "invalid accessToken Login again!" });
        }

        //verify payload in the token
        const userId = (accessTokenVerificationResult.decodedAccessToken as IDecodedAccessToken).id;
        if (!verifyParameter(createParameterToVerify(userId, "uuid"))) {
            return inResponse.status(400).json({ message: "invalid accessToken. Login again!" });
        }

        //retrieve user
        const userExistsVerification = await verifyUniqueValueExistsInColumnOfTable(userId, "id", "users");
        if (userExistsVerification.error || !userExistsVerification.success || !userExistsVerification.result) {
            return inResponse.status(500).json({ message: "user retreive error" });
        }

        const user = userExistsVerification.result![0] as UserModel;


        return inResponse.status(200).json({ username: user.username, email: user.email });

    }
);*/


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
