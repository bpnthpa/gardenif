import { useNavigate } from "react-router-dom";

export default function Header() {
    const title = "Gardenif";
    const navigate = useNavigate();

    function handleTitleClick(event: React.MouseEvent<HTMLHeadingElement, MouseEvent>): void {
        event.preventDefault();
        console.log("clicked");
        navigate("/")
    }

    return (
        <>
            <h1 onClick={(handleTitleClick)}>{title}</h1>
        </>
    )
}