import {
  Activity,
  Apple,
  Baby,
  Brain,
  Droplets,
  ShieldCheck,
  Thermometer,
} from "lucide-react";
import type { CategoryContent } from "@/lib/types";

interface CategoryIconProps {
  icon: CategoryContent["icon"];
  className?: string;
}

export function CategoryIcon({ icon, className = "w-6 h-6" }: CategoryIconProps) {
  switch (icon) {
    case "thermometer":
      return <Thermometer className={className} aria-hidden="true" />;
    case "apple":
      return <Apple className={className} aria-hidden="true" />;
    case "brain":
      return <Brain className={className} aria-hidden="true" />;
    case "baby":
      return <Baby className={className} aria-hidden="true" />;
    case "shield":
      return <ShieldCheck className={className} aria-hidden="true" />;
    case "activity":
      return <Activity className={className} aria-hidden="true" />;
    case "droplets":
      return <Droplets className={className} aria-hidden="true" />;
  }
}
