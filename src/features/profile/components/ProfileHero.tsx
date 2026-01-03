import * as React from 'react';
import { 
  Settings,
  ShieldCheck,
  Edit3,
  LogOut
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import avatarImage from '@/assets/avatar.png';

interface ProfileHeroProps {
  name: string;
  role: string;
  employeeId: string;
  lastLogin: string;
}

export const ProfileHero: React.FC<ProfileHeroProps> = ({ name, role, employeeId, lastLogin }) => {
  return (
    <Card className="overflow-hidden">
      {/* Cover Photo - Admin/Tire warehouse related */}
      <div className="h-40 w-full relative">
        <img 
          src="https://images.unsplash.com/photo-1549175296-48384cead1df?auto=format&fit=crop&w=800&q=80" 
          alt="Admin Panel Cover" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
      </div>
      
      <CardContent className="pt-0 pb-6 px-6 relative">
        {/* Avatar & Basic Info */}
        <div className="relative -mt-12 mb-4 flex items-end justify-between">
          <div className="flex items-end gap-4">
            <div className="p-1 bg-white dark:bg-[#282f37] rounded-full shadow-md">
              <img 
                src={avatarImage} 
                alt={name} 
                className="h-24 w-24 rounded-full border-4 border-white dark:border-[#282f37] object-cover"
              />
            </div>
            <div className="pb-1">
              <h2 className="text-xl font-bold text-foreground">{name}</h2>
              <div className="flex items-center gap-2">
                <p className="text-sm text-muted-foreground">{role}</p>
                <span className="h-1 w-1 rounded-full bg-muted-foreground" />
                <p className="text-xs text-muted-foreground font-mono">{employeeId}</p>
              </div>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Badge variant="outline" className="bg-success/10 text-bs-success border-none flex items-center gap-1 h-6">
              <span className="h-1.5 w-1.5 rounded-full bg-bs-success animate-pulse" />
              Active Now
            </Badge>
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-white dark:bg-[#282f37] shadow-sm hover:bg-muted">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 py-4 border-y border-dashed border-border mt-6">
          <div className="text-center border-r border-border">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">Access Level</p>
            <div className="flex items-center justify-center gap-1.5 mt-1">
              <ShieldCheck className="h-4 w-4 text-bs-primary" />
              <span className="text-sm font-bold">System Administrator</span>
            </div>
          </div>
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">Last System Activity</p>
            <p className="text-sm font-bold mt-1">{lastLogin}</p>
          </div>
        </div>

        <div className="flex gap-2 pt-6">
          <Button className="flex-1 bg-bs-primary hover:bg-bs-primary/90 text-white rounded-[4px] h-10">
            <Edit3 className="mr-2 h-4 w-4" />
            Edit Profile
          </Button>
          <Button variant="outline" className="flex-1 border-muted hover:bg-muted text-muted-foreground rounded-[4px] h-10">
            <Settings className="mr-2 h-4 w-4" />
            Security Settings
          </Button>
          <Button variant="outline" className="w-12 border-muted hover:bg-error/10 hover:text-error rounded-[4px] h-10">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
