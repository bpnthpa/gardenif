'use server'
import { randomBytes } from "crypto";
import { WebSocket, WebSocketServer } from "ws";
import jwt, { JwtPayload } from "jsonwebtoken";
import validator from "validator";
import { validateDataMultiple, ValidationDatatype } from "./utils/helpers";

/**
 * Requirements:
 * open an websocket port
 * auth device on first message, then recieve data and send to monitoring clients
 * 
 */



enum WebsocketClientType {
    UNKNOWN,
    DEVICE,
    USER
}




interface ISocketInfo {
    isAuthorized: boolean,
    autoCloseTimer?: NodeJS.Timeout,
    client: WebsocketClientType,
    userId?: number,
    deviceId?: number,
}

type ISocketInfoMap = Map<WebSocket, ISocketInfo>;

const socketInfoMap = new Map<WebSocket, ISocketInfo>();

function getConnectedDeviceList() {
    return Array.from(socketInfoMap.values()).map(socketInfo => socketInfo.deviceId).filter(v => v);
}


function getDeviceMonitoringSocketList(deviceId: number) {
    const sockets: WebSocket[] = [];
    socketInfoMap.forEach((socketInfo, socket) => {
        if (socketInfo.client === WebsocketClientType.USER && socketInfo.deviceId === deviceId) {
            sockets.push(socket);
        }
    })
    return sockets;
}

function cleanupAndCloseSocket(socket: WebSocket, message?: string) {
    clearTimeout(socketInfoMap.get(socket)?.autoCloseTimer);
    socketInfoMap.delete(socket);
    if (message) {
        socket.send(message);
    }
    socket.close();
}

function socketTimeoutCallback(socket: WebSocket) {
    cleanupAndCloseSocket(socket);
}

interface IUserTokenPayload extends JwtPayload {
    payload: string
}

interface IDeviceTokenPayload extends JwtPayload {
    payload: {
        id: string,
        userId: string
    }
}

const wsServer = new WebSocketServer(
    {
        port: 3080,
    }
    , () => {
        console.log("websocket ready")
    }
)

wsServer.on(
    "connection",
    (socket: WebSocket) => {
        socketInfoMap.set(socket, {
            isAuthorized: false,
            client: WebsocketClientType.UNKNOWN,
            autoCloseTimer: setTimeout(() => { socketTimeoutCallback(socket) }, 30 * 1000),
        });
        socket.send("Please authorize:");
        socket.on(
            "message",
            async (inMsg) => {
                const socketInfo = socketInfoMap.get(socket);
                if (!socketInfo) {
                    socket.send("unknown socket");
                    socket.close();
                    return;
                }
                const msgParts: string[] = inMsg.toString().split(";");

                if (!socketInfo.isAuthorized) {
                    const from: string = msgParts[0];
                    const type: string = msgParts[1];
                    const token: string = msgParts[2];

                    if (!from || !type || !token) {
                        cleanupAndCloseSocket(socket, "empty parameters");
                        return;
                    }

                    //unauthorized and first message is not auth type
                    if (type !== "auth") {
                        cleanupAndCloseSocket(socket, "Need to authorize first");
                        return;
                    }
                    //first message is auth
                    if (from === "device") {
                        // first auth message from device

                        //authorize device token
                        let decodedToken;
                        try {
                            decodedToken = jwt.verify(token, process.env.DEVICE_JWT_SECRET || randomBytes(10).toString()) as IDeviceTokenPayload;
                        }
                        catch (e) {
                            cleanupAndCloseSocket(socket, "could not verify device token");
                            return;
                        }
                        if (!decodedToken.payload || !decodedToken.payload.id || !decodedToken.payload.userId) {
                            cleanupAndCloseSocket(socket, "not a device token");
                            return;
                        }

                        const { id, userId } = decodedToken.payload;

                        const validationResult = await validateDataMultiple([
                            [id, ValidationDatatype.ID],
                            [userId, ValidationDatatype.ID]
                        ]);

                        if (!validationResult.success) {
                            cleanupAndCloseSocket(socket, "invalid payload data");
                            return;
                        }

                        /*
                        const rows = await Device.findAll({
                            where: {
                                id: id,
                                userId: userId
                            }
                        });
 
                        if (rows.length > 1) {
                            cleanupAndCloseSocket(socket, "multiple devices found. Contact admin!");
                            return;
                        }
 
                        if (rows.length == 0) {
                            cleanupAndCloseSocket(socket, "no device found!");
                            return;
                        }
                        */

                        //device authorized
                        clearTimeout(socketInfo.autoCloseTimer);
                        socketInfo.client = WebsocketClientType.DEVICE;
                        socketInfo.deviceId = parseInt(id);
                        socketInfo.userId = parseInt(userId);
                        socketInfo.isAuthorized = true;
                        socketInfo.autoCloseTimer = setTimeout(() => socketTimeoutCallback(socket), 1 * 60 * 1000);
                        socket.send("authorized");
                        return;
                    }
                    // first auth message from user
                    if (from === "user") {
                        // first auth message from user

                        //authorize user token
                        let decodedToken;
                        try {
                            decodedToken = jwt.verify(token, process.env.JWT_SECRET || randomBytes(10).toString()) as IUserTokenPayload;
                        }
                        catch (e) {
                            cleanupAndCloseSocket(socket, "could not verify user token");
                            return;
                        }
                        if (!decodedToken.payload) {
                            cleanupAndCloseSocket(socket, "not a user token");
                            return;
                        }

                        const userId = parseInt(decodedToken.payload);

                        const validationResult = await validateDataMultiple([
                            [userId, ValidationDatatype.ID]
                        ]);
                        if (!validationResult.success) {
                            cleanupAndCloseSocket(socket, "invalid payload data");
                            return;
                        }

                        //user authorized
                        clearTimeout(socketInfo.autoCloseTimer);
                        socketInfo.client = WebsocketClientType.USER;
                        socketInfo.userId = userId;
                        socketInfo.isAuthorized = true;
                        socketInfo.autoCloseTimer = setTimeout(() => socketTimeoutCallback(socket), 1 * 60 * 1000);
                        socket.send("authorized");
                        return;
                    }

                    cleanupAndCloseSocket(socket, "unknown client type");
                    return;
                }


                //socket already authorized
                const type = msgParts[0];
                if (type === "monitor") {
                    if (socketInfo.client !== WebsocketClientType.USER) {
                        cleanupAndCloseSocket(socket, "unknown user command");
                        return;
                    }
                    const deviceIdString = msgParts[1];
                    if (!deviceIdString) {
                        cleanupAndCloseSocket(socket, "empty parameter");
                        return;
                    }
                    if (!validator.isInt(deviceIdString)) {
                        cleanupAndCloseSocket(socket, "invalid deviceId");
                        return;
                    }
                    socketInfo.deviceId = parseInt(deviceIdString);
                    clearTimeout(socketInfo.autoCloseTimer);
                    socketInfo.autoCloseTimer = undefined;
                    socket.send('registered for monitoring');
                    return;
                }
                else if (type === "sensorData") {
                    if (socketInfo.client !== WebsocketClientType.DEVICE) {
                        cleanupAndCloseSocket(socket, "unknown device command");
                        return;
                    }
                    const deviceId = socketInfo.deviceId;
                    if (!deviceId)
                        return cleanupAndCloseSocket(socket, 'deviceId was not set!');
                    if (!validateDataMultiple([
                        [msgParts[1], ValidationDatatype.NUMBER], // unixtime
                        [msgParts[2], ValidationDatatype.NUMBER], // pump
                        [msgParts[3], ValidationDatatype.NUMBER], // soilMoisture
                        [msgParts[4], ValidationDatatype.NUMBER], // waterLevel
                        [msgParts[5], ValidationDatatype.NUMBER], // temperature
                        [msgParts[6], ValidationDatatype.NUMBER], // relativeHumidity
                    ])) {
                        socket.send("invalid data format found");
                        getDeviceMonitoringSocketList(deviceId).forEach(socket => socket.send("error;invalid data format;" + inMsg.toString()));
                        return;
                    }
                    socket.send("ACK;" + inMsg.toString());
                    socketInfo.autoCloseTimer?.refresh();
                    getDeviceMonitoringSocketList(deviceId).forEach(socket => socket.send(inMsg.toString()));
                    return;
                }
                else {
                    cleanupAndCloseSocket(socket, "unknown command");
                    return;
                }
            }
        )
    }
);


/*needed else the websocket reinitialized every time?*/
export { getConnectedDeviceList };