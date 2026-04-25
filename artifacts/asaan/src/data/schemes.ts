export interface Scheme {
  id: number;
  nameKey: string;
  ministryKey: string;
  benefitKey: string;
  amount: number;
  eligibility: {
    max_income: number;
    occupation: string[];
    gender?: string;
  };
  documentKeys: string[];
  stepKeys: string[];
  link: string;
  confidence: number;
}

export const SCHEMES: Scheme[] = [
  {
    id: 1,
    nameKey: "schemes.s1.name",
    ministryKey: "schemes.s1.ministry",
    benefitKey: "schemes.s1.benefit",
    amount: 130000,
    eligibility: { max_income: 300000, occupation: ["any"] },
    documentKeys: ["docs.aadhaar", "docs.income_cert", "docs.bank_passbook", "docs.land_proof"],
    stepKeys: ["schemes.s1.step1", "schemes.s1.step2", "schemes.s1.step3", "schemes.s1.step4", "schemes.s1.step5"],
    link: "https://pmayg.nic.in",
    confidence: 95
  },
  {
    id: 2,
    nameKey: "schemes.s2.name",
    ministryKey: "schemes.s2.ministry",
    benefitKey: "schemes.s2.benefit",
    amount: 6000,
    eligibility: { max_income: 200000, occupation: ["farmer"] },
    documentKeys: ["docs.aadhaar", "docs.land_proof", "docs.bank_passbook", "docs.mobile_linked"],
    stepKeys: ["schemes.s2.step1", "schemes.s2.step2", "schemes.s2.step3", "schemes.s2.step4", "schemes.s2.step5"],
    link: "https://pmkisan.gov.in",
    confidence: 100
  },
  {
    id: 3,
    nameKey: "schemes.s3.name",
    ministryKey: "schemes.s3.ministry",
    benefitKey: "schemes.s3.benefit",
    amount: 500000,
    eligibility: { max_income: 500000, occupation: ["any"] },
    documentKeys: ["docs.aadhaar", "docs.ration_card", "docs.income_cert"],
    stepKeys: ["schemes.s3.step1", "schemes.s3.step2", "schemes.s3.step3", "schemes.s3.step4"],
    link: "https://pmjay.gov.in",
    confidence: 92
  },
  {
    id: 4,
    nameKey: "schemes.s4.name",
    ministryKey: "schemes.s4.ministry",
    benefitKey: "schemes.s4.benefit",
    amount: 1600,
    eligibility: { max_income: 200000, occupation: ["any"], gender: "female" },
    documentKeys: ["docs.aadhaar", "docs.ration_card", "docs.bank_passbook", "docs.address_proof"],
    stepKeys: ["schemes.s4.step1", "schemes.s4.step2", "schemes.s4.step3", "schemes.s4.step4"],
    link: "https://pmuy.gov.in",
    confidence: 85
  },
  {
    id: 5,
    nameKey: "schemes.s5.name",
    ministryKey: "schemes.s5.ministry",
    benefitKey: "schemes.s5.benefit",
    amount: 1000000,
    eligibility: { max_income: 500000, occupation: ["business", "self-employed", "farmer"] },
    documentKeys: ["docs.aadhaar", "docs.pan_card", "docs.business_plan", "docs.bank_statement"],
    stepKeys: ["schemes.s5.step1", "schemes.s5.step2", "schemes.s5.step3", "schemes.s5.step4", "schemes.s5.step5"],
    link: "https://www.mudra.org.in",
    confidence: 80
  },
  {
    id: 6,
    nameKey: "schemes.s6.name",
    ministryKey: "schemes.s6.ministry",
    benefitKey: "schemes.s6.benefit",
    amount: 26700,
    eligibility: { max_income: 300000, occupation: ["labor", "farmer", "any"] },
    documentKeys: ["docs.aadhaar", "docs.job_card", "docs.bank_passbook"],
    stepKeys: ["schemes.s6.step1", "schemes.s6.step2", "schemes.s6.step3", "schemes.s6.step4", "schemes.s6.step5"],
    link: "https://nrega.nic.in",
    confidence: 90
  },
  {
    id: 7,
    nameKey: "schemes.s7.name",
    ministryKey: "schemes.s7.ministry",
    benefitKey: "schemes.s7.benefit",
    amount: 0,
    eligibility: { max_income: 999999, occupation: ["any"] },
    documentKeys: ["docs.birth_cert", "docs.parent_aadhaar", "docs.parent_pan"],
    stepKeys: ["schemes.s7.step1", "schemes.s7.step2", "schemes.s7.step3", "schemes.s7.step4", "schemes.s7.step5"],
    link: "https://www.nsiindia.gov.in",
    confidence: 70
  },
  {
    id: 8,
    nameKey: "schemes.s8.name",
    ministryKey: "schemes.s8.ministry",
    benefitKey: "schemes.s8.benefit",
    amount: 5000,
    eligibility: { max_income: 500000, occupation: ["any"], gender: "female" },
    documentKeys: ["docs.aadhaar", "docs.mcp_card", "docs.bank_passbook", "docs.pregnancy_cert"],
    stepKeys: ["schemes.s8.step1", "schemes.s8.step2", "schemes.s8.step3", "schemes.s8.step4", "schemes.s8.step5"],
    link: "https://pmmvy.nic.in",
    confidence: 75
  },
  {
    id: 9,
    nameKey: "schemes.s9.name",
    ministryKey: "schemes.s9.ministry",
    benefitKey: "schemes.s9.benefit",
    amount: 300000,
    eligibility: { max_income: 500000, occupation: ["farmer"] },
    documentKeys: ["docs.aadhaar", "docs.land_proof", "docs.bank_passbook", "docs.photo"],
    stepKeys: ["schemes.s9.step1", "schemes.s9.step2", "schemes.s9.step3", "schemes.s9.step4", "schemes.s9.step5"],
    link: "https://www.nabard.org",
    confidence: 95
  },
  {
    id: 10,
    nameKey: "schemes.s10.name",
    ministryKey: "schemes.s10.ministry",
    benefitKey: "schemes.s10.benefit",
    amount: 50000,
    eligibility: { max_income: 300000, occupation: ["vendor", "labor", "self-employed"] },
    documentKeys: ["docs.aadhaar", "docs.vending_cert", "docs.bank_passbook", "docs.ulb_letter"],
    stepKeys: ["schemes.s10.step1", "schemes.s10.step2", "schemes.s10.step3", "schemes.s10.step4", "schemes.s10.step5"],
    link: "https://pmsvanidhi.mohua.gov.in",
    confidence: 60
  },
  {
    id: 11,
    nameKey: "schemes.s11.name",
    ministryKey: "schemes.s11.ministry",
    benefitKey: "schemes.s11.benefit",
    amount: 30000,
    eligibility: { max_income: 450000, occupation: ["student"] },
    documentKeys: ["docs.aadhaar", "docs.income_cert", "docs.marksheet", "docs.bank_passbook", "docs.category_cert"],
    stepKeys: ["schemes.s11.step1", "schemes.s11.step2", "schemes.s11.step3", "schemes.s11.step4", "schemes.s11.step5"],
    link: "https://scholarships.gov.in",
    confidence: 65
  },
  {
    id: 12,
    nameKey: "schemes.s12.name",
    ministryKey: "schemes.s12.ministry",
    benefitKey: "schemes.s12.benefit",
    amount: 36000,
    eligibility: { max_income: 500000, occupation: ["student"] },
    documentKeys: ["docs.aadhaar", "docs.service_cert", "docs.marksheet", "docs.bank_passbook"],
    stepKeys: ["schemes.s12.step1", "schemes.s12.step2", "schemes.s12.step3", "schemes.s12.step4", "schemes.s12.step5"],
    link: "https://ksb.gov.in",
    confidence: 55
  }
];
