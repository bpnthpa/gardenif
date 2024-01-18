


export interface IQueryResult {
    result: boolean,
    message: string
}

export function createQueryResult(result: boolean, message: string) {
    return { result, message } as IQueryResult;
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





