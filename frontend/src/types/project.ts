export interface Project {
    id: number;
    name: string;
    user_id: number;
}

export interface ProjectCreate {
    name: string;
}

export interface ProjectUpdate {
    name: string;
}