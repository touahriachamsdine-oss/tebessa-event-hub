
export interface StudentInfo {
  fullName: string;
  dob: string; 
  pob: string;
  registrationNumber: string;
  academicLevel: string;
  specialization: string;
  faculty: string;
}

export interface SupervisorInfo {
  fullName: string;
  rank: string;
  specialization: string;
  faculty: string;
}

export interface CertificateData {
  certificateNumber: string;
  signatoryName: string;
  incubatorManagerOf: string;
  incubatorAddress: string;
  incubatorLabelNumber?: string;
  labelDeliveryDate: string;
  students: StudentInfo[];
  supervisors: SupervisorInfo[];
  projectName: string;
  academicYear: string;
  issueDate: string;
  issuePlace: string;
}
