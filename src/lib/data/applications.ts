
'use server'

import Papa from 'papaparse';
import * as xlsx from 'xlsx';
import fs from 'fs';
import path from 'path';

export type Application = {
    applicationNumber: string;
    developmentAddress: string;
    applicationType: string;
    developmentDescription: string;
    receivedDate: string;
    decision: string;
};

async function parseLocalFile(filePath: string): Promise<Application[]> {
    try {
        const fileBuffer = fs.readFileSync(filePath);
        const fileExtension = path.extname(filePath).toLowerCase();

        let data: any[];

        if (fileExtension === '.csv' || fileExtension === '.txt') {
            const csvText = fileBuffer.toString('utf-8');
            const results = Papa.parse(csvText, {
                header: true,
                skipEmptyLines: true,
                delimiter: '\t',
                quoteChar: '"',
                escapeChar: '"',
            });
            if (results.errors.length) {
                console.warn(`[CSV PARSING] Found ${results.errors.length} errors in ${filePath}.`);
            }
            data = results.data;
        } else if (fileExtension === '.xlsx') {
            const workbook = xlsx.read(fileBuffer, { type: 'buffer' });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            data = xlsx.utils.sheet_to_json(worksheet);
        } else {
            throw new Error(`Unsupported file type: ${fileExtension}`);
        }

        const validData = data.filter(row => row && row['Application Number'] && String(row['Application Number']).trim() !== '');

        if (validData.length === 0) {
            console.error(`No valid data could be parsed from ${filePath}.`);
            return [];
        }

        const mappedData = validData.map(row => ({
            applicationNumber: row['Application Number'] || '',
            developmentAddress: row['Development Address'] || '',
            applicationType: row['Application Type'] || '',
            developmentDescription: row['Development Description'] || '',
            receivedDate: row['Registered Date'] || '',
            decision: row['Decision Type'] || 'Pending',
        }));

        return mappedData;

    } catch (error) {
        console.error(`Error reading or parsing local file from ${filePath}:`, error);
        return []; // Return empty array on error
    }
}


export async function getAllApplications(): Promise<Application[]> {
    const filePath = path.join(process.cwd(), 'src', 'lib', 'data', 'all-applications.csv');
    return parseLocalFile(filePath);
}

export async function getLiveDeals(): Promise<Application[]> {
    const filePath = path.join(process.cwd(), 'src', 'lib', 'data', 'Camden_needs_completion_20250830.xlsx');
    return parseLocalFile(filePath);
}
