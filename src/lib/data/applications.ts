
'use server'

import Papa from 'papaparse';

export type Application = {
    applicationNumber: string;
    developmentAddress: string;
    applicationType: string;
    developmentDescription: string;
    receivedDate: string;
    decision: string;
};

const ALL_APPLICATIONS_URL = 'https://firebasestorage.googleapis.com/v0/b/planassessor.firebasestorage.app/o/Planning_Applications_20250830.csv?alt=media&token=b58d3fae-3924-4125-a05b-53384293e555';

const LIVE_DEALS_URL = 'https://firebasestorage.googleapis.com/v0/b/planassessor.firebasestorage.app/o/Camden_needs_completion_20250830.csv?alt=media&token=e57eedcc-deee-4bcf-8a36-191de77f4081';


async function fetchAndParseCSV(fileUrl: string): Promise<Application[]> {
    try {
        const response = await fetch(fileUrl, { cache: 'no-store' }); // Use no-store to ensure fresh data
        if (!response.ok) {
            throw new Error(`Failed to fetch CSV: ${response.statusText}`);
        }
        const csvText = await response.text();

        return new Promise((resolve, reject) => {
            Papa.parse(csvText, {
                header: true,
                skipEmptyLines: true,
                delimiter: '\t', 
                transformHeader: (header) => header.trim(),
                complete: (results) => {
                    if (results.errors.length) {
                        console.error("CSV Parsing Errors:", results.errors);
                        // Even if there are errors, we can try to return the data that was parsed correctly.
                        const validData = (results.data as any[]).filter(row => row['Application Number'] && row['Application Number'].trim() !== '');
                         if (results.errors.some(e => e.code === 'TooManyFields' || e.code === 'TooFewFields')) {
                           console.warn(`CSV from ${fileUrl} has formatting issues, but proceeding with valid rows.`);
                        } else if (validData.length === 0) {
                           // If there are other errors and no valid data, reject.
                           return reject(new Error('Error parsing CSV file. No valid data found.'));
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

                    } else {
                        // Map the fields from the CSV to our Application type
                        const mappedData = (results.data as any[]).map(row => ({
                            applicationNumber: row['Application Number'] || '',
                            developmentAddress: row['Development Address'] || '',
                            applicationType: row['Application Type'] || '',
                            developmentDescription: row['Development Description'] || '',
                            receivedDate: row['Registered Date'] || '',
                            decision: row['Decision Type'] || 'Pending',
                        }));
                        resolve(mappedData);
                    }
                },
                error: (error: Error) => {
                    console.error("PapaParse Error:", error);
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
    return fetchAndParseCSV(LIVE_DEALS_URL);
}
