
'use server'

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

export async function getAllApplications(): Promise<Application[]> {
    // Returning empty array to prevent build errors.
    return [];
}

export async function getLiveDeals(): Promise<Application[]> {
    // Returning empty array to prevent build errors.
    return [];
}
