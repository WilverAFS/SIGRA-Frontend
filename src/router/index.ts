import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';

import LoginView from '@/views/LoginView.vue';
import RegisterView from '@/views/RegisterView.vue';
import ProfileView from '@/views/ProfileView.vue';
import ChangePasswordView from '@/views/ChangePasswordView.vue';
import DashboardView from '@/views/DashboardView.vue';
import HealthCheckView from '@/views/HealthCheckView.vue';
import AuditView from '@/views/AuditView.vue';
import ForbiddenView from '@/views/errors/ForbiddenView.vue';

import { UserRole } from '@/types/roles';
import { useAuthStore } from '@/stores/auth';

import AuthLayout from '@/layouts/AuthLayout.vue';
import AppLayout from '@/layouts/AppLayout.vue';
import MaterialsView from '@/views/materials/MaterialsView.vue';
import MaterialDetailView from '@/views/materials/MaterialDetailView.vue';
import MaterialFormView from '@/views/materials/MaterialFormView.vue';

const allRoles = [
  UserRole.ADMIN,
  UserRole.DOCENTE,
  UserRole.ESTUDIANTE,
];

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: { requiresAuth: false, layout: AuthLayout },
  },
    {
    path: '/materias',
    name: 'Materias',
    component: () => import('@/views/MateriasView.vue'),
    meta: {
      requiresAuth: true,
      layout: AppLayout,
      roles: allRoles,
    },
  },
    {
    path: '/admin/carreras',
    name: 'AdminCarreras',
    component: () => import('@/views/admin/CarrerasView.vue'),
    meta: {
      requiresAuth: true,
      layout: AppLayout,
      roles: [UserRole.ADMIN],
    },
  },
  {
    path: '/registro',
    name: 'Register',
    component: RegisterView,
    meta: { requiresAuth: false, layout: AuthLayout },
  },
    {
    path: '/asignaciones',
    name: 'Asignaciones',
    component: () => import('@/views/AsignacionesView.vue'),
    meta: {
      requiresAuth: true,
      layout: AppLayout,
      roles: [UserRole.ADMIN, UserRole.DOCENTE],
    },
  },
  // Materiales y versiones (6.8): catálogo para todos; alta y edición para DOCENTE y ADMIN
  {
    path: '/materiales',
    name: 'Materials',
    component: MaterialsView,
    meta: { requiresAuth: true, layout: AppLayout, roles: allRoles },
  },
  {
    path: '/materiales/nuevo',
    name: 'MaterialCreate',
    component: MaterialFormView,
    meta: { requiresAuth: true, layout: AppLayout, roles: [UserRole.ADMIN, UserRole.DOCENTE] },
  },
  {
    path: '/materiales/:id(\\d+)',
    name: 'MaterialDetail',
    component: MaterialDetailView,
    meta: { requiresAuth: true, layout: AppLayout, roles: allRoles },
  },
  {
    path: '/materiales/:id(\\d+)/editar',
    name: 'MaterialEdit',
    component: MaterialFormView,
    meta: { requiresAuth: true, layout: AppLayout, roles: [UserRole.ADMIN, UserRole.DOCENTE] },
  },
  {
    path: '/',
    name: 'Dashboard',
    component: DashboardView,
    meta: {
      requiresAuth: true,
      layout: AppLayout,
      roles: allRoles,
    },
  },
  {
    path: '/perfil',
    name: 'Profile',
    component: ProfileView,
    meta: {
      requiresAuth: true,
      layout: AppLayout,
      roles: allRoles,
    },
  },
    {
    path: '/admin/usuarios',
    name: 'AdminUsuarios',
    component: () => import('@/views/admin/UsuariosView.vue'),
    meta: {
      requiresAuth: true,
      layout: AppLayout,
      roles: [UserRole.ADMIN],
    },
  },
    {
    path: '/admin/roles',
    name: 'AdminRoles',
    component: () => import('@/views/admin/RolesView.vue'),
    meta: {
      requiresAuth: true,
      layout: AppLayout,
      roles: [UserRole.ADMIN],
    },
  },
  {
    path: '/cambiar-password',
    name: 'ChangePassword',
    component: ChangePasswordView,
    meta: {
      requiresAuth: true,
      layout: AppLayout,
      roles: allRoles,
    },
  },
  {
    path: '/admin/auditoria',
    name: 'Audit',
    component: AuditView,
    meta: {
      requiresAuth: true,
      layout: AppLayout,
      roles: [UserRole.ADMIN],
    },
  },
  {
    path: '/admin/institutos',
    name: 'AdminInstitutos',
    component: () => import('@/views/admin/InstitutosView.vue'),
    meta: {
      requiresAuth: true,
      layout: AppLayout,
      roles: [UserRole.ADMIN],
    },
  },
    {
    path: '/admin/periodos',
    name: 'AdminPeriodos',
    component: () => import('@/views/admin/PeriodosView.vue'),
    meta: {
      requiresAuth: true,
      layout: AppLayout,
      roles: [UserRole.ADMIN],
    },
  },
  {
    path: '/health',
    name: 'HealthCheck',
    component: HealthCheckView,
    meta: { requiresAuth: false, layout: AppLayout },
  },
  {
    path: '/403',
    name: 'Forbidden',
    component: ForbiddenView,
    meta: { requiresAuth: false, layout: AppLayout },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to) => {
  const authStore = useAuthStore();
  const isAuthenticated = authStore.isAuthenticated;
  const requiresAuth = to.meta.requiresAuth ?? false;
  const allowedRoles = to.meta.roles;

  if (requiresAuth && !isAuthenticated) {
    return '/login';
  }

  if (
    (to.path === '/login' || to.path === '/registro')
    && isAuthenticated
  ) {
    return '/';
  }

  if (
    requiresAuth
    && allowedRoles
    && authStore.user
    && !allowedRoles.includes(authStore.user.role)
  ) {
    return '/403';
  }

  return true;
});

export default router;