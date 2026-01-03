import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MoreVertical, History, ArrowUpRight, FileText, CheckCircle2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

interface ActivityLog {
  id: number;
  action: string;
  module: string;
  time: string;
  details: string;
  status: 'success' | 'warning' | 'info';
  icon: LucideIcon;
}

export const InventoryFocusCard: React.FC = () => {
  const logs: ActivityLog[] = [
    {
      id: 1,
      action: 'Batch Price Sync',
      module: 'Global Sync',
      time: '10 mins ago',
      details: 'Synced 1,200 Michelin products with ERP system',
      status: 'success',
      icon: CheckCircle2
    },
    {
      id: 2,
      action: 'New Dealer Approval',
      module: 'User Mgmt',
      time: '1 hour ago',
      details: 'Approved wholesale account for "Chi Tyres Long An Branch"',
      status: 'success',
      icon: CheckCircle2
    },
    {
      id: 3,
      action: 'Inventory Audit',
      module: 'Warehouse',
      time: '3 hours ago',
      details: 'Quarterly stock count completed for Bridgestone PCR section',
      status: 'info',
      icon: FileText
    }
  ];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-6 space-y-0">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-bs-primary" />
          <CardTitle className="text-base font-bold">Recent System Logs</CardTitle>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {logs.map((log) => (
            <div key={log.id} className="flex items-start gap-4 p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors group">
              <div className={cn(
                "h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm",
                log.status === 'success' ? "bg-bs-success/10 text-bs-success" : "bg-bs-info/10 text-bs-info"
              )}>
                <log.icon className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-sm font-bold">{log.action}</h3>
                  <span className="text-[10px] text-muted-foreground font-medium">{log.time}</span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-1">{log.details}</p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="outline" className="text-[9px] px-1.5 py-0 border-muted bg-muted/50 font-bold uppercase tracking-wider">
                    {log.module}
                  </Badge>
                </div>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                <ArrowUpRight className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button variant="outline" className="w-full text-xs font-bold py-2 h-10 border-dashed border-muted text-muted-foreground hover:text-bs-primary hover:border-bs-primary hover:bg-bs-primary/5 transition-all">
            View Full System Audit Trail
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
