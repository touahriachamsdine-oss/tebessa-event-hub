
"use client";

import RegisterForm from "@/components/auth/RegisterForm";
import Link from "next/link";
import { useTranslation } from "@/hooks/useTranslation";

export default function RegisterPage() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center py-12 animate-fade-in">
      <RegisterForm />
      <p className="mt-8 text-center text-sm text-foreground/80">
        {t('auth.alreadyHaveAccount')}{" "}
        <Link href="/auth/login" className="font-medium text-primary hover:underline">
          {t('auth.signInLink')}
        </Link>
      </p>
    </div>
  );
}

