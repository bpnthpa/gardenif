

export default function Page() {
    async function signinUser(formData: FormData) {
        'use server'
        const rawFormData = {
            email: formData.get('email'),
            password: formData.get('password'),
        }


    }

    return (
        <>
            <form action={signinUser}>
                <label>Email:
                    <input name="email" type="email" required/>
                </label>
                <label>password:
                    <input name="password" type="password" required/>
                </label>
                <button type="submit">Sign in </button>
            </form>
            <text>Not registered? </text>
            <a href={"/signup"} >Sign up</a>
        </>
    )
}