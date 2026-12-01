import { UserRole } from '@/types/roles';

export interface NavigationItem {
  label: string;
  route: string;
  icon?: string;
  enabled?: boolean;
}

export const guestNavigation: NavigationItem[] = [
  {
    label: 'Iniciar sesión',
    route: '/login',
  },
  {
    label: 'Health Check',
    route: '/health',
  },
];

const dashboardItem: NavigationItem = {
  label: 'Dashboard',
  route: '/',
};

//Modulos futuros 
export const adminNavigation: NavigationItem[] = [
  dashboardItem,
  //Administracion
  {
    label: 'Usuarios',
    route: '/admin/usuarios',
    enabled: true,
  },
    {
    label: 'Roles',
    route: '/admin/roles',
    enabled: true,
  },
  {
    label: 'Institutos',
    route: '/admin/institutos',
    enabled: true,
  },
  {
    label: 'Carreras',
    route: '/admin/carreras',
    enabled: true,
  },
    {
    label: 'Periodos',
    route: '/admin/periodos',
    enabled: true,
  },
    {
    label: 'Asignaciones',
    route: '/asignaciones',
    enabled: true,
  },

  //Gestion academica
  {
    label: 'Materias',
    route: '/materias',
    enabled: true,
  },
  {
    label: 'Materiales',
    route: '/materiales',
  },
  {
    label: 'Auditoría',
    route: '/admin/auditoria',
    enabled: true,
  },
];

export const teacherNavigation: NavigationItem[] = [
  dashboardItem,

  {
    label: 'Materias',
    route: '/materias',
    enabled: true,
  },
    {
    label: 'Mis asignaciones',
    route: '/asignaciones',
    enabled: true,
  },

  {
    label: 'Materiales',
    route: '/materiales',
  },
];

export const studentNavigation: NavigationItem[] = [
  dashboardItem,

  {
    label: 'Materiales',
    route: '/materiales',
  },
];

export const navigationByRole: Record<UserRole, NavigationItem[]> = {
  [UserRole.ADMIN]: adminNavigation,
  [UserRole.DOCENTE]: teacherNavigation,
  [UserRole.ESTUDIANTE]: studentNavigation,
};