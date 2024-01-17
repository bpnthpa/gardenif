import WebSocket from "ws";
import pool from "./database";
import dotenv from "dotenv";

dotenv.config();

export const wsServer = new WebSocket.Server(
    { port: parseInt(process.env.WS_PORT || "") },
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


