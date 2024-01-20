import mariadb from "mariadb";
import { DeviceModel, IDeviceData, IDevicesTableData, IQueryResult, IUserData, IValueExistsVerificationResult, createQueryResult, createValueExistsVerificationResult } from "./interfaces/database";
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
        return createQueryResult(true, false, "getConnection failed", []);
    }

    let result;
    try {
        result = await conn.query(
            "INSERT INTO devicedata VALUES (UUID(),?,?,?,?,?,?,?);",
            Object.values(deviceData)
        );
    }
    catch (e) {
        return createQueryResult(true, false, "insert device data query failed", []);
    }
    await conn.release();//.catch(e => { return createVerificationResult(false, "connection release failed") });

    return createQueryResult(false, true, "inserted successfully", result);

}



export async function createNewDeviceForUser(userId: string, devicename: string): Promise<IQueryResult> {
    let conn;

    //get connection
    try {
        conn = await pool.getConnection();
    }
    catch (e) {
        return createQueryResult(true, false, "getConnection failed", []);
    }

    let result;
    let duuid;
    try {
        duuid = await conn.query("SELECT UUID()").then(row => { return row[0]['UUID()'] as string });
        result = await conn.query(
            "INSERT INTO devices VALUES (?,?,?);",
            [duuid, userId, devicename]
        );
    }
    catch (e) {
        return createQueryResult(true, false, "insert device query failed", []);
    }
    await conn.release();//.catch(e => { return createVerificationResult(false, "connection release failed") });

    return createQueryResult(false, true, "inserted successfully", [{ duuid: duuid, userId: userId }]);
}




export async function getRowsWithValueInColumnOfTable(value: any, column: string, table: string): Promise<IQueryResult> {
    let conn;

    //get connection
    try {
        conn = await pool.getConnection();
    }
    catch (e) {
        return createQueryResult(true, false, "getConnection failed", []);
    }

    //query database
    let queryResult;
    try {
        queryResult = await conn.query(
            `SELECT * from ${table} where ${column} = (?);`,
            [value]
        );
    }
    catch (e) {
        conn.release();
        return createQueryResult(true, false, "select query failed", []);
    }

    //release connetion
    await conn.release();//.catch(e => { return createVerificationResult(false, "connection release failed") });
    return createQueryResult(false, true, "query executed successfully", queryResult);
}


export async function verifyValueExistsInColumnOfTable(value: any, column: string, table: string): Promise<IQueryResult> {
    let conn;

    //get connection
    try {
        conn = await pool.getConnection();
    }
    catch (e) {
        return createQueryResult(true, false, "getConnection failed", []);
    }

    //query database
    let queryResult;
    try {
        queryResult = await conn.query(
            `SELECT * from ${table} where ${column} = (?);`,
            [value]
        );
    }
    catch (e) {
        conn.release();
        return createQueryResult(true, false, "select query failed", []);
    }

    //release connetion
    await conn.release();//.catch(e => { return createVerificationResult(false, "connection release failed") });

    //verify at least one device found
    if (queryResult.length === 0) {
        return createQueryResult(false, false, "no results", []);
    }

    return createQueryResult(false, true, "results found", queryResult);
}




export async function verifyUniqueValueExistsInColumnOfTable(uniqueValue: any, column: string, table: string): Promise<IQueryResult> {

    const uniqueValueExistsResult = await verifyValueExistsInColumnOfTable(uniqueValue, column, table);
    if (uniqueValueExistsResult.result!.length > 1) uniqueValueExistsResult.success = false;

    return uniqueValueExistsResult;
}



export async function insertUser(userData: IUserData): Promise<IQueryResult> {
    let conn;

    //get connection
    try {
        conn = await pool.getConnection();
    }
    catch (e) {
        return createQueryResult(true, false, "getConnection failed", []);
    }

    let result;
    try {
        result = await conn.query(
            "INSERT INTO users VALUES (UUID(),?,?,?);",
            [userData.username, userData.email, userData.password]
        )
    }
    catch (e) {
        console.log(e);
        return createQueryResult(true, false, "insert user data query failed", []);
    }

    await conn.release();//.catch(e => { return createVerificationResult(false, "connection release failed") });

    //console.log(JSON.stringify(result, (_, v) => typeof v === 'bigint' ? v.toString() : v, 2));
    return createQueryResult(false, true, "inserted successfully", result);
}




export async function verifyUserLoginInfo(email: string, hashedPassword: string): Promise<IQueryResult> {
    let conn;

    //get connection
    try {
        conn = await pool.getConnection();
    }
    catch (e) {
        return createQueryResult(true, false, "getConnection failed", []);
    }

    //query database
    let queryResult;
    try {
        queryResult = await conn.query(
            `SELECT * from users WHERE email = (?) AND password = (?) ;`,
            [email, hashedPassword]
        );
    }
    catch (e) {
        conn.release();
        return createQueryResult(true, false, "select query failed", []);
    }

    //release connetion
    await conn.release();//.catch(e => { return createVerificationResult(false, "connection release failed") });

    //verify only one device found
    if (queryResult.length == 0) {
        return createQueryResult(false, false, "no results", []);
    }

    return createQueryResult(false, true, "results found", queryResult);
}

export async function queryDatabase(query: string, values?: any[]): Promise<IQueryResult> {
    let conn;

    //get connection
    try {
        conn = await pool.getConnection();
    }
    catch (e) {
        return createQueryResult(true, false, "getConnection failed", []);
    }

    //query database
    let queryResult;
    try {
        queryResult = await conn.query(
            query,
            values
        );
    }
    catch (e) {
        console.log((e as Error).message);
        conn.release();
        return createQueryResult(true, false, "query failed", []);
    }

    //release connection
    try {
        await conn.release();
    }
    catch (e) {
        return createQueryResult(true, true, "connection release failed", []);
    }

    return createQueryResult(false, true, "results found", queryResult);
}