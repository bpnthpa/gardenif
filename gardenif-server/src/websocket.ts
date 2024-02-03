import WebSocket from "ws";
import dotenv from "dotenv";
import { insertDeviceData, pool, verifyDeviceBelongsToUser, verifyDeviceIdExists } from "./database";
import { verifyParameter, verifyParameters } from "./utilities";
import { createDeviceData } from "./interfaces/database";
import { createParameterToVerify } from "./interfaces/utilities";
import { authorizeUsingAccessToken, decodeAccessToken } from "./auth";
import { IDecodedAccessToken } from "./interfaces/auth";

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
        //console.log(`connected sockets : ${wsServer.clients.size}`)

        socket.on(
            "message",
            async (inMsg: string) => {
                //console.log(inMsg.toString());

                const msgParts: string[] = inMsg.toString().split(";");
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
                            /**
                             * Device data format:
                             * device_deviceId_update_<unixtime>_<pump>_<soilmoisture>_<waterlevel>_<temperature>_<humidity>
                             */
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
                            if (dataInsertion.error || !dataInsertion.success) {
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
                            socket.send("unknown message type");
                            socket.close();
                            break;
                    }
                }
                else if (from === "user") {
                    switch (type) {
                        case "monitor":
                            /**
                             * Expected websocket message format:
                             * user_<deviceId>_monitor_<accessToken>
                             * 
                             **/
                            //validate accessToken
                            /**
                             * make shift workaround*
                             * accessToken contains _ which is used as array splitter
                             * so the last elements are joined again using _ as seperator
                             */
                            const authorizationResult = await authorizeUsingAccessToken(msgParts.slice(3).join('_'));

                            if (!authorizationResult.success) {
                                socket.send("could not authorize : " + authorizationResult.message);
                                socket.close();
                                return;
                            }
                            const uid = authorizationResult.id!;

                            //verify device belongs to user
                            const deviceBelongsToUserVerificationResult = await verifyDeviceBelongsToUser(id, uid);
                            if (deviceBelongsToUserVerificationResult.result === false) {
                                socket.send(deviceBelongsToUserVerificationResult.message);
                                socket.close();
                                return;
                            }

                            //set as device monitoring socket
                            deviceMonitoringSocketMap.set(socket, id);
                            break;
                        default:
                            socket.send("unrecognized message type");
                            socket.close();
                            break;
                    }
                    return;
                }
                else {
                    socket.send("unrecognized message");
                    socket.close();
                    return;
                }
                return;
            }
        );
    }
);


