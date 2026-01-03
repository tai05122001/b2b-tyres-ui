import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ClipboardList, Package, UserCheck, Activity } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface AdminStat {
  label: string;
  value: string;
  icon: LucideIcon;
  subValue?: string;
}

export const SalesPerformanceCard: React.FC = () => {
  const stats: AdminStat[] = [
    { label: 'Tires in Inventory', value: '45,284', icon: Package, subValue: 'All Brands' },
    { label: 'Pending Quotations', value: '128', icon: ClipboardList, subValue: 'Needs Review' },
    { label: 'Active Customers', value: '1,242', icon: UserCheck, subValue: 'B2B/Retail' },
    { label: 'API Sync Health', value: '100%', icon: Activity, subValue: 'Connected' },
  ];

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-4 space-y-0">
        <CardTitle className="text-base font-bold">Chi Tyres System Overview</CardTitle>
        <Button variant="link" className="text-bs-primary text-xs p-0 h-auto">Details</Button>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="p-3 bg-muted/30 rounded-lg space-y-2 border border-transparent hover:border-border transition-colors">
              <div className="flex items-center justify-between">
                <stat.icon className="h-4 w-4 text-bs-primary" />
                <Badge variant="outline" className="bg-bs-primary/10 text-bs-primary border-none text-[9px] font-bold">
                  {stat.subValue}
                </Badge>
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground font-medium">{stat.label}</p>
                <p className="text-sm font-bold">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-6 space-y-4">
          <p className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">Inventory Distribution</p>
          {[
            { module: 'Truck & Bus (TBR)', percentage: 65, color: 'bg-bs-primary' },
            { module: 'Passenger Car (PCR)', percentage: 25, color: 'bg-bs-success' },
            { module: 'Off-the-road (OTR)', percentage: 10, color: 'bg-bs-warning' },
          ].map((item) => (
            <div key={item.module} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium">{item.module}</span>
                <span className="text-muted-foreground">{item.percentage}%</span>
              </div>
              <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full ${item.color}`} 
                  style={{ width: `${item.percentage}%` }} 
                />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
