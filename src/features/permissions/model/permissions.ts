import { useViewer } from "entities/viewer";

export const ADMIN_EMAILS = ["conductodevs@gmail.com"];

export const isAdmin = () =>
  window.Clerk?.user?.primaryEmailAddress
    ? ADMIN_EMAILS.includes(window.Clerk.user.primaryEmailAddress.emailAddress)
    : false;

export const usePermissions = () => {
  const { viewer } = useViewer();
  const isAdmin = ADMIN_EMAILS.includes(
    viewer?.primaryEmailAddress?.emailAddress || ""
  );
  return { isAdmin };
};
