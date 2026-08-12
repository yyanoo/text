import axios from "axios";
import { generatePdf } from "./pdf.js";

const api_type = ["get", "post", "put", "delete"];
const req_data = []
const bad_req_data = []
const input_data = []

const api = axios.create({
    headers: {
        "Content-Type": "application/json",
        "Accept": "application/json, text/plain, */*",
        "Accept-Language": "ja,en-US;q=0.9,en;q=0.8,zh-TW;q=0.7,zh;q=0.6",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36",
    },
});

const call_api = async (url, endpoint, type) => {
    const fullUrl = `${url}/${endpoint}`;
    try {
        const response = await api[type](fullUrl);
        return response.data;
    } catch (e) {
        console.error(`Request failed for ${type}: ${e.message}`);
        return null;
    }
}

const unwrapResponse = (payload, candidateKeys = ["data", "Data", "DATA", "result", "Result"]) => {
    if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
        return { data: payload };
    }

    const matchedKey = candidateKeys.find((key) => Object.hasOwn(payload, key));
    return matchedKey ? { data: payload[matchedKey], matchedKey } : { data: payload, matchedKey: null };
};

const toPdfFormat = (title, url, data, query, header) => ({
    title: title,
    url: url,
    pesticides: data,
    query: query,
    header: header,
});

const main = async (title, url, endpoint, query, header) => {
    const end_task = endpoint.map((end) => {
        console.log(`Calling API for endpoint: ${end}`);
        const tasks = api_type.map((type) =>
            call_api(url, end, type).then(async (data) => {
                if (data) {
                    const { data: unwrappedData } = unwrapResponse(data);
                    if (unwrappedData)
                        input_data.push({
                            endpoint: end,
                            type,
                            apiResponse: unwrappedData,
                            data: data
                        });
                    console.log(input_data)
                }
                if (!data) bad_req_data.push({ type, error: "No data returned" });
            }).catch((e) => {
                bad_req_data.push({ type, error: e.message });
            })
        );
        return tasks;
    });

    await Promise.all(end_task.flat());
    const pdfData = toPdfFormat(title, url, input_data, query, header);
    const outputPath = await generatePdf(pdfData);
    console.log(`PDF generated: ${outputPath}`);
}

main("test_title", "https://data.moa.gov.tw/api/v1", ["PesticideType"], [
    {
        "Parameter": "PesticideID",
        "Description": "",
        "Type": "string",
        "IsNUll": "false",
        "Notes": "",
    },
], [
    {
        "Header_Name": "Value",
        "Description": "Value",
        "Required": "Value",
        "Values": "Value",
    }
]);