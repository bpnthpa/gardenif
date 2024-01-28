import { stringToKeyValuePair } from "./utilities";

test("cookie parsing", () => expect(stringToKeyValuePair("test1=Hello; SameSite=None; Secure", ";", "=")).toMatchObject({
    test1: "Hello",
    SameSite: "None",
    Secure: undefined
}));
