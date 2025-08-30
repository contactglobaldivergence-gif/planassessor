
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

// This is the public URL for the second file.
// IMPORTANT: You will need to generate a new access token for this file in the Firebase Console
// and replace 'YOUR_TOKEN_HERE' with the new token.
const ALL_APPLICATIONS_URL = 'https://firebasestorage.googleapis.com/v0/b/planassessor.firebasestorage.app/o/Planning_Applications_20250830.csv?alt=media&token=e57eedcc-deee-4bcf-8a36-191de77f4081';

const LIVE_DEALS_URL = 'https://firebasestorage.googleapis.com/v0/b/planassessor.firebasestorage.app/o/Camden_needs_completion_20250830.csv?alt=media&token=e57eedcc-deee-4bcf-8a36-191de77f4081';


async function fetchAndParseCSV(fileUrl: string): Promise<Application[]> {
    try {
        const response = await fetch(fileUrl, { cache: 'no-store' }); // Use no-store to ensure fresh data
        if (!response.ok) {
            throw new Error(`Failed to fetch CSV: ${response.statusText}`);
        }
        const csvText = await response.text();

        return new Promise((resolve, reject) => {
            Papa.parse<Application>(csvText, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    if (results.errors.length) {
                        console.error("CSV Parsing Errors:", results.errors);
                        const validData = results.data.filter(row => row.applicationNumber && row.applicationNumber.trim() !== '');
                        if (results.errors.some(e => e.code === 'TooManyFields' || e.code === 'TooFewFields')) {
                           console.warn(`CSV from ${fileUrl} has formatting issues, but proceeding with valid rows.`);
                           resolve(validData);
                        } else {
                           reject(new Error('Error parsing CSV file.'));
                        }
                    } else {
                        resolve(results.data);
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
