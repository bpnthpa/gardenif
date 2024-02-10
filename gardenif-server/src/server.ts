import path from "path";
import express, { Express, NextFunction, Request, Response, query } from "express";
import "./websocket";
import { verifyParameter, verifyParameters } from "./utilities";
import { createParameterToVerify } from "./interfaces/utilities";
import { createNewDeviceForUser, getRowsWithValueInColumnOfTable, insertUser, queryDatabase, verifyDeviceBelongsToUser, verifyUniqueValueExistsInColumnOfTable, verifyValueExistsInColumnOfTable } from "./database";
import { DeviceModel, IQueryResult, UserModel, createUserData } from "./interfaces/database";
import validator from "validator";
import bcrypt from "bcrypt";
import { authorizeUsingAccessToken, generateAccessToken, generateDeviceAccessToken } from "./auth";
import { createJwtPayload } from "./interfaces/auth";
import cookieParser from "cookie-parser";


import dotenv from "dotenv";
import helmet from "helmet";
import nocache from "nocache";
dotenv.config();

console.log(process.env.NODE_ENV || "undefined");

const app: Express = express();

app.use(express.json());
app.use(cookieParser());
if (process.env.NODE_ENV === "development") {
    app.use(helmet({
        contentSecurityPolicy: {
            directives: {
                "connect-src": ["'self'", `ws://localhost:${process.env.WS_PORT}`]
            }
        }
    }));
}
else app.use(helmet(/*{
    contentSecurityPolicy:{
        directives: {
            "connect-src":["'self'", `ws://\*.${process.env.WS_PATH}}`]
        }
        }
    } */));


app.use(nocache());
app.use(
    "/",
    express.static(
        path.join(
            __dirname,
            "../../gardenif-client/build"
        )
    )
);

/*
if (process.env.NODE_ENV === "development") {
    app.use(function (inRequest: Request, inResponse: Response,
        inNext: NextFunction) {
        inResponse.header("Access-Control-Allow-Origin", "*");
        inResponse.header("Access-Control-Allow-Methods",
            "GET,POST,DELETE,OPTIONS"
        );
        inResponse.header("Access-Control-Allow-Headers",
            "Origin,X-Requested-With,Content-Type,Accept"
        );
        inNext();
    });
}
*/

/**
 * receives {username, email, password} in request body
 */

app.post(
    "/api/user/register",
    async (inRequest: Request, inResponse: Response) => {
        try {
            let { username, email, password, inviteCode } = inRequest.body;
            //validate username email password
            if (!verifyParameters([
                createParameterToVerify(username, "username"),
                createParameterToVerify(email, "email"),
                createParameterToVerify(password, "password"),
                createParameterToVerify(inviteCode, "string")
            ])) return inResponse.status(400).json({ message: "invalid parameters" });

            //check invite code
            if (inviteCode !== process.env.INVITE_CODE) {
                return inResponse.status(401).json({ message: "You were not invited!" });
            }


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

/**
 * receives {email, password} in request body
 */
app.post(
    "/api/user/login",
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


app.post("/api/user/testAPI",
    async (inRequest: Request, inResponse: Response) => {
        const authorizationResult = await authorizeUsingAccessToken(inRequest.cookies.accessToken);
        if (!authorizationResult.success) {
            return inResponse.status(401).json({ message: authorizationResult.message });
        }
        const id = authorizationResult.id!;
        return inResponse.status(200).json({ message: "your id is " + id });
    }
);


app.delete(
    "/api/user/logout",
    async (inRequest: Request, inResponse: Response) => {

        return inResponse.status(200).clearCookie("accessToken").json({ message: "logged out" });

    }
);

app.get(
    "/api/user/devices",
    async (inRequest: Request, inResponse: Response) => {
        try {
            const authorizationResult = await authorizeUsingAccessToken(inRequest.cookies.accessToken);
            if (!authorizationResult.success) {
                return inResponse.status(401).json({ message: authorizationResult.message });
            }
            const userId = authorizationResult.id!;            //retrieve all device ids associated to user
            const queryResult: IQueryResult = await getRowsWithValueInColumnOfTable(userId, "user", "devices");
            if (queryResult.error || !queryResult.success) {
                return inResponse.status(500).json({ message: "database error: " + queryResult.message });
            }
            const rows = queryResult.result as DeviceModel[];
            return inResponse.status(200).json({
                devices: rows.map(v => {
                    return { deviceId: v.id, deviceName: v.name }
                })
            });
        }
        catch (err) {
            console.log(err);
            return inResponse.status(500).json({ message: "something went wrong! unknown state" });
        }
    }
);

/**
 * receives devicename in body 
 */

app.post(
    "/api/user/device/add",
    async (inRequest: Request, inResponse: Response) => {
        try {
            const deviceName = inRequest.body.devicename;
            if (!verifyParameter(createParameterToVerify(deviceName, "devicename"))) {
                return inResponse.status(400).json({ message: "invalid parameters" });
            }

            //validate tokens
            const authorizationResult = await authorizeUsingAccessToken(inRequest.cookies.accessToken);
            if (!authorizationResult.success) {
                return inResponse.status(401).json({ message: authorizationResult.message });
            }
            const userId = authorizationResult.id!;            //retrieve all device ids associated to user

            const queryResult = await createNewDeviceForUser(userId, deviceName);
            if (queryResult.error || !queryResult.success) {
                //console.log(queryResult.message);
                return inResponse.status(500).json({ message: "could not generate device id" });
            }

            return inResponse.status(200).json({ message: "inserted successfully", deviceId: queryResult.result[0] });
        }
        catch (err) {
            console.log(err);
            return inResponse.status(500).json({ message: "something went wrong! unknown state" });
        }
    }
);

/**
 * receives deviceId in body 
 */

app.delete(
    "/api/user/device/remove",
    async (inRequest: Request, inResponse: Response) => {
        try {
            //validate tokens
            const authorizationResult = await authorizeUsingAccessToken(inRequest.cookies.accessToken);
            if (!authorizationResult.success) {
                return inResponse.status(401).json({ message: authorizationResult.message });
            }
            const userId = authorizationResult.id!;

            //check device exists
            const deviceId = inRequest.body.deviceId as string;
            if (!verifyParameter(createParameterToVerify(deviceId, "string"))) {
                return inResponse.status(400).json({ message: "invalid parameter" });
            }

            //remove device
            const deleteResult = await queryDatabase(
                "DELETE FROM devices WHERE id = (?) AND user = (?);",
                [deviceId, userId]
            );

            if (!deleteResult.success) {
                console.log(deleteResult.message);
                return inResponse.status(500).json({ message: "delete failed" });
            }

            return inResponse.status(200).json({ message: `rows deleted successfully: ${deleteResult.result["affectedRows"]}` })

        }
        catch (err) {
            console.log(err);
            return inResponse.status(500).json({ message: "something went wrong! unknown state" });
        }
    }
);

/**
 * receives deviceId and deviceName in body
 */
app.post(
    "/api/user/device/rename",
    async (inRequest: Request, inResponse: Response) => {
        try {
            //validate tokens
            const authorizationResult = await authorizeUsingAccessToken(inRequest.cookies.accessToken);
            if (!authorizationResult.success) {
                return inResponse.status(401).json({ message: authorizationResult.message });
            }
            const userId = authorizationResult.id!;

            //verify parameters
            const { deviceId, devicename } = inRequest.body;
            if (!verifyParameters([
                createParameterToVerify(deviceId, "uuid"),
                createParameterToVerify(devicename, "devicename")
            ])) {
                return inResponse.status(400).json({ message: "invalid parameters" });
            }

            //remove device (also verifies device exists)
            const renameResult = await queryDatabase(
                "UPDATE devices SET name = (?)  WHERE id = (?) AND user = (?);",
                [devicename, deviceId, userId]
            );

            if (!renameResult.success) {
                console.log(renameResult.message);
                return inResponse.status(500).json({ message: "rename failed" });
            }

            return inResponse.status(200).json({ message: `rows renamed successfully: ${renameResult.result["affectedRows"]}` })

        }
        catch (err) {
            console.log(err);
            return inResponse.status(500).json({ message: "something went wrong! unknown state" });
        }
    }
);

app.post(
    "/api/user/device/token",
    async (inRequest: Request, inResponse: Response) => {
        try {
            //validate tokens
            const authorizationResult = await authorizeUsingAccessToken(inRequest.cookies.accessToken);
            if (!authorizationResult.success) {
                return inResponse.status(401).json({ message: authorizationResult.message });
            }
            const userId = authorizationResult.id!;

            //verify parameters
            const { deviceId } = inRequest.body;
            if (!verifyParameters([
                createParameterToVerify(deviceId, "uuid"),
            ])) {
                return inResponse.status(400).json({ message: "invalid parameters" });
            }

            //verify device belongs to user
            const deviceBelongsToUserVerificationResult = await verifyDeviceBelongsToUser(deviceId, userId);
            if (deviceBelongsToUserVerificationResult.result === false) {
                return inResponse.status(401).json({ message: "device belongs to user verification failed" });
            }

            //generate device access token
            try {
                const deviceAccessToken = generateDeviceAccessToken(createJwtPayload(deviceId));
                return inResponse.status(200).json({ deviceAccessToken: deviceAccessToken });
            }
            catch (e) {
                return inResponse.status(500).json({ message: "could not generate access token" });
            }

        }
        catch (err) {
            console.log(err);
            return inResponse.status(500).json({ message: "something went wrong! unknown state" });
        }
    }
);

// Handles any requests that don't match the ones above
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname + '../../../gardenif-client/build/index.html'));
});



app.listen(
    parseInt(process.env.SERVER_PORT!),
    process.env.SERVER_HOST!,
    () => {
        console.log("Gardenif server ready");
    }
);
