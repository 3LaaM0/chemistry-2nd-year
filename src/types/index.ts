export type SummaryMode = 
  | 'comprehensive'
  | 'exam_focus'
  | 'definitions'
  | 'quick_capsule';

export type ChemistrySubject = 
  | 'linear_abstract_algebra'
  | 'organic_chemistry'
  | 'dynamics'
  | 'physics'
  | 'calculus';

export interface SubjectOption {
  id: ChemistrySubject;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  icon: string;
}

export interface SummaryModeOption {
  id: SummaryMode;
  title: string;
  badge: string;
  description: string;
  icon: string;
}

export interface LectureSummary {
  id: string;
  title: string;
  date: string;
  fileName: string;
  fileSize: number;
  mode: SummaryMode;
  subject?: ChemistrySubject;
  notes?: string;
  rawMarkdown: string;
  modelUsed: string;
  createdAt: number;
}

export type ProcessingStage = 
  | 'idle'
  | 'compressing'
  | 'uploading'
  | 'analyzing'
  | 'generating'
  | 'completed'
  | 'error';

export interface ProcessingState {
  stage: ProcessingStage;
  percent: number;
  message: string;
  estimatedSecondsLeft?: number;
  error?: string;
  currentPass?: number;
  totalPasses?: number;
  pagesGeneratedSoFar?: number;
  wordsGeneratedSoFar?: number;
  modelActive?: string;
}
