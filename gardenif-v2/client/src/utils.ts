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



interface IResult {
    success: boolean,
    message: string,
    data?: unknown
}
function createResult(success: boolean, message: string, data?: unknown): IResult {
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



export async function postData(url: string, data: unknown): Promise<IResult> {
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
export async function actionSigninUser(email: string, password: string): Promise<IResult> {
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
        const body: IResult = await response.json();
        return createResult(response.ok, body.message, body.data);
    } catch (e) {
        return createResult(false, "actionSignUpUser:something went wrong!");
    }
}

export async function actionGetUser() {
    try {
        const postResult = await postData("/api/user", {});
        if (!postResult.success) {
            return postResult;
        }
        const response = postResult.data as Response;
        const body: IResult = await response.json();
        return createResult(response.ok, body.message, body.data);
    } catch (e) {
        return createResult(false, "actionGetUser:something went wrong!");
    }
}


