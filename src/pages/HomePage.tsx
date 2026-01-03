import * as React from 'react';
import { motion } from 'framer-motion';

const HomePage: React.FC = () => {

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8 p-6"
    >
      {/* <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-6 w-6 text-success" />
              Welcome to TMA International Tyres Management System
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isAuthenticated && user ? (
              <div className="space-y-2">
                <p className="text-muted-foreground">
                  You have successfully logged in!
                </p>
                <div className="rounded-lg bg-muted p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground">Name:</span>
                    <span className="text-foreground">{user.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground">Email:</span>
                    <span className="text-foreground">{user.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground">Role:</span>
                    <span className="px-2 py-1 rounded-md bg-primary/10 text-primary text-sm font-medium">
                      {user.role}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground">
                Please log in to access the dashboard.
              </p>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>Quick Links</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <a
                href="/tyres"
                className="p-4 rounded-lg border border-border hover:bg-muted transition-colors"
              >
                <h3 className="font-semibold text-foreground mb-2">
                  Tyres List
                </h3>
                <p className="text-sm text-muted-foreground">
                  View and manage all tyres in the system
                </p>
              </a>
            </div>
          </CardContent>
        </Card>
      </motion.div> */}
      <h1>Dashboard</h1>
    </motion.div>
  );
};

HomePage.displayName = 'HomePage';

export default HomePage;
