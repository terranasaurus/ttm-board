export interface HelpDemographics {
  /** ISO yyyy-mm-dd */
  dob: string;
  /** ISO yyyy-mm-dd */
  assessmentDate: string;
  /** As the booklet asks: prematurity in months, if applicable. */
  prematurityMonths: number;
  examiner: string;
  program: string;
}

export const emptyHelpDemographics: HelpDemographics = {
  dob: "",
  assessmentDate: "",
  prematurityMonths: 0,
  examiner: "",
  program: "",
};
