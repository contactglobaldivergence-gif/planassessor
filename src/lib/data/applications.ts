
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

async function parseLocalCSV(filePath: string): Promise<Application[]> {
    try {
        const csvText = fs.readFileSync(filePath, 'utf-8');
         return new Promise((resolve, reject) => {
            Papa.parse(csvText, {
                header: true,
                skipEmptyLines: true,
                delimiter: '\t',
                quoteChar: '"',
                escapeChar: '"',
                complete: (results) => {
                    if (results.errors.length) {
                        console.warn(`[CSV PARSING] Found ${results.errors.length} errors in ${filePath}.`);
                        // Log only the first 5 errors to avoid crashing from a massive error object.
                        console.error("First 5 CSV Parsing Errors:", results.errors.slice(0, 5));
                    }
                    
                    const validData = (results.data as any[]).filter(row => row && row['Application Number'] && row['Application Number'].trim() !== '');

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
        console.error(`Error reading or parsing local CSV from ${filePath}:`, error);
        return []; // Return empty array on error
    }
}


export async function getAllApplications(): Promise<Application[]> {
    const filePath = path.join(process.cwd(), 'src', 'lib', 'data', 'all-applications.csv');
    return parseLocalCSV(filePath);
}

export async function getLiveDeals(): Promise<Application[]> {
    // This function is no longer reading from a file, as the data is now embedded in the page component.
    // It is kept here to avoid breaking imports, but it returns an empty array.
    return Promise.resolve([]);
}
