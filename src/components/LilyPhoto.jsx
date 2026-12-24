import { useState } from "react";
import FlowerAnimation from "./FlowerAnimation.jsx";

export const lilyPhotos = [
    "/photos/us in oxford.jpg",
    "/photos/us in traditional.jpg",
];

export const firstPageFlowers = [
    {
        src: "/photos/us in oxford.jpg",
        alt: "Ussssss straight out of movies<3",
        caption: "Ussssss straight out of movies<3",
        tilt: "-rotate-3",
        tape: "tape",
    },
    {
        src: "/photos/us in traditional.jpg",
        alt: "Ussssss in traditional dress<3",
        caption: "Ussssss in traditional dress<3",
        tilt: "rotate-2",
        tape: "tape-creme",
    },
    {
        src: "/photos/cutuuu usss.jpg",
        alt: "cutuuu ussss",
        caption: "Cutuuu Ussssss<3",
        tilt: "rotate-2",
        tape: "tape-creme",
    },
    {
        src: "/photos/cutuuu usss1.jpg",
        alt: "Ussssss ",
        caption: "Amar bouuu taaaa<3",
        tilt: "rotate-2",
        tape: "tape-creme",
    },
];

export default function LilyPhoto({
    n = 0,
    src,
    alt = "Our photo",
    className = "",
    size = 200,
    eager = false,
}) {
    const [failed, setFailed] = useState(false);
    const resolvedSrc = src || lilyPhotos[n % lilyPhotos.length];

    if (failed) {
        return <FlowerAnimation size={size} />;
    }

    return (
        <img
            src={resolvedSrc}
            alt={alt}
            onError={() => setFailed(true)}
            className={className}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
        />
    );
}
