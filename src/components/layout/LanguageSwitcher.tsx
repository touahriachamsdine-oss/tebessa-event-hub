
"use client";

import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/useTranslation";
import { Globe } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function LanguageSwitcher({ textOnly = false }: { textOnly?: boolean }) {
  const { language, setLanguage, t } = useTranslation();

  const handleLanguageChange = (lang: string) => {
    if (!["en", "ar", "fr"].includes(lang)) return;
    setLanguage(lang);
    document.cookie = `NEXT_LOCALE=${lang};path=/;max-age=31536000;SameSite=Lax`;
    window.location.reload();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size={textOnly ? 'sm' : 'icon'}
          aria-label="Change language"
          className={textOnly ? 'h-9 px-2 text-[13px] font-medium uppercase text-ink/60 hover:bg-ink/[0.04] hover:text-ink' : undefined}
        >
          {textOnly ? language : <Globe className="h-5 w-5" />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          onClick={() => handleLanguageChange("en")}
          disabled={language === "en"}
        >
          {t('english')}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handleLanguageChange("ar")}
          disabled={language === "ar"}
        >
          {t('arabic')}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handleLanguageChange("fr")}
          disabled={language === "fr"}
        >
          {t('french')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
