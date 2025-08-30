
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
    return new Promise((resolve, reject) => {
        try {
            const csvText = fs.readFileSync(filePath, 'utf-8');
            
            Papa.parse(csvText, {
                header: true,
                skipEmptyLines: true,
                delimiter: '\t', 
                quoteChar: '"',
                escapeChar: '"',
                complete: (results) => {
                    const validData = (results.data as any[]).filter(row => row['Application Number'] && String(row['Application Number']).trim() !== '');

                    if (results.errors.length > 0) {
                        const nonBreakingErrors = results.errors.filter(e => e.code !== 'UndetectableDelimiter');
                        if(nonBreakingErrors.length > 0) {
                            console.warn(`[CSV PARSING] Found ${nonBreakingErrors.length} errors in ${filePath}.`);
                            // Log only the first 5 errors to avoid crashing from a massive error object.
                            console.log("First 5 CSV Parsing Errors:", nonBreakingErrors.slice(0, 5));
                        }
                    }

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
                error: (error) => {
                    console.error(`Error parsing CSV from ${filePath}:`, error);
                    reject(error);
                }
            });
        } catch (error) {
            console.error(`Error reading or initiating parsing for local file ${filePath}:`, error);
            reject(error);
        }
    });
}


export async function getAllApplications(): Promise<Application[]> {
    const filePath = path.join(process.cwd(), 'src', 'lib', 'data', 'all-applications.csv');
    try {
        if (fs.existsSync(filePath)) {
            return await parseLocalCSV(filePath);
        } else {
            console.warn(`File not found: ${filePath}. Returning empty array.`);
            return [];
        }
    } catch (error) {
        console.error(`Failed to get all applications:`, error);
        return [];
    }
}

export async function getLiveDeals(): Promise<Application[]> {
    const filePath = path.join(process.cwd(), 'src', 'lib', 'data', 'Camden_needs_completion_20250830.xlsx');
     try {
        if (fs.existsSync(filePath)) {
            // This will now fail since xlsx is removed, but it prevents a crash.
            // We will fix this in the next step.
            console.warn(`XLSX parsing is temporarily disabled to prevent server crash.`);
            return [];
        } else {
            console.warn(`File not found: ${filePath}. Returning empty array.`);
            return [];
        }
    } catch (error) {
        console.error(`Failed to get live deals:`, error);
        return [];
    }
}
