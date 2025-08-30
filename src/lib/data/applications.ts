
export type Application = {
    applicationNumber: string;
    developmentAddress: string;
    applicationType: string;
    developmentDescription: string;
    receivedDate: string;
    decision: string;
};

// This is dummy data. We will replace this with data from the CSV file.
export const applications: Application[] = [
    {
        "applicationNumber": "2023/1234/P",
        "developmentAddress": "123 Fake Street, Camden, London, NW1 0NE",
        "applicationType": "Householder",
        "developmentDescription": "Erection of a single storey rear extension.",
        "receivedDate": "2023-01-15T00:00:00.000Z",
        "decision": "Granted"
    },
    {
        "applicationNumber": "2023/5678/P",
        "developmentAddress": "456 Main Road, Camden, London, WC1B 3DG",
        "applicationType": "Full Planning Permission",
        "developmentDescription": "Change of use from office (Class B1) to 5 residential units (Class C3).",
        "receivedDate": "2023-02-20T00:00:00.000Z",
        "decision": "Refused"
    },
    {
        "applicationNumber": "2023/9101/P",
        "developmentAddress": "789 Side Avenue, Camden, London, N6 6BB",
        "applicationType": "Listed Building Consent",
        "developmentDescription": "Internal alterations to a Grade II listed building.",
        "receivedDate": "2023-03-10T00:00:00.000Z",
        "decision": "Granted"
    }
];
