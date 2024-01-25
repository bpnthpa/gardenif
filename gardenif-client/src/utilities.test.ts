const utilities = require("./utilities");

test("cookie parsing ", () => expect(utilities.stringToKeyValuePair("test1=Hello; SameSite=None; Secure", ";", "=")).toMatchObject({
    test1: "Hello",
    SameSite: "None",
    Secure: undefined
}));
