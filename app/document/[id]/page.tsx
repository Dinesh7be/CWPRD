"use client";
import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { SessionProvider } from "next-auth/react";
import Sidebar from "@/components/Sidebar";
import { marked } from "marked";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export default function DocumentPage() {
    const { id } = useParams<{ id: string }>();
    const [doc, setDoc] = useState<{ session: { title: string }; content: string } | null>(null);
    const [loading, setLoading] = useState(true);
    const [exporting, setExporting] = useState<string | null>(null);
    const [pdfPages, setPdfPages] = useState<string[]>([]);
    const hiddenRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        fetch(`/api/documents/${id}`)
            .then((r) => {
                if (!r.ok) throw new Error(`${r.status}`);
                return r.json();
            })
            .then((data) => {
                setDoc(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setLoading(false);
            });
    }, [id]);

    // BACKGROUND A4 MEASUREMENT LOGIC (Pure PDF Fidelity - No Changes Here)
    useEffect(() => {
        if (!doc || !hiddenRef.current) return;

        const calculatePdfPages = () => {
            const container = hiddenRef.current;
            if (!container) return;

            let cleanMarkdown = doc.content;
            cleanMarkdown = cleanMarkdown.replace(/^#{1,6}([^\s#])/gm, (match, char) => match.replace(char, ' ' + char));
            cleanMarkdown = cleanMarkdown.replace(/\n(#+ )/g, "\n\n$1");

            cleanMarkdown = cleanMarkdown.replace(/^#\s*Full Requirements Document\s*/mi, "");
            cleanMarkdown = cleanMarkdown.replace(/^Full Requirements Document\s*\n={3,}\s*/mi, "");

            container.innerHTML = marked.parse(cleanMarkdown.trim()) as string;

            const children = Array.from(container.children);
            const pageHeightLimit = 950;

            let tempPages: string[] = [];
            let currentPageHtml = "";
            let currentHeight = 0;

            children.forEach((child) => {
                const height = (child as HTMLElement).offsetHeight + 12;

                if (currentHeight + height > pageHeightLimit && currentPageHtml !== "") {
                    tempPages.push(currentPageHtml);
                    currentPageHtml = child.outerHTML;
                    currentHeight = height;
                } else {
                    currentPageHtml += child.outerHTML;
                    currentHeight += height;
                }
            });

            if (currentPageHtml) {
                tempPages.push(currentPageHtml);
            }

            setPdfPages(tempPages);
        };

        setTimeout(calculatePdfPages, 200);
    }, [doc]);

    async function handleExport(format: "pdf" | "docx") {
        setExporting(format);
        try {
            if (format === "pdf") {
                const pdf = new jsPDF("p", "mm", "a4");
                const pdfWidth = pdf.internal.pageSize.getWidth();
                const pdfHeight = pdf.internal.pageSize.getHeight();

                for (let i = 0; i < pdfPages.length; i++) {
                    const exportContainer = document.getElementById(`export-page-${i}`);
                    if (!exportContainer) continue;

                    const canvas = await html2canvas(exportContainer, {
                        scale: 2,
                        useCORS: true,
                        logging: false,
                        backgroundColor: "#ffffff",
                        width: 794,
                        windowWidth: 794,
                        onclone: (clonedDoc) => {
                            const el = clonedDoc.getElementById(`export-page-${i}`);
                            if (el) {
                                el.style.width = "794px";
                                el.style.letterSpacing = "0px";
                                el.style.wordSpacing = "0px";
                                el.style.fontFamily = "'Inter', sans-serif";
                            }
                        }
                    });

                    const imgData = canvas.toDataURL("image/png", 1.0);
                    if (i > 0) pdf.addPage();
                    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
                }

                const fileName = `${doc?.session?.title?.replace(/\s+/g, "_") || "Project"}_Requirements.pdf`;
                pdf.save(fileName);
            } else {
                const res = await fetch(`/api/export/${format}?documentId=${id}`);
                if (!res.ok) throw new Error("Export failed");
                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `${doc?.session?.title?.replace(/\s+/g, "_") || "Project"}_Requirements.${format}`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
            }
        } catch (err) {
            console.error(err);
            alert("Export failed. Please try again.");
        }
        setExporting(null);
    }

    if (loading)
        return (
            <div style={{ display: "flex", minHeight: "100vh" }}>
                <SessionProvider>
                    <Sidebar />
                </SessionProvider>
                <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <p>Loading document…</p>
                </div>
            </div>
        );

    if (!doc) return null;

    const webMarkdown = doc.content
        .replace(/^#{1,6}([^\s#])/gm, (match, char) => match.replace(char, ' ' + char))
        .replace(/\n(#+ )/g, "\n\n$1")
        .replace(/^#\s*Full Requirements Document\s*/mi, "")
        .replace(/^Full Requirements Document\s*\n={3,}\s*/mi, "");

    const webHtml = marked.parse(webMarkdown.trim()) as string;

    return (
        <div style={{ display: "flex", minHeight: "100vh", background: "#f8f9fa" }}>
            <SessionProvider>
                <Sidebar />
            </SessionProvider>

            <main style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
                <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
          
          .manual-markdown-styles {
              font-family: 'Inter', -apple-system, sans-serif;
              color: #111;
              line-height: 1.6;
              font-size: 15px;
              letter-spacing: 0px !important;
          }

          .manual-markdown-styles h1 { font-size: 30px; font-weight: 800; margin-bottom: 18px; color: black; letter-spacing: -0.01em; }
          .manual-markdown-styles h2 { font-size: 20px; font-weight: 700; margin-top: 24px; margin-bottom: 12px; color: #E57E7F !important; }
          .manual-markdown-styles h3 { font-size: 16px; font-weight: 700; margin-top: 18px; margin-bottom: 8px; color: black; }
          .manual-markdown-styles p { margin-bottom: 14px; color: #333; }
          .manual-markdown-styles ul, .manual-markdown-styles ol { margin-bottom: 14px; padding-left: 20px; }
          .manual-markdown-styles li { margin-bottom: 4px; }
          
          .manual-markdown-styles table { 
            width: 100%; 
            border-collapse: collapse; 
            margin: 16px 0; 
            font-size: 13px; 
            border: 1px solid #ccc;
            background: white;
            table-layout: fixed;
          }
          .manual-markdown-styles th { background: #fdf2f2; font-weight: 700; text-align: left; padding: 10px 12px; border: 1px solid #ccc; }
          .manual-markdown-styles td { padding: 10px 12px; border: 1px solid #ccc; vertical-align: top; word-wrap: break-word; }
          .manual-markdown-styles tr:nth-child(even) { background: #fafafa; }

          .document-sheet {
            background: white;
            border: 1px solid #ddd;
            width: 100%;
            max-width: 1100px;
            margin: 40px auto;
            min-height: calc(100vh - 144px);
            box-shadow: 0 10px 30px rgba(0,0,0,0.04);
            border-radius: 4px;
            overflow: hidden;
          }
        `}</style>

                {/* HIDDEN MEASUREMENT CONTEXT */}
                <div
                    ref={hiddenRef}
                    style={{ position: "absolute", left: "-9999px", width: "794px", padding: "48px 60px", visibility: "hidden" }}
                    className="manual-markdown-styles"
                />

                {/* HIDDEN EXPORT PAGES */}
                <div style={{ position: "absolute", left: "-9999px", top: 0 }}>
                    {pdfPages.map((html, idx) => (
                        <div
                            key={`export-${idx}`}
                            id={`export-page-${idx}`}
                            style={{
                                width: "794px", height: "1123px", background: "white", padding: "0", position: "relative", overflow: "hidden"
                            }}
                        >
                            {/* DIAGONAL WATERMARK */}
                            <div style={{
                                position: "absolute",
                                top: "50%",
                                left: "50%",
                                transform: "translate(-50%, -50%) rotate(-45deg)",
                                fontSize: "140px",
                                fontWeight: 900,
                                color: "rgba(0,0,0,0.03)",
                                whiteSpace: "nowrap",
                                pointerEvents: "none",
                                zIndex: 0,
                                fontFamily: "'Inter', sans-serif"
                            }}>
                                Specify.ai
                            </div>

                            <div style={{ position: "relative", zIndex: 1, height: "100%", display: "flex", flexDirection: "column" }}>
                                {idx === 0 && (
                                    <div style={{
                                        background: "#E57E7F",
                                        minHeight: "84px",
                                        padding: "0 60px",
                                        color: "white",
                                        display: "flex",
                                        alignItems: "center",
                                        fontWeight: 700,
                                        fontSize: "24px",
                                        width: "100%",
                                        boxSizing: "border-box"
                                    }}>
                                        <div style={{ margin: "-23px 0 0", padding: 0, lineHeight: 1 }}>{doc.session?.title} - Full Requirements Document</div>
                                    </div>
                                )}
                                <div
                                    className="manual-markdown-styles"
                                    style={{ padding: idx === 0 ? "10px 60px 80px" : "80px 60px", flex: 1 }}
                                    dangerouslySetInnerHTML={{ __html: html }}
                                />
                                <div style={{ position: "absolute", bottom: "30px", right: "60px", fontSize: "11px", color: "#aaa", fontFamily: "Inter" }}>
                                    Page {idx + 1} of {pdfPages.length}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <header
                    style={{
                        height: "64px", background: "white", borderBottom: "1px solid #ddd", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 40px", position: "sticky", top: 0, zIndex: 1000,
                    }}
                >
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <span style={{ fontSize: "14px", color: "#666", fontWeight: 500 }}>{doc.session.title} - Full View</span>
                    </div>

                    <div style={{ display: "flex", gap: "12px" }}>
                        <button
                            onClick={() => handleExport("pdf")}
                            disabled={!!exporting}
                            style={{
                                background: "black", color: "white", border: "none", borderRadius: "6px", padding: "8px 20px", fontSize: "14px", fontWeight: 600, cursor: "pointer", opacity: exporting === "pdf" ? 0.7 : 1,
                            }}
                        >
                            {exporting === "pdf" ? "Exporting..." : "Download PDF"}
                        </button>
                    </div>
                </header>

                <div style={{ flex: 1, overflowY: "auto", background: "#f0f2f5", padding: "0 32px" }}>
                    <div className="document-sheet">
                        {/* PINK HEADER - TOUCHING THE TOP AND SIDES OF THE SHEET */}
                        <div style={{
                            background: "#E57E7F",
                            minHeight: "84px",
                            padding: "0 60px", // Matched with body internal padding
                            color: "white",
                            display: "flex",
                            alignItems: "center",
                            fontWeight: 700,
                            fontSize: "24px",
                            width: "100%"
                        }}>
                            {doc.session.title} - Full Requirements Document
                        </div>

                        <div
                            className="manual-markdown-styles"
                            style={{ padding: "20px 60px 80px" }}
                            dangerouslySetInnerHTML={{ __html: webHtml }}
                        />
                    </div>
                </div>
            </main>
        </div>
    );
}
