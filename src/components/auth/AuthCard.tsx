"use client";
import { cn } from "@/lib/utils";

interface AuthCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * The sheet every single-card auth screen is written on (forgot-password,
 * add-role, auth-me, magic sign-in, the email-token outcomes): one paper sheet
 * on AuthShell's cloth, in the Carbon Book (components/auth/carbon-auth.css).
 * It must render inside AuthShell's `.cb` root.
 */
export default function AuthCard({
  title,
  subtitle,
  children,
  className,
}: AuthCardProps) {
  return (
    <section aria-labelledby="auth-card-title" className={cn("cb-sheet cb-auth__sheet cb-auth__card cb-rise", className)}>
      <h1 id="auth-card-title" className="cb-display cb-auth__title">
        {title}
      </h1>
      {subtitle && <p className="cb-auth__sub">{subtitle}</p>}
      <div className="cb-auth__body">{children}</div>
    </section>
  );
}
