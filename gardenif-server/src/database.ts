import mariadb from "mariadb";
import { IDeviceData, IQueryResult, IVerificationResult, createQueryResult, createVerificationResult } from "./interfaces/database";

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
        return createVerificationResult(false, "database error: multiple device found");
    }

    return createVerificationResult(true, "device found, id verified");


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
