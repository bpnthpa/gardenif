import cookieParser from "cookie-parser";
import express, { Request, Response } from "express";
import helmet from "helmet";
import nocache from "nocache";
import path from "path";
import bcrypt from "bcrypt";
import jwt, { JwtPayload } from "jsonwebtoken";
import { ValidationDatatype, validateDataMultiple, CRYPTO } from "./utils";
import validator from "validator";
import { Device, User } from "./database";
import { randomBytes } from "crypto";
import { getConnectedDeviceList } from "./websocket";

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(helmet());
app.use(nocache());

app.use(
    "/",
    express.static(
        path.join(
            __dirname,
            "../../client/build"
        )
    )
);

app.post(
    "/api/user/register",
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

            return res.status(200).json(
                {
                    id: user.id,
                    message: "signed up successfully!"
                });
        }
        catch (e) {
            console.error("err: ", e);
            return res.status(500).json({ message: "signup: something went wrong" });
        }
    }
);

interface IUserTokenPayload extends JwtPayload {
    userId: number
}

app.post(
    "/api/signin",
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
            const accessToken = jwt.sign(payload, process.env.JWT_SECRET || randomBytes(10).toString(), { expiresIn: process.env.JWT_EXPIRY || 0 });
            res.cookie("accessToken", accessToken, { sameSite: "strict" });

            return res.status(200).json({ accessToken: accessToken, message: "signed in successfully!" });
        }
        catch (e) {
            return res.status(500).json({ message: "signIn: something went wrong" });
        }
    }
);

app.delete(
    "/api/user/signout",
    async (req: Request, res: Response) => {

        return res.status(200).clearCookie("accessToken").json({ message: "successfully signed out" });

    }
);

app.get(
    "/api/devices",
    async (req: Request, res: Response) => {
        try {

            const accessToken = req.cookies.accessToken;
            if (!accessToken) {
                return res.status(400).json({ message: "no accessToken" });
            }
            let decodedAccessToken: IUserTokenPayload;
            try {
                decodedAccessToken = jwt.verify(accessToken, process.env.JWT_SECRET || randomBytes(10).toString()) as IUserTokenPayload;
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

