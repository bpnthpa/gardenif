import { IUserData } from "../../common/commonInterfaces";

export const PATTERNS = {
    username: {
        regex: "^[A-Za-z][A-Za-z0-9_]{7,19}$",
        title: "8 to 20 characters, starting with letter, can contain _",
    },
    password: {
        regex: "(?=.*\\d)(?=.*[a-z])(?=.*[A-Z]).{8,}",
        title: "Must contain at least one  number and one uppercase and lowercase letter, and at least 8 or more characters"
    },
    devicename: {
        regex: "^[A-Za-z][A-Za-z0-9_]{0,19}$",
        title: "1 to 20 characters, starting with letter, can contain _",
    },
};



interface IResult<T> {
    success: boolean,
    message: string,
    data?: T
}
function createResult<T>(success: boolean, message: string, data?: T): IResult<T> {
    return { success, message, data };
}

interface IParsedCookie {
    accessToken?: string
}

export function stringToKeyValuePair(s: string, firstSeperator: string, secondSeperator: string): IParsedCookie {
    return Object.fromEntries(s.split(firstSeperator).map(keqv => keqv.trim().split(secondSeperator)));
}

export function parsedCookie(): IParsedCookie {
    return stringToKeyValuePair(document.cookie, ";", "=");
}



export async function postData(url: string, data: unknown): Promise<IResult<Response>> {
    try {
        const response = await fetch(url,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            }
        );
        return createResult(true, "", response);
    } catch (e) {
        return createResult(false, "postData:something went wrong!");
    }
}

export async function actionSignInUser(email: string, password: string): Promise<IResult> {
    try {
        const postResult = await postData("/api/user/signin", { email, password });
        if (!postResult.success) {
            return postResult;
        }

        const response = postResult.data as Response;
        const body: IResult = await response.json();
        return createResult(response.ok, body.message, body.data);
    } catch (e) {
        return createResult(false, "actionSigninUser:something went wrong!");
    }
}

export async function actionSignUpUser(username: string, email: string, password: string, inviteCode: string): Promise<IResult> {
    try {
        const postResult = await postData("/api/user/signup", { username, email, password, inviteCode });
        if (!postResult.success) {
            return postResult;
        }
        const response = postResult.data as Response;
        const body: IResult<IUserData> = await response.json();
        return createResult(response.ok, body.message, body.data);
    } catch (e) {
        return createResult(false, "actionSignUpUser:something went wrong!");
    }
}

export async function actionSignOutUser() {
    try {
        const postResult = await postData("/api/user/signout", {});
        if (!postResult.success) {
            return postResult;
        }
        const response = postResult.data as Response;
        const body = await response.json();
        return createResult(response.ok, body.message, body.data);
    } catch (e) {
        return createResult(false, "actionSignOutUser:something went wrong!");
    }
}


export async function actionGetUser(): Promise<IResult<IUserData>> {
    try {
        const postResult = await postData("/api/user", {});
        if (!postResult.success) {
            return postResult;
        }
        const response = postResult.data as Response;
        const body = await response.json();
        return createResult(response.ok, body.message, body.data);
    } catch (e) {
        return createResult(false, "actionGetUser:something went wrong!");
    }
}


export async function actionGetDevices() {
    try {
        const postResult = await postData("/api/user/devices", {});
        if (!postResult.success) {
            return postResult;
        }
        const response = postResult.data as Response;
        const body = await response.json();
        return createResult(response.ok, body.message, body.data);
    } catch (e) {
        return createResult(false, "actionGetDevices:something went wrong!");
    }
}

export async function actionAddDevice(newDevicename: string) {
    try {
        const postResult = await postData("/api/user/device/add", { name: newDevicename });
        if (!postResult.success) {
            return postResult;
        }
        const response = postResult.data as Response;
        const body = await response.json();
        return createResult(response.ok, body.message, body.data);
    } catch (e) {
        return createResult(false, "actionAddDevice:something went wrong!");
    }
}

export async function actionRenameDevice(deviceId: string, newName: string) {
    try {
        const postResult = await postData("/api/user/device/rename", { deviceId: deviceId, newName });
        if (!postResult.success) {
            return postResult;
        }
        const response = postResult.data as Response;
        const body = await response.json();
        return createResult(response.ok, body.message, body.data);
    } catch (e) {
        return createResult(false, "actionRenameDevice:something went wrong!");
    }
}

export async function actionRemoveDevice(deviceId: string) {
    try {
        const postResult = await postData("/api/user/device/remove", { deviceId: deviceId });
        if (!postResult.success) {
            return postResult;
        }
        const response = postResult.data as Response;
        const body = await response.json();
        return createResult(response.ok, body.message, body.data);
    } catch (e) {
        return createResult(false, "actionRemoveDevice:something went wrong!");
    }
}

export async function actionGenerateDeviceToken(deviceId: string) {
    try {
        const postResult = await postData("/api/user/device/token", { deviceId: deviceId });
        if (!postResult.success) {
            return postResult;
        }
        const response = postResult.data as Response;
        const body = await response.json();
        return createResult(response.ok, body.message, body);
    } catch (e) {
        return createResult(false, "actionGenerateDeviceToken:something went wrong!");
    }
}

