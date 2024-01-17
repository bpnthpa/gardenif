import dotenv from "dotenv";
import path from "path";
import express, { Express, Request, Response } from "express";
import WebSocket from "ws";
import mariadb from "mariadb";

dotenv.config();

const pool = mariadb.createPool({
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || ""),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE
});





const wsServer = new WebSocket.Server(
    { port: 8080 },
    function (): void {
        console.log("Gardenif websocket server ready");
    }
);

const deviceMonitoringSocketMap = new Map<WebSocket, string>();

wsServer.on(
    "connection",
    (socket: WebSocket) => {
        socket.on(
            "message",
            async (inMsg: string) => {
                console.log(inMsg.toString());
                const msgParts: string[] = inMsg.toString().split("_");
                const from: string = msgParts[0];
                const id: string = msgParts[1];
                const type: string = msgParts[2];
                if (from === "device") {
                    //verify id else close connection, also obtain client id
                    let conn;
                    let user;
                    try {
                        conn = await pool.getConnection();
                        const device = await conn.query(
                            "SELECT * from devices where id = (?);",
                            [id]
                        );
                        console.log(JSON.stringify(device));
                        if (device.length == 0) {
                            throw new Error("device not found");
                        }
                        else if (device.length > 1) {
                            throw new Error("database error: multiple device found");
                        }
                        else;
                        user = device[0].user;
                        conn.release();
                    }
                    catch (err) {
                        console.log(err);
                        socket.close();
                        return;
                    }
                    switch (type) {
                        case "update":
                            const timestamp: number = parseInt(msgParts[3]);
                            const pump: number = parseInt(msgParts[4]);
                            const soilMoisture: number = parseFloat(msgParts[5]);
                            const waterLevel: number = parseFloat(msgParts[6]);
                            const temperature: number = parseFloat(msgParts[7]);
                            const relativeHumidity: number = parseFloat(msgParts[8]);
                            //validate values
                            try {
                                conn = await pool.getConnection();
                                await conn.query(
                                    "INSERT INTO devicedata VALUES (UUID(),?,?,?,?,?,?,?);",
                                    [
                                        id, //device id
                                        timestamp,
                                        pump,
                                        soilMoisture,
                                        waterLevel,
                                        temperature,
                                        relativeHumidity
                                    ]
                                );
                                conn.release();
                            }
                            catch (err) {
                                console.log(err);
                            }
                            //if client connected through ws, send client new data
                            Array
                                .from(deviceMonitoringSocketMap.entries())
                                .filter((entry) => entry[1] === id)
                                .forEach((entry) => entry[0].send(inMsg.toString()));
                            break;
                        default:
                            break;
                    }
                }
                else if (from === "user") {
                    switch (type) {
                        case "auth":
                            //validate accessToken
                            //check device id exists
                            //set as device monitoring socket
                            deviceMonitoringSocketMap.set(socket, id);
                            break;
                        default:
                            break;
                    }
                }
                else {
                    console.log("unrecognized message");
                    socket.close();
                }
            }
        );
    }
);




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

app.listen(
    80,
    () => {
        console.log("Gardenif server ready");
    }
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

app.post(
    "/device/monitor",
    async (inRequest: Request, inResponse: Response) => {
        try {
            //validate tokens
            //check device exists
            //register as monitoring 
        }
        catch (err) {

        }
    }
);

