// TextFileViewer.tsx
import { useEffect, useState } from "react";

interface TextFileViewerProps {
    url: string;
}

export default function TextFileViewer({ url }: TextFileViewerProps) {
    const [textContent, setTextContent] = useState<string>("Loading...");

    useEffect(() => {
        fetch(url)
            .then(res => res.text())
            .then(data => setTextContent(data))
            .catch((error) => {
                setTextContent("Failed to load file.")
                console.log(error, "errorerrorerror")
            });
    }, [url]);

    return (
        <div style={{ maxHeight: "600px", overflowY: "auto", padding: "1rem", backgroundColor: "#f5f5f5", borderRadius: "8px" }}>
            <pre style={{ whiteSpace: "pre-wrap", wordWrap: "break-word" }}>{textContent}</pre>
        </div>
    );
}