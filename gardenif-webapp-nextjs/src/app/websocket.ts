import { WebSocketServer } from "ws";

/**
 * Requirements:
 * open an websocket port
 * auth device on first message, then recieve data and send to monitoring clients
 * 
 */


const wsServer = new WebSocketServer({
    port: parseInt(process.env.WS_PORT || "")
})

