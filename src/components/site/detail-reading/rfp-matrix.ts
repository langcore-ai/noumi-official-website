import { libraryPath } from '@/lib/site/usecase-library-routes'

export const rfpMatrixCaseSlug = 'rfp-compliance-matrix'
export const rfpMatrixResourceSlug = 'rfp-compliance-matrix-template'
export const rfpMatrixDemoId = 'rfp-matrix-demo'
export const rfpMatrixWorkbookId = 'rfp-matrix-workbook'
export const rfpMatrixTemplateLinkId = 'rfp-matrix-excel-template'

export const rfpMatrixCaseCard = {
  title: 'RFP Compliance Matrix in Excel',
  description: 'See how the AsterVale team traced 77 requirements and identified questions for the buyer.',
  href: libraryPath(rfpMatrixCaseSlug),
  image: '/assets/usecase-library/rfp-compliance-matrix-library-360.webp',
}

export const technicalProposalCaseCard = {
  title: 'Technical Proposal Example',
  description: 'See how the team turned its RFP findings into a Word proposal and documented gaps.',
  href: libraryPath('solution-proposal'),
  image: '/assets/usecase-library/solution-proposal-library-360.webp',
}
