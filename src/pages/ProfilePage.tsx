import * as React from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Shield,
  Key,
  Clock
} from 'lucide-react';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

// Sub-components
import { ProfileHero } from '@/features/profile/components/ProfileHero';
import { PersonalInfoCard } from '@/features/profile/components/PersonalInfoCard';
import { SalesPerformanceCard } from '@/features/profile/components/SalesPerformanceCard';
import { InventoryFocusCard } from '@/features/profile/components/InventoryFocusCard';

const ProfilePage: React.FC = () => {
  const breadcrumbItems = React.useMemo(
    () => [
      { label: 'System', href: '#' },
      { label: 'Admin Profile' },
    ],
    []
  );

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  const accountInfo = [
    { label: 'Full Name', value: 'Admin Chi Tyres', icon: User },
    { label: 'Admin Email', value: 'admin@chityres.com', icon: Mail },
    { label: 'Direct Line', value: '+84 123 456 789', icon: Phone },
    { label: 'System Role', value: 'Root Administrator', icon: Shield },
    { label: 'Staff Code', value: 'CT-ADMIN-001', icon: Key },
    { label: 'Primary Warehouse', value: 'Chi Tyres - Main Depot', icon: MapPin },
    { label: 'Last System Access', value: 'Dec 18, 2025 • 09:42 AM', icon: Clock },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="py-6 space-y-6"
    >
      {/* Header Section */}
      <div className="flex items-center justify-between pb-4">
        <h1 className="text-xl font-bold text-foreground">Admin Account Profile</h1>
        <Breadcrumb items={breadcrumbItems} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Column - Profile Hero & Security Info */}
        <div className="xl:col-span-4 space-y-6">
          <motion.div variants={itemVariants}>
            <ProfileHero 
              name="Admin Chi Tyres"
              role="Root System Administrator"
              employeeId="CT-ADMIN-001"
              lastLogin="Today at 09:42 AM"
            />
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-bs-primary" />
                  <CardTitle className="text-base font-bold">System Permissions</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { perm: 'User Management', status: 'Full Access' },
                    { perm: 'Inventory Controls', status: 'Write' },
                    { perm: 'Financial Reports', status: 'Read/Write' },
                    { perm: 'System Settings', status: 'Super' },
                  ].map((p) => (
                    <div key={p.perm} className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50 transition-colors">
                      <p className="text-sm font-medium">{p.perm}</p>
                      <Badge variant="outline" className="text-[10px] bg-bs-primary/5 text-bs-primary border-bs-primary/20 font-bold">
                        {p.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Right Column - Account Info, Stats, Activity Log */}
        <div className="xl:col-span-8 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <motion.div variants={itemVariants}>
              <PersonalInfoCard infoItems={accountInfo} />
            </motion.div>

            <motion.div variants={itemVariants}>
              <SalesPerformanceCard />
            </motion.div>
          </div>

          <motion.div variants={itemVariants}>
            <InventoryFocusCard />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

ProfilePage.displayName = 'ProfilePage';

export default ProfilePage;
