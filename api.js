import axios from "axios";

export const api_type = ["get", "post", "put", "delete"];
export let req_data = []
export let bad_req_data = []

const api_header = axios.create({
    headers: {
        "Content-Type": "application/json",
        "Accept": "application/json, text/plain, */*",
        "Accept-Language": "ja,en-US;q=0.9,en;q=0.8,zh-TW;q=0.7,zh;q=0.6",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36",
    },
})

const unwrapResponse = (payload, candidateKeys = ["data", "Data", "DATA", "result", "Result"]) => {
    if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
        return { data: payload };
    }
    const matchedKey = candidateKeys.find((key) => Object.hasOwn(payload, key));
    return matchedKey ? { data: payload[matchedKey], matchedKey } : { data: payload, matchedKey: null };
};

const call_api = async (url, type, bodyjson) => {
    try {
        const response = await api_header[type](url, bodyjson);
        return response.data;
    } catch (e) {
        console.error(`Request failed for ${type}: ${e.message}`);
        bad_req_data.push({ type, error: e.message, body: bodyjson });
        return null;
    }
}

const query_api = async (url, type, data) => {
    data = Array.isArray(data) ? data : [data];
    const apitype = ["get", "post"];
    if (!apitype.includes(type) && data == null) return;
    for (let i = 0; i < 3; i++) {
        console.log(data[i]);
        // for (const bodyjson_string of bodyjson) {
        //     for (const type of apitype)
        //         await call_api(url, apitype, bodyjson_string);
        // }
    }
}

export const api = async (url, endpoint, type, query) => {
    const fullUrl = `${url}/${endpoint}`;
    const data = await call_api(fullUrl, type);
    if (data != null) {
        const { data: unwrappedData } = unwrapResponse(data);
        query_api(fullUrl, type, unwrappedData);
        if (unwrappedData) return req_data.push({ type: type, endpoint: endpoint, apiResponse: unwrappedData });
    }
    else return bad_req_data.push({ type, error: "No data returned" });
}