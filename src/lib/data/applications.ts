
'use server'

import Papa from 'papaparse';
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

const ALL_APPLICATIONS_URL = 'https://firebasestorage.googleapis.com/v0/b/planassessor.firebasestorage.app/o/Planning_Applications_20250830.csv?alt=media&token=b58d3fae-3924-4125-a05b-53384293e555';


async function fetchAndParseCSV(fileUrl: string): Promise<Application[]> {
    try {
        const response = await fetch(fileUrl, { cache: 'no-store' });
        if (!response.ok) {
            throw new Error(`Failed to fetch CSV: ${response.statusText}`);
        }
        const csvText = await response.text();

        return new Promise((resolve, reject) => {
            Papa.parse(csvText, {
                header: true,
                skipEmptyLines: true,
                delimiter: '\t',
                quoteChar: '"',
                escapeChar: '"',
                complete: (results) => {
                    if (results.errors.length) {
                        console.warn(`[CSV PARSING] Found ${results.errors.length} errors in ${fileUrl}.`);
                        // Log only the first 5 errors to avoid crashing from a massive error object.
                        console.warn("First 5 CSV Parsing Errors:", results.errors.slice(0, 5));
                    }
                    
                    const validData = (results.data as any[]).filter(row => row['Application Number'] && row['Application Number'].trim() !== '');

                    if(validData.length === 0 && results.errors.length > 0) {
                        console.error("No valid data could be parsed from the CSV.");
                        // Resolve with empty array if parsing completely fails but don't crash the server.
                        return resolve([]); 
                    }

                    const mappedData = validData.map(row => ({
                        applicationNumber: row['Application Number'] || '',
                        developmentAddress: row['Development Address'] || '',
                        applicationType: row['Application Type'] || '',
                        developmentDescription: row['Development Description'] || '',
                        receivedDate: row['Registered Date'] || '',
                        decision: row['Decision Type'] || 'Pending',
                    }));
                    resolve(mappedData);
                },
                error: (error: Error) => {
                    console.error("PapaParse Critical Error:", error);
                    reject(error);
                },
            });
        });
    } catch (error) {
        console.error(`Error fetching or parsing CSV from ${fileUrl}:`, error);
        return []; // Return empty array on error
    }
}


export async function getAllApplications(): Promise<Application[]> {
    return fetchAndParseCSV(ALL_APPLICATIONS_URL);
}

export async function getLiveDeals(): Promise<Application[]> {
    const filePath = path.join(process.cwd(), 'src', 'lib', 'data', 'live-deals.csv');
    try {
        const csvText = fs.readFileSync(filePath, 'utf-8');
         return new Promise((resolve, reject) => {
            Papa.parse(csvText, {
                header: true,
                skipEmptyLines: true,
                delimiter: '\t',
                complete: (results) => {
                    const mappedData = (results.data as any[]).map(row => ({
                        applicationNumber: row['Application Number'] || '',
                        developmentAddress: row['Development Address'] || '',
                        applicationType: row['Application Type'] || '',
                        developmentDescription: row['Development Description'] || '',
                        receivedDate: row['Registered Date'] || '',
                        decision: row['Decision Type'] || 'Pending',
                    }));
                    resolve(mappedData);
                },
                error: (error: Error) => {
                    reject(error);
                }
            })
        });
    } catch (error) {
        console.error('Error reading local live deals CSV:', error);
        return [];
    }
}
