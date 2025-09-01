// middleware/auth.global.ts

export default defineNuxtRouteMiddleware((to) => {
  const token = process.client ? localStorage.getItem("token") : null;

  const publicPages = ["/login", "/register"];

  if (!token && !publicPages.includes(to.path)) {
    return navigateTo("/login");
  }
});
