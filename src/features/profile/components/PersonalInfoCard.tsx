import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/utils/cn';
import type { LucideIcon } from 'lucide-react';

interface InfoItem {
  label: string;
  value: string;
  icon: LucideIcon;
  isLink?: boolean;
}

interface PersonalInfoCardProps {
  infoItems: InfoItem[];
}

export const PersonalInfoCard: React.FC<PersonalInfoCardProps> = ({ infoItems }) => {
  return (
    <Card className="h-full">
      <CardHeader className="pb-4">
        <CardTitle className="text-base font-bold">Personal Info</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {infoItems.map((info) => (
            <div key={info.label} className="flex border-b border-border pb-3 last:border-0 last:pb-0">
              <span className="text-sm font-semibold w-1/3 flex items-center gap-2">
                <info.icon className="h-4 w-4 text-muted-foreground" />
                {info.label} :
              </span>
              <span className={cn(
                "text-sm flex-1 truncate",
                info.isLink ? "text-primary hover:underline cursor-pointer" : "text-muted-foreground"
              )}>
                {info.value}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
