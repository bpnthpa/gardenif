export interface IVerificationResult {
    result: boolean,
    message: string
}

export function createVerificationResult(result: boolean, message: string): IVerificationResult {
    return { result, message } as IVerificationResult;
}






export interface IQueryResult {
    result: boolean,
    message: string
}

export function createQueryResult(result: boolean, message: string) {
    return { result, message } as IQueryResult;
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





