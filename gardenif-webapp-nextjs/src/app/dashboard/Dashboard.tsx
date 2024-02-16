export default function Dashboard(props: { userId: string }) {
    return (
        <>
            Welcome
            {` ${props.userId}`}
        </>
    )
}