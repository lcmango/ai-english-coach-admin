export type ApplicationStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'withdrawn';
export type ApplicationFilter = ApplicationStatus | 'all';

// 每次重新申请都会生成新的 id，审核必须针对当前申请快照。
export type ApplicationSummary = {
  id: string;
  status: ApplicationStatus;
  submitted_at: string;
  withdrawn_at: string | null;
  reviewed_at: string | null;
  rejection_reason: string | null;
  tutor_id: string | null;
};

export type ApplicationItem = ApplicationSummary & {
  name: string;
  teaching_years: number;
};

export type ApplicationDetail = ApplicationSummary & {
  user_id: string;
  reviewer_id: string | null;
  profile: {
    real_name: string;
    contact: string;
    nationality: string;
    time_zone: string;
    education: string;
    english_level: string;
    teaching_years: number;
    experience: string;
    name: string;
    bio: string;
    specialties: string[];
    teaching_style: string;
    target_students: string;
    languages: string[];
    agreement_version: string;
  };
  previews: {
    avatar_url: string;
    video_url: string | null;
    certificate_urls: string[];
  };
};

// 后端只允许驳回请求携带原因。
export type Review =
  | { decision: 'approved' }
  | { decision: 'rejected'; rejection_reason: string };
