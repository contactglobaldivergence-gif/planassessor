
'use server'

import { getStorage, ref, getDownloadURL } from 'firebase/storage';
import { app } from '@/lib/firebase/client';
import Papa from 'papaparse';

export type Application = {
    applicationNumber: string;
    developmentAddress: string;
    applicationType: string;
    developmentDescription: string;
    receivedDate: string;
    decision: string;
};

const storage = getStorage(app);

async function fetchAndParseCSV(filePath: string): Promise<Application[]> {
    try {
        const fileRef = ref(storage, filePath);
        const url = await getDownloadURL(fileRef);

        // We need to fetch the file content from the URL
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to fetch CSV file: ${response.statusText}`);
        }
        const csvText = await response.text();

        return new Promise((resolve, reject) => {
            Papa.parse<Application>(csvText, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    if (results.errors.length) {
                        console.error("CSV Parsing Errors:", results.errors);
                        reject(new Error('Error parsing CSV file.'));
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
        console.error(`Error fetching or parsing CSV from ${filePath}:`, error);
        return []; // Return empty array on error
    }
}


export async function getAllApplications(): Promise<Application[]> {
    return fetchAndParseCSV('gs://planassessor.firebasestorage.app/Planning_Applications_20250830.csv');
}

export async function getLiveDeals(): Promise<Application[]> {
    return fetchAndParseCSV('gs://planassessor.firebasestorage.app/Camden_needs_completion_20250830.csv');
}
