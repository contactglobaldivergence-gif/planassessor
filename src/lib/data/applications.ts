
'use server'

import { getStorage, ref, getBytes } from 'firebase/storage';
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

// Re-initialize storage within each server function to ensure correct context
const getStorageInstance = () => getStorage(app);

async function fetchAndParseCSV(filePath: string): Promise<Application[]> {
    try {
        const storage = getStorageInstance();
        const fileRef = ref(storage, filePath);
        const bytes = await getBytes(fileRef);
        const csvText = new TextDecoder('utf-8').decode(bytes);

        return new Promise((resolve, reject) => {
            Papa.parse<Application>(csvText, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    if (results.errors.length) {
                        console.error("CSV Parsing Errors:", results.errors);
                        // Filter out empty rows that might cause errors
                        const validData = results.data.filter(row => row.applicationNumber && row.applicationNumber.trim() !== '');
                        if (results.errors.some(e => e.code === 'TooManyFields' || e.code === 'TooFewFields')) {
                           console.warn(`CSV for ${filePath} has formatting issues, but proceeding with valid rows.`);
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
        console.error(`Error fetching or parsing CSV from ${filePath}:`, error);
        // If it's a permission error, provide a more helpful message.
        if (error instanceof Error && 'code' in error && error.code === 'storage/unauthorized') {
            console.error("Authorization error: Make sure your Firebase Storage security rules allow read access from your App Hosting service account.");
        }
        return []; // Return empty array on error
    }
}


export async function getAllApplications(): Promise<Application[]> {
    return fetchAndParseCSV('gs://planassessor.firebasestorage.app/Planning_Applications_20250830.csv');
}

export async function getLiveDeals(): Promise<Application[]> {
    return fetchAndParseCSV('gs://planassessor.firebasestorage.app/Camden_needs_completion_20250830.csv');
}
