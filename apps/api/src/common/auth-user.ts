export type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  status: string;
  companyId: string | null;
  companyStatus: string | null;
  companyType: string | null;
  isDemonstration: boolean;
  roles: string[];
  permissions: string[];
};
