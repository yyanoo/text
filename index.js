import axios from "axios";
import { generatePdf } from "./pdf.js";
import { api, api_type, req_data, bad_req_data } from "./api.js";

const input_data = []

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
            api(url, endpoint, type, query)
        );
        input_data.push({
            type: req_data.type,
            endpoint: req_data.endpoint,
            apiResponse: req_data.apiResponse,
        });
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