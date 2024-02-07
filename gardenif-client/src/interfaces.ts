export enum EnumUiTypes {
    UI_SIGNIN,
    UI_SIGNUP,
    UI_DASHBOARD,
    UI_MONITOR
}

export interface ICookie extends Object {
    accessToken?: string
}

export interface IPropsSignInBox {
    setUi: (ui: EnumUiTypes) => void
}

export interface IPropsSignUpBox {
    setUi: (ui: EnumUiTypes) => void
}

export interface ISignInInfo {
    email: string,
    password: string
}

export interface ISignUpInfo extends ISignInInfo {
    username: string,
    inviteCode: string
}

export interface IDeviceInfo {
    deviceId: string,
    deviceName: string
}