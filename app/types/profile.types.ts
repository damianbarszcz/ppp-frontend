
export interface ProspectorProfileFormData {
    about_me: string;
    specialization: string;
    location: string;
    collaboration_areas: string[];
    work_modes: string[];
    experience_level: string;
    industries: string[];
    required_skills: string[];
    project_type: string;
    time_commitment: string;
    budget_range: string;
    availability_status: string;
    additional_notes: string;
}

export interface ProfileCreatorValidationFrontendError {
    aboutMeError: string;
    specializationError: string;
    collaborationAreasError: string;
    workModesError: string;
    experienceLevelError: string;
    industriesError: string;
    projectTypeError: string;
    timeCommitmentError: string;
    budgetRangeError: string;
}

export interface ProspectorProfileFormProps {
    formData: ProspectorProfileFormData;
    updateFormData: (data: Partial<ProspectorProfileFormData>) => void;
    publishProspectorProfile: (e: React.FormEvent) => Promise<void>;
    validationErrors: ProfileCreatorValidationFrontendError;
}

export interface MentorProfileFormData {
    about_me: string;
    specialization: string;
    years_of_experience: number;
    location: string;
    expertise_areas: string[];
    mentoring_topics: string[];
    industries: string[];
    skills: string[];
}

export interface MentorProfileFormProps {
    formData: MentorProfileFormData;
    updateFormData: (data: Partial<MentorProfileFormData>) => void;
    publishMentorProfile: (e: React.FormEvent) => void;
    validationErrors: MentorProfileValidationError;
}

export interface MentorProfileValidationError {
    aboutMeError: string;
    specializationError: string;
    yearsOfExperienceError: string;
    locationError: string;
    expertiseAreasError: string;
    mentoringTopicsError: string;
    industriesError: string;
    skillsError: string;
}