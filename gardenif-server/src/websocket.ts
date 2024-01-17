import WebSocket from "ws";
import dotenv from "dotenv";
import { insertDeviceData, pool, verifyDeviceIdExists } from "./database";
import { verifyParameters } from "./utilities";
import { createDeviceData } from "./interfaces/database";
import { createParameterToVerify } from "./interfaces/utilities";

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
                //console.log(inMsg.toString());

                const msgParts: string[] = inMsg.toString().split("_");
                const from: string = msgParts[0];
                const id: string = msgParts[1];
                const type: string = msgParts[2];
                if (!verifyParameters([
                    createParameterToVerify(from, "string"),
                    createParameterToVerify(id, "uuid"),
                    createParameterToVerify(type, "string"),
                ])) {
                    socket.send("invalid parameters");
                    return;
                }
                if (from === "device") {
                    //verify id else close connection, also obtain client id
                    const deviceVerification = await verifyDeviceIdExists(id);
                    if (deviceVerification.result === false) {
                        socket.send("error: " + deviceVerification.message);
                        socket.close();
                        return;
                    }
                    switch (type) {
                        case "update":
                            if (!verifyParameters([
                                createParameterToVerify(msgParts[3], "number"),
                                createParameterToVerify(msgParts[4], "number"),
                                createParameterToVerify(msgParts[5], "number"),
                                createParameterToVerify(msgParts[6], "number"),
                                createParameterToVerify(msgParts[7], "number"),
                                createParameterToVerify(msgParts[8], "number"),
                            ])) {
                                socket.send("invalid parameters");
                                return;
                            }

                            const timestamp: number = parseInt(msgParts[3]);
                            const pump: number = parseInt(msgParts[4]);
                            const soilMoisture: number = parseFloat(msgParts[5]);
                            const waterLevel: number = parseFloat(msgParts[6]);
                            const temperature: number = parseFloat(msgParts[7]);
                            const relativeHumidity: number = parseFloat(msgParts[8]);

                            const dataInsertion = await insertDeviceData(createDeviceData(id, timestamp, pump, soilMoisture, waterLevel, temperature, relativeHumidity));
                            if (dataInsertion.result === false) {
                                socket.send("error: " + dataInsertion.message);
                                socket.close();
                                return;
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
                            if (!verifyParameters([
                                createParameterToVerify(msgParts[3], "string")
                            ])) {
                                socket.send("invalid parameters");
                                return;
                            }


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


