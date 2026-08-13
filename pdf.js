import puppeteer from "puppeteer";
import fs from "fs";
import path from "path";
import { title } from "process";

const escapeHtml = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (c) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));

const getElementType = (value) => {
    if (value === null) return "null";
    if (Array.isArray(value)) return "array";
    return typeof value;
};

const toHtml = ({ title, url, pesticides, query, header }) => {
    const now = new Date();
    const dateStr = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${String(now.getDate()).padStart(2, "0")}`;
    return `
<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="UTF-8">
<style>
    body { font-family: "Microsoft JhengHei", Arial, sans-serif; color: #222; margin: 0; }
    h1 { font-size: 20px; border-bottom: 2px solid #444; padding-bottom: 8px; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; }
    thead { display: table-header-group; }
    tr { page-break-inside: avoid; break-inside: avoid; }
    th, td { border: 1px solid #ccc; padding: 6px 10px; font-size: 12px; text-align: left; word-break: break-all; }
    th { background: #f0f0f0; }
    tr:nth-child(even) { background: #fafafa; }
    .page {
        position: relative;
        font-family: "Microsoft JhengHei", Arial, sans-serif;
        color: #222;
        width: 210mm;
        min-height: 297mm;
        margin: 20px auto;
        padding: 32px;
        box-sizing: border-box;
        background: #fff;
    }
    .page.cover {
        display: flex;
        align-items: center;
        justify-content: center;
        page-break-after: always;
        break-after: page;
    }
    .cover-inner { text-align: center; }
    .cover-title { font-size: 32px; letter-spacing: 4px; margin: 0 0 16px; border-bottom: none; padding-bottom: 0; }
    .cover-subtitle { font-size: 18px; color: #555; margin: 0 0 8px; }
    .cover-date { font-size: 12px; color: #999; margin: 0; }
</style>
</head>
<body>
    <div class="page cover">
        <div class="cover-inner">
            <h1 class="cover-title">${escapeHtml(title)}</h1>
            <h2 class="cover-subtitle">BASE_URL - ${escapeHtml(url)}</h2>
            <p class="cover-date">產出日期:${dateStr}</p>
        </div>
    </div>
${pesticides.map((p) => {
        const rows = Array.isArray(p.apiResponse) ? p.apiResponse : [];
        const columns = rows.length ? Object.keys(rows[0]) : [];
        return `
<h2>Method - ${escapeHtml(p.type).toUpperCase()}</h2>
<h2>Url - ${escapeHtml(url)}/{${escapeHtml(p.endpoint)}}</h2>
${header.map((key) => `
<h2>Headers</h2>
<table>
    <thead>
        <tr>
            <th>Header Name</th>
            <th>Description</th>
            <th>Required</th>
            <th>Values</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td>${escapeHtml(key.Header_Name)}</td>
            <td>${escapeHtml(key.Description)}</td>
            <td>${escapeHtml(key.Required)}</td>
            <td>${escapeHtml(key.Values)}</td>
        </tr>
    </tbody>
</table>
`).join("")}
${query.map((key) => `
<h2>Query Parameters</h2>
<table>
    <thead>
        <tr>
            <th>Parameter</th>
            <th>Type</th>
            <th>IsNull</th>
            <th>Notes</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td>${escapeHtml(key.Parameter)}</td>
            <td>${escapeHtml(key.Type)}</td>
            <td>${escapeHtml(key.IsNUll)}</td>
            <td>${escapeHtml(key.Notes)}</td>
        </tr>
    </tbody>
</table>
`).join("")}
<h2>Response</h2>
<table>
    <thead>
        <tr>
            <th>Element</th>
            <th>Type</th>
            <th>Notes</th>
        </tr>
    </thead>
    <tbody>
        ${columns.map((key) => `
            <tr>
                <td>${escapeHtml(key)}</td>
                <td>${escapeHtml(getElementType(rows[0][key]))}</td>
                <td></td>
            </tr>
        `).join("")}
    </tbody>
</table>
`;
    }).join("")}

<h2>Status Codes and Errors</h2>
<table>
    <thead>
        <tr>
            <th>Status Code</th>
            <th>Error Message</th>
            <th>Notes</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td>200</td>
            <td>OK</td>
            <td></td>
        </tr>
        <tr>
            <td>404</td>
            <td>Not Found</td>
            <td></td>
        </tr>
        <tr>
            <td>500</td>
            <td>Internal Server Error</td>
            <td></td>
        </tr>
    </tbody>
</body>
</html>
`;
};

export const generatePdf = async (pdfData) => {
    const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const fileName = `pesticides_${timestamp}.pdf`;
    const outputDir = path.join(process.cwd(), "output");
    const outputPath = path.join(outputDir, fileName);
    fs.mkdirSync(outputDir, { recursive: true });

    const browser = await puppeteer.launch();
    try {
        const page = await browser.newPage();
        await page.setContent(toHtml(pdfData), { waitUntil: "networkidle0" });
        await page.pdf({
            path: outputPath,
            format: "A4",
            printBackground: true,
            margin: { top: "20mm", bottom: "20mm", left: "16mm", right: "16mm" },
            displayHeaderFooter: true,
            headerTemplate: "<span></span>",
            footerTemplate: `
                <div style="width:100%; font-size:10px; color:#888; text-align:right; padding-right:16mm;">
                    <span class="pageNumber"></span> / <span class="totalPages"></span>
                </div>
            `,
        });
    } finally {
        await browser.close();
    }
    return outputPath;
};
