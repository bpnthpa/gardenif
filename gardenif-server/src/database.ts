import mariadb from "mariadb";
import { IDeviceData, IDevicesTableData, IQueryResult, createQueryResult } from "./interfaces/database";
import { IVerificationResult, createVerificationResult } from "./interfaces/utilities";

import dotenv from "dotenv";
dotenv.config();

export const pool = mariadb.createPool({
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || ""),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE
});

export async function verifyDeviceIdExists(id: string): Promise<IVerificationResult> {
    let conn;

    //get connection
    try {
        conn = await pool.getConnection();
    }
    catch (e) {
        return createVerificationResult(false, "getConnection failed");
    }

    //query database
    let device;
    try {
        device = await conn.query(
            "SELECT * from devices where id = (?);",
            [id]
        );
    }
    catch (e) {
        conn.release();
        return createVerificationResult(false, "get devices query failed");
    }

    //release connetion
    await conn.release();//.catch(e => { return createVerificationResult(false, "connection release failed") });

    //verify only one device found
    if (device.length == 0) {
        return createVerificationResult(false, "device not found");
    }
    if (device.length > 1) {
        return createVerificationResult(false, "database error: multiple devices found");
    }

    return createVerificationResult(true, "device found, id verified", device);
}

export async function verifyUserIdExists(id: string): Promise<IVerificationResult> {
    let conn;

    //get connection
    try {
        conn = await pool.getConnection();
    }
    catch (e) {
        return createVerificationResult(false, "getConnection failed");
    }

    //query database
    let user;
    try {
        user = await conn.query(
            "SELECT * from users where id = (?);",
            [id]
        );
    }
    catch (e) {
        conn.release();
        return createVerificationResult(false, "get users query failed");
    }

    //release connetion
    await conn.release();//.catch(e => { return createVerificationResult(false, "connection release failed") });

    //verify only one device found
    if (user.length == 0) {
        return createVerificationResult(false, "user not found");
    }
    if (user.length > 1) {
        return createVerificationResult(false, "database error: multiple users found");
    }

    return createVerificationResult(true, "user found, id verified");
}

export async function verifyDeviceBelongsToUser(did: string, uid: string): Promise<IVerificationResult> {
    const deviceIdVerificationResult = await verifyDeviceIdExists(did);

    if (deviceIdVerificationResult.result === false) return deviceIdVerificationResult;

    if (!deviceIdVerificationResult.rows) return createVerificationResult(false, "database error: empty row");

    if ((deviceIdVerificationResult.rows[0] as IDevicesTableData).user !== uid) return createVerificationResult(false, "device does not belong to user");

    return createVerificationResult(true, "device belongs to user");
}




export async function insertDeviceData(deviceData: IDeviceData): Promise<IQueryResult> {
    let conn;

    //get connection
    try {
        conn = await pool.getConnection();
    }
    catch (e) {
        return createQueryResult(false, "getConnection failed");
    }

    await conn.query(
        "INSERT INTO devicedata VALUES (UUID(),?,?,?,?,?,?,?);",
        Object.values(deviceData)
    ).catch(e => { return createQueryResult(false, "insert device data query failed") });

    await conn.release();//.catch(e => { return createVerificationResult(false, "connection release failed") });

    return createQueryResult(true, "inserted successfully");
}
