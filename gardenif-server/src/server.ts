import dotenv from "dotenv";
import path from "path";
import express, { Express } from "express";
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

const socketMap = new Map();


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
                        if (device.length != 1) {
                            throw new Error("multiple/no users per device");
                        }
                        user = device[0].user;
                        conn.release();
                    }
                    catch (err) {
                        console.log(err);
                        socket.close();
                        return;
                    }
                    const type: string = msgParts[2];
                    switch (type) {
                        case "update":
                            const timestamp: number = parseInt(msgParts[3]);
                            const pump: number = parseInt(msgParts[4]);
                            const soilMoisture: number = parseFloat(msgParts[5]);
                            const waterLevel: number = parseFloat(msgParts[6]);
                            const temperature: number = parseFloat(msgParts[7]);
                            const relativeHumidity: number = parseFloat(msgParts[8]);

                            //save to database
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
                            break;
                        default:
                            break;
                    }
                }
                else{
                    socket.close();
                }
            }
        );
    }
);




const app: Express = express();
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
