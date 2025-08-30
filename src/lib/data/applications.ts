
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
    const liveDealsData = `ID	Application Number	Development Address	Development Description	Decision Type	Valid From Date	Registered Date	Registered In Last 7 Working Days	Registered In Last 28 Working Days	Earliest Decision Date	Decision Date	Decision Level	System Status	System Status Change Date	Applicant Name	Ward	Conservation Areas	Neighbourhood Areas	Case Officer	Case Officer Team	Responsibility Type	Comment	Full Application	Application Type	Easting	Northing	Longitude	Latitude	Spatial Accuracy	Last Uploaded	Location	Socrata ID	Organisation URI
663,305	2025/3403/T	30 Eton Avenue London NW3 3HL	(TPO REF: C1310 2023) REAR GARDEN: 1 x Ash (T1) - Fell to ground level.		05/08/2025	08/08/2025	No	Yes	29/08/2025			Registered	08/08/2025	.	Belsize	Belsize		Tree Allocation	Appeals and Enforcement Team	PlanningApplication	https://planningrecords.camden.gov.uk/Northgate/PlanningExplorer/PLComments.aspx?pk=663305	https://planningrecords.camden.gov.uk/NECSWS/Redirection/redirect.aspx?linkid=EXDC&PARAM0=663305	Application for Works to Tree(s) covered by a TPO	527,145	184,521	-0.16781	51.545272	Plotted by Camden Officer	30/08/2025	(51.545272, -0.16781)	73,873	http://opendatacommunities.org/id/london-borough-council/camden
662,427	2025/3153/T	Admiral's House Admiral's Walk London NW3 6RS	REAR GARDEN: 1 x Tulip Tree (T1) - Reduce live, over-extended branches by 1m - 1.5m length reduction. FRONT GARDEN: 1 x Lime (T2) - Reduce live, rubbing, over-extended branches by 0.2m - 0.5m length reduction, entire canopy and growing toward foot path and road. 1 x London Plane (T3) - Remove diseased branches entire canopy. 1 x Lime (T5) - Remove diseased branches entire canopy. 1 x London Plane (T5) - Crown reduction height and spread by 1.5m - 2m.		26/08/2025	27/08/2025	Yes	Yes	26/08/2025			Registered	27/08/2025	Mr. Gardiner	Hampstead Town	Hampstead;Hampstead	Hampstead	Tree Allocation	Appeals and Enforcement Team	PlanningApplication	https://planningrecords.camden.gov.uk/Northgate/PlanningExplorer/PLComments.aspx?pk=662427	https://planningrecords.camden.gov.uk/NECSWS/Redirection/redirect.aspx?linkid=EXDC&PARAM0=662427	Notification of Intended Works to Tree(s) in a Conservation Area	526,256	186,103	-0.180056	51.559689	Plotted by Camden Officer	30/08/2025	(51.559689, -0.180056)	74,077	http://opendatacommunities.org/id/london-borough-council/camden
664,088	2025/3713/T	46 Platt's Lane London NW3 7NT	REAR GARDEN: 1 x Plum (Prunus spp.) (T2) - Fell to ground level. 1 x Red Robin (S2) - Fell to ground level.		22/08/2025	27/08/2025	Yes	Yes	17/09/2025			Registered	27/08/2025	.	Frognal	Redington Frognal	Redington and Frognal	Tree Allocation	Appeals and Enforcement Team	PlanningApplication	https://planningrecords.camden.gov.uk/Northgate/PlanningExplorer/PLComments.aspx?pk=664088	https://planningrecords.camden.gov.uk/NECSWS/Redirection/redirect.aspx?linkid=EXDC&PARAM0=664088	Notification of Intended Works to Tree(s) in a Conservation Area	525,470	186,266	-0.191331	51.561329	Plotted by Camden Officer	30/08/2025	(51.561329, -0.191331)	74,080	http://opendatacommunities.org/id/london-borough-council/camden
664,100	2025/3726/T	106 Goldhurst Terrace London NW6 3QD	REAR GARDEN: 1 x London Plane (T1) - Reduce growth over boundaries of 56 and 54 Aberdare Gardens by up to 3m to provide clearance.		25/08/2025	27/08/2025	Yes	Yes	17/09/2025			Registered	27/08/2025	Sumaira Butt	South Hampstead	South Hampstead		Tree Allocation	Appeals and Enforcement Team	PlanningApplication	https://planningrecords.camden.gov.uk/Northgate/PlanningExplorer/PLComments.aspx?pk=664100	https://planningrecords.camden.gov.uk/NECSWS/Redirection/redirect.aspx?linkid=EXDC&PARAM0=664100	Notification of Intended Works to Tree(s) in a Conservation Area	526,123	184,134	-0.182679	51.542023	Plotted by Camden Officer	30/08/2025	(51.542023, -0.182679)	74,082	http://opendatacommunities.org/id/london-borough-council/camden
663,425	2025/3459/T	Devonshire House School 2 - 6 Arkwright Road London NW3 6AA	REAR GARDEN: 1 x Sycamore (T1) - Fell to ground level.		04/08/2025	07/08/2025	No	Yes	28/08/2025			Registered	07/08/2025	Devonshire House Prep	Frognal;Frognal & Fitzjohns (Pre May 2022)	Fitzjohns Netherhall;Fitzjohns Netherhall;Fitzjohns Netherhall	Hampstead;Hampstead;Hampstead	Tree Allocation	Appeals and Enforcement Team	PlanningApplication	https://planningrecords.camden.gov.uk/Northgate/PlanningExplorer/PLComments.aspx?pk=663425	https://planningrecords.camden.gov.uk/NECSWS/Redirection/redirect.aspx?linkid=EXDC&PARAM0=663425	Notification of Intended Works to Tree(s) in a Conservation Area	526,458	185,365	-0.177409	51.553011	Plotted by Camden Officer	30/08/2025	(51.553011, -0.177409)	73,424	http://opendatacommunities.org/id/london-borough-council/camden
664,044	2025/3689/T	77 Canfield Gardens London NW6 3EA	FRONT GARDEN: 3 x Limes (G1) - Re-pollard to previous points. REAR GARDEN: 1 x Plum (T1) - Reduce to previous reduction points, (approx. 1.5m). 1 x Ash (T2) - Reduce back to previous reduction points (approx. 2m).		21/08/2025	21/08/2025	Yes	Yes	21/08/2025			Registered	21/08/2025	.	Belsize (Pre May 2022);South Hampstead;Swiss Cottage (Pre May 2022)	Belsize Park;South Hampstead;South Hampstead		Tree Allocation	Appeals and Enforcement Team	PlanningApplication	https://planningrecords.camden.gov.uk/Northgate/PlanningExplorer/PLComments.aspx?pk=664044	https://planningrecords.camden.gov.uk/NECSWS/Redirection/redirect.aspx?linkid=EXDC&PARAM0=664044	Notification of Intended Works to Tree(s) in a Conservation Area	525,998	184,372	-0.184395	51.54419	Plotted by Camden Officer	30/08/2025	(51.54419, -0.184395)	76,350	http://opendatacommunities.org/id/london-borough-council/camden
663,548	2025/3502/T	Flat A 4 Carlingford Road London NW3 1RX	(TPO REF: C700 2007) REAR GARDEN: 1 x Horse Chestnut (T1) - Fell to ground level.		11/08/2025	11/08/2025	No	Yes	01/09/2025			Registered	11/08/2025	Ms Susan Achmatowicz	Hampstead Town		Hampstead	Tree Allocation	Appeals and Enforcement Team	PlanningApplication	https://planningrecords.camden.gov.uk/Northgate/PlanningExplorer/PLComments.aspx?pk=663548	https://planningrecords.camden.gov.uk/NECSWS/Redirection/redirect.aspx?linkid=EXDC&PARAM0=663548	Application for Works to Tree(s) covered by a TPO	526,853	185,752	-0.171575	51.5564	Plotted by Camden Officer	30/08/2025	(51.5564, -0.171575)	73,882	http://opendatacommunities.org/id/london-borough-council/camden
`;
    return new Promise((resolve, reject) => {
        Papa.parse(liveDealsData, {
            header: true,
            skipEmptyLines: true,
            delimiter: '\t',
            complete: (results) => {
                if (results.errors.length > 0) {
                    console.warn(`[CSV PARSING] Found ${results.errors.length} errors in Live Deals data.`);
                    console.warn("First 5 CSV Parsing Errors:", results.errors.slice(0, 5));
                }
                
                const validData = (results.data as any[]).filter(row => row['Application Number'] && row['Application Number'].trim() !== '');

                if(validData.length === 0 && results.errors.length > 0) {
                    console.error("No valid data could be parsed from the Live Deals CSV.");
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
                console.error("PapaParse Critical Error on Live Deals:", error);
                reject(error);
            },
        });
    });
}
