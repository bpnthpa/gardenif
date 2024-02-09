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
        console.log("Gardenif websocket server ready at port: ",process.env.WS_PORT );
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
                const token: string = msgParts[1];
                const type: string = msgParts[2];
                if (!verifyParameters([
                    createParameterToVerify(from, "string"),
                    createParameterToVerify(token, "string"),
                    createParameterToVerify(type, "string"),
                ])) {
                    socket.send("invalid parameters");
                    //socket.close()
                    return;
                }
                if (from === "device") {

                    //validate accessToken
                    const authorizationResult = await authorizeUsingAccessToken(token);

                    if (!authorizationResult.success) {
                        socket.send("could not authorize : " + authorizationResult.message);
                        socket.close();
                        return;
                    }

                    const did = authorizationResult.id!;
                    //verify device exists
                    const deviceVerification = await verifyDeviceIdExists(did);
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
                             * device;<deviceAccessToken>;update;<unixtime>;<pump>;<soilmoisture>;<waterlevel>;<temperature>;<humidity>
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

                            const unixtime: number = parseInt(msgParts[3]);
                            const pump: number = parseInt(msgParts[4]);
                            const soilMoisture: number = parseFloat(msgParts[5]);
                            const waterLevel: number = parseFloat(msgParts[6]);
                            const temperature: number = parseFloat(msgParts[7]);
                            const relativeHumidity: number = parseFloat(msgParts[8]);

                            /** disable data save*/
                            /*const dataInsertion = await insertDeviceData(createDeviceData(did, unixtime, pump, soilMoisture, waterLevel, temperature, relativeHumidity));
                            if (dataInsertion.error || !dataInsertion.success) {
                                socket.send("error: " + dataInsertion.message);
                                //return;
                            }*/

                            //if client connected through ws, send client new data
                            Array
                                .from(deviceMonitoringSocketMap.entries())
                                .filter((entry) => entry[1] === did)
                                .forEach((entry) => entry[0].send(msgParts.slice(2).join(';')));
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
                             * Expected websocket message format:                             * 
                             * user;<accessToken>;monitor;<deviceId>
                             **/
                            //validate accessToken
                            const authorizationResult = await authorizeUsingAccessToken(token);

                            if (!authorizationResult.success) {
                                socket.send("could not authorize : " + authorizationResult.message);
                                socket.close();
                                return;
                            }

                            if (!verifyParameter(createParameterToVerify(msgParts[3], "string"))) {

                                socket.send("invalid parameters: deviceId");
                                return;
                            }

                            const uid = authorizationResult.id!;
                            const did = msgParts[3];

                            //verify device belongs to user
                            const deviceBelongsToUserVerificationResult = await verifyDeviceBelongsToUser(did, uid);
                            if (deviceBelongsToUserVerificationResult.result === false) {
                                socket.send(deviceBelongsToUserVerificationResult.message);
                                socket.close();
                                return;
                            }

                            //set as device monitoring socket
                            deviceMonitoringSocketMap.set(socket, did);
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


