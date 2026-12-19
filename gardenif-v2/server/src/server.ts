import cookieParser from "cookie-parser";
import express, { Request, Response } from "express";
import helmet from "helmet";
import nocache from "nocache";
import path from "path";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { ValidationDatatype, validateDataMultiple, CRYPTO, validateData, IUserTokenPayload, IDeviceTokenPayload } from "./utils";
import validator from "validator";
import { Device, User } from "./database";
import { randomBytes } from "crypto";
import "./websocket";
import { getConnectedDeviceList } from "./websocket";
import { IUserData } from "./commonInterfaces";

import { SECRETS } from "./secrets";

const app = express();
app.use(express.json());
app.use(cookieParser());
if (process.env.NODE_ENV === "development") {
    app.use(helmet({
        contentSecurityPolicy: {
            directives: {
                "connect-src": ["'self'", "ws://localhost:" + SECRETS.WS_PORT]
            }
        }
    }));
}
else app.use(helmet(/*{
    contentSecurityPolicy:{
        directives: {
            "connect-src":["'self'", `ws://\*.${process.env.WS_PATH}}`] //uncomment and add ws://WS_PATH both with and without www
        }
        }
    } */));

app.use(nocache());

app.use(
    "/",
    express.static(
        path.join(
            __dirname,
            "./../../client/dist"
        )
    )
);

app.post(
    "/api/user/signup",
    async (req: Request, res: Response) => {
        try {
            const { username, email, password, inviteCode } = req.body;
            const validationResult = validateDataMultiple(
                [
                    [username, ValidationDatatype.USERNAME],
                    [email, ValidationDatatype.EMAIL],
                    [password, ValidationDatatype.PASSWORD],
                    [inviteCode, ValidationDatatype.INVITECODE]
                ]
            );

            if (!validationResult.success) {
                return res.status(400).json({ message: "Invalid parameters" });
            }

            const normalizedEmail = validator.normalizeEmail(email);
            if (!normalizedEmail) {
                return res.status(500).json({ message: "normalizeEmail failed" });
            }


            const rows = await User.findAll({
                where: {
                    email: normalizedEmail
                }
            });
            if (rows.length > 1) {
                throw Error("multiple users found. Contact admin");
            }
            if (rows.length === 1) {
                return res.status(400).json({ message: "email already registered" });
            }

            const hashedPassword = await bcrypt.hash(password, CRYPTO.hash.saltRounds);

            const user = await User.create(
                {
                    username: username,
                    email: normalizedEmail,
                    hashedPassword: hashedPassword
                }
            );
            //console.log(user);

            return res.status(200).json({ userId: user.id, message: "signed up successfully!" });
        }
        catch (e) {
            console.error("err: ", e);
            return res.status(500).json({ message: "signup: something went wrong" });
        }
    }
);



app.post(
    "/api/user/signin",
    async (req: Request, res: Response) => {
        try {
            res.clearCookie("accessToken");

            const { email, password } = req.body;
            const validationResult = validateDataMultiple(
                [
                    [email, ValidationDatatype.EMAIL],
                    [password, ValidationDatatype.PASSWORD],
                ]
            );

            if (!validationResult.success) {
                return res.status(400).json({ message: validationResult.message });// + ` at ${ValidationDatatype[validationResult.data]}`);
            }

            const normalizedEmail = validator.normalizeEmail(email);
            if (!normalizedEmail) {
                return res.status(500).json({ message: "normalizeEmail failed" });
            }

            const rows = await User.findAll({
                where: {
                    email: normalizedEmail
                }
            });
            if (rows.length > 1) {
                throw Error("multiple users found. Contact admin");
            }
            if (rows.length === 0) {
                return res.status(400).json({ message: "No user found!" });
            }

            const user = rows[0];
            const hashedPassword = user.hashedPassword;

            if (! await bcrypt.compare(password, hashedPassword)) {
                return res.status(400).json({ message: "wrong email or password. Try again!" });
            }

            const payload: IUserTokenPayload = {
                userId: user.id
            };
            const accessToken = jwt.sign(payload, SECRETS.JWT_SECRET || randomBytes(10).toString(), { expiresIn: SECRETS.JWT_EXPIRY || 0 });
            res.cookie("accessToken", accessToken, { sameSite: "strict" });

            return res.status(200).json({ accessToken: accessToken, message: "signed in successfully!" });
        }
        catch (e) {
            return res.status(500).json({ message: "signIn: something went wrong" });
        }
    }
);

app.post(
    "/api/user/signout",
    async (req: Request, res: Response) => {

        return res.status(200).clearCookie("accessToken").json({ message: "successfully signed out" });

    }
);


app.post(
    "/api/user",
    async (req: Request, res: Response) => {
        try {
            const accessToken = req.cookies.accessToken;
            if (!accessToken) {
                return res.status(400).json({ message: "no accessToken" });
            }
            let decodedAccessToken: IUserTokenPayload;
            try {
                decodedAccessToken = jwt.verify(accessToken, SECRETS.JWT_SECRET || randomBytes(10).toString()) as IUserTokenPayload;
            }
            catch (e) {
                res.clearCookie("accessToken");
                return res.status(401).json({ message: "invalid token" });
            }
            const userId = decodedAccessToken.userId;
            const rows = await User.findAll({
                where: {
                    id: userId
                }
            });
            if (rows.length > 1) {
                throw Error("multiple users found. Contact admin");
            }
            if (rows.length === 0) {
                return res.status(400).json({ message: "No user found!" });
            }
            const user = rows[0];
            const data: IUserData = {
                id: user.id,
                username: user.username
            };

            return res.status(200).json({ data: data });
        } catch (e) {
            res.clearCookie("accessToken");
            return res.status(500).json({ message: "getUser: something went wrong! unknown state" });
        }
    }
);

app.post(
    "/api/user/devices",
    async (req: Request, res: Response) => {
        try {

            const accessToken = req.cookies.accessToken;
            if (!accessToken) {
                return res.status(400).json({ message: "no accessToken" });
            }
            let decodedAccessToken: IUserTokenPayload;
            try {
                decodedAccessToken = jwt.verify(accessToken, SECRETS.JWT_SECRET || randomBytes(10).toString()) as IUserTokenPayload;
            }
            catch (e) {
                res.clearCookie("accessToken");
                return res.status(401).json({ message: "invalid token" });
            }
            const userId = decodedAccessToken.userId;

            const devices = await Device.findAll({
                where: {
                    userId: userId,
                }
            });

            const liveDeviceIds = getConnectedDeviceList();

            return res.status(200).json({
                message: "Retrieved successfully!",
                data: devices.map(device => {
                    return {
                        id: device.id,
                        name: device.name,
                        isLive: liveDeviceIds.includes(device.id)
                    };
                })
            });
        }
        catch (e) {
            return res.status(500).json({ message: "getDevices: something went wrong! unknown state" });
        }
    }
);


app.post(
    "/api/user/device/add",
    async (req: Request, res: Response) => {
        try {
            const accessToken = req.cookies.accessToken;
            if (!accessToken) {
                return res.status(400).json({ message: "no accessToken" });
            }
            let decodedAccessToken: IUserTokenPayload;
            try {
                decodedAccessToken = jwt.verify(accessToken, SECRETS.JWT_SECRET || randomBytes(10).toString()) as IUserTokenPayload;
            }
            catch (e) {
                res.clearCookie("accessToken");
                return res.status(401).json({ message: "invalid token" });
            }
            const userId = decodedAccessToken.userId;


            const { name } = req.body;
            const validationResult = validateData(name, ValidationDatatype.DEVICENAME);
            if (!validationResult.success) {
                return res.status(400).json({ message: "invalid device name" });
            }

            const device = await Device.create({
                name: name,
                userId: userId,
            });

            return res.status(200).json({ deviceId: device.id, message: "device added successfully" });
        }
        catch (e) {
            return res.status(500).json({ message: "addDevice: something went wrong! unknown state" });
        }
    }
);

app.post(
    "/api/user/device/remove",
    async (req: Request, res: Response) => {
        try {
            const accessToken = req.cookies.accessToken;
            if (!accessToken) {
                return res.status(400).json({ message: "no accessToken" });
            }
            let decodedAccessToken: IUserTokenPayload;
            try {
                decodedAccessToken = jwt.verify(accessToken, SECRETS.JWT_SECRET || randomBytes(10).toString()) as IUserTokenPayload;
            }
            catch (e) {
                res.clearCookie("accessToken");
                return res.status(401).json({ message: "invalid token" });
            }
            const userId = decodedAccessToken.userId;


            const { deviceId } = req.body;
            const validationResult = validateData(deviceId, ValidationDatatype.ID);
            if (!validationResult.success) {
                return res.status(400).json({ message: "invalid device id" });
            }

            const numDeleted = await Device.destroy({
                where: {
                    id: deviceId,
                    userId: userId,
                }
            });

            return res.status(200).json({ numDeleted: numDeleted, message: "device removed successfully" });
        }
        catch (e) {
            return res.status(500).json({ message: "removeDevice: something went wrong! unknown state" });
        }
    }
);

app.post(
    "/api/user/device/rename",
    async (req: Request, res: Response) => {
        try {
            const accessToken = req.cookies.accessToken;
            if (!accessToken) {
                return res.status(400).json({ message: "no accessToken" });
            }
            let decodedAccessToken: IUserTokenPayload;
            try {
                decodedAccessToken = jwt.verify(accessToken, SECRETS.JWT_SECRET || randomBytes(10).toString()) as IUserTokenPayload;
            }
            catch (e) {
                res.clearCookie("accessToken");
                return res.status(401).json({ message: "invalid token" });
            }
            const userId = decodedAccessToken.userId;


            const { deviceId, newName } = req.body;
            const validationResult = validateDataMultiple([
                [deviceId, ValidationDatatype.ID],
                [newName, ValidationDatatype.DEVICENAME]
            ]);
            if (!validationResult.success) {
                return res.status(400).json({ message: "invalid parameter " + validationResult.message });
            }
            const numUpdated = await Device.update(
                { name: newName },
                {
                    where: {
                        id: deviceId,
                        userId: userId,
                    }
                }
            );

            return res.status(200).json({ numUpdated: numUpdated, message: "device renamed successfully" });
        }
        catch (e) {
            return res.status(500).json({ message: "renameDevice: something went wrong! unknown state" });
        }
    }
);

app.post(
    "/api/user/device/token",
    async (req: Request, res: Response) => {
        try {
            const accessToken = req.cookies.accessToken;
            if (!accessToken) {
                return res.status(400).json({ message: "no accessToken" });
            }
            let decodedAccessToken: IUserTokenPayload;
            try {
                decodedAccessToken = jwt.verify(accessToken, SECRETS.JWT_SECRET || randomBytes(10).toString()) as IUserTokenPayload;
            }
            catch (e) {
                res.clearCookie("accessToken");
                return res.status(401).json({ message: "invalid token" });
            }
            const userId = decodedAccessToken.userId;


            const { deviceId } = req.body;
            const validationResult = validateData(deviceId, ValidationDatatype.ID);
            if (!validationResult.success) {
                return res.status(400).json({ message: "invalid device id" });
            }

            const rows = await Device.findAll({
                where: {
                    id: deviceId,
                    userId: userId
                }
            });

            if (rows.length > 1) {
                throw Error("multiple devices found. Contact admin");
            }

            if (rows.length === 0) {
                return res.status(400).json({ message: "Device not found or does not belong to you" });
            }

            const payload: IDeviceTokenPayload = {
                deviceId: parseInt(deviceId),
                userId: userId
            };

            const deviceToken = jwt.sign(
                payload,
                SECRETS.DEVICE_JWT_SECRET || randomBytes(10).toString()
            );

            return res.status(200).json({ deviceToken: deviceToken, message: "device token generated successfully" });
        }
        catch (e) {
            return res.status(500).json({ message: "generateToken: something went wrong! unknown state" });
        }
    }
);



app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname + "./../../client/dist/index.html"));
});



app.listen(
    SECRETS.SERVER_PORT!,
    () => {
        console.log("Gardenif server ready at port: " + SECRETS.SERVER_PORT);
    }
);
