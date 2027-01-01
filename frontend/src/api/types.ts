export interface Profile {
  name: string;
  headline: string;
  bio: string;
  skills: string[];
  linkedInUrl: string | null;
  gitHubUrl: string | null;
  email: string | null;
  resumeUrl: string | null;
}

export interface ExperienceEntry {
  id: number;
  title: string;
  company: string;
  startDate: string;
  endDate: string | null;
  description: string;
  techTags: string[];
}

export interface Project {
  id: number;
  name: string;
  description: string;
  techStack: string[];
  repositoryUrl: string | null;
  liveUrl: string | null;
  imageUrl: string | null;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  expiresAtUtc: string;
}
