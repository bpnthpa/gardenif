


export interface IQueryResult {
    error: boolean,
    success: boolean,
    message: string,
    result: any,
}

export function createQueryResult(error: boolean, success: boolean, message: string, result: Object[]) {
    return { error, success, message, result } as IQueryResult;
}

export interface IDevicesTableData {
    id: string,
    user: string
}





export interface IDeviceData {
    id: string,
    timestamp: number,
    pump: number,
    soilMoisture: number,
    waterLevel: number,
    temperature: number,
    relativeHumidity: number
}

export function createDeviceData(
    id: string,
    timestamp: number,
    pump: number,
    soilMoisture: number,
    waterLevel: number,
    temperature: number,
    relativeHumidity: number,
): IDeviceData {
    return {
        id,
        timestamp,
        pump,
        soilMoisture,
        waterLevel,
        temperature,
        relativeHumidity
    } as IDeviceData;
}


export interface IUserData {
    username: string,
    email: string,
    password: string
}

export function createUserData(
    username: string,
    email: string,
    password: string
): IUserData {
    return {
        username,
        email,
        password,
    } as IUserData;
}





export interface IValueExistsVerificationResult {
    errorOccurred: boolean
    exists: boolean,
    message: string,
    rows?: Object[]
}

export function createValueExistsVerificationResult(errorOccurred: boolean, exists: boolean, message: string, rows?: Object[]): IValueExistsVerificationResult {
    return { errorOccurred, exists, message, rows };
}

export interface UserModel {
    id: string, //uuid
    username: string, //username 
    email: string, //email normalzed
    password: string //salted hashed password
}

export interface DeviceModel {
    id: string, //device id
    user: string, //user id
    name: string
}