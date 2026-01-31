import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import HeroBackground from "@/components/HeroBackground";
import Navigation from "@/components/Navigation";
import { GlassCard } from "@/components/ui/glass-card";
import { NeonButton } from "@/components/ui/neon-button";
import { Switch } from "@/components/ui/switch";
import { storage, STORAGE_KEYS } from "@/lib/storage";
import {
  Bell,
  Moon,
  Trash2,
  RefreshCcw,
  HelpCircle,
  Shield,
  Download,
  Upload,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

const Settings = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [autoSave, setAutoSave] = useState(true);

  const clearAllData = () => {
    if (confirm("Are you sure you want to clear all data? This action cannot be undone.")) {
      storage.clear();
      toast({
        title: "Data cleared",
        description: "All your study data has been deleted.",
      });
      navigate("/");
    }
  };

  const exportData = () => {
    const data: Record<string, unknown> = {};
    Object.values(STORAGE_KEYS).forEach(key => {
      const value = localStorage.getItem(key);
      if (value) {
        data[key] = JSON.parse(value);
      }
    });

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ai-study-planner-backup.json";
    a.click();

    toast({
      title: "Data exported",
      description: "Your study data has been downloaded.",
    });
  };

  const importData = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string);
          Object.entries(data).forEach(([key, value]) => {
            localStorage.setItem(key, JSON.stringify(value));
          });
          toast({
            title: "Data imported",
            description: "Your study data has been restored.",
          });
          window.location.reload();
        } catch {
          toast({
            title: "Import failed",
            description: "Invalid backup file.",
            variant: "destructive",
          });
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  return (
    <div className="min-h-screen relative">
      <HeroBackground />
      <Navigation />

      <div className="relative z-10 pt-24 pb-12 px-4">
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 className="text-4xl font-display font-bold mb-4">
              <span className="gradient-text">Settings</span>
            </h1>
            <p className="text-muted-foreground">
              Customize your study experience
            </p>
          </motion.div>

          <div className="space-y-6">
            {/* Preferences */}
            <GlassCard>
              <h2 className="text-lg font-semibold mb-6">Preferences</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                  <div className="flex items-center gap-3">
                    <Bell className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium">Daily Reminders</p>
                      <p className="text-sm text-muted-foreground">
                        Get notified about your study schedule
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={notifications}
                    onCheckedChange={setNotifications}
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                  <div className="flex items-center gap-3">
                    <Moon className="w-5 h-5 text-secondary" />
                    <div>
                      <p className="font-medium">Dark Mode</p>
                      <p className="text-sm text-muted-foreground">
                        Use dark theme (recommended)
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={darkMode}
                    onCheckedChange={setDarkMode}
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                  <div className="flex items-center gap-3">
                    <RefreshCcw className="w-5 h-5 text-accent" />
                    <div>
                      <p className="font-medium">Auto-Save</p>
                      <p className="text-sm text-muted-foreground">
                        Automatically save your progress
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={autoSave}
                    onCheckedChange={setAutoSave}
                  />
                </div>
              </div>
            </GlassCard>

            {/* Data Management */}
            <GlassCard>
              <h2 className="text-lg font-semibold mb-6">Data Management</h2>
              <div className="space-y-3">
                <NeonButton
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={exportData}
                >
                  <Download className="w-5 h-5" />
                  Export Data
                </NeonButton>

                <NeonButton
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={importData}
                >
                  <Upload className="w-5 h-5" />
                  Import Data
                </NeonButton>

                <NeonButton
                  variant="ghost"
                  className="w-full justify-start text-destructive hover:bg-destructive/10"
                  onClick={clearAllData}
                >
                  <Trash2 className="w-5 h-5" />
                  Clear All Data
                </NeonButton>
              </div>
            </GlassCard>

            {/* About */}
            <GlassCard>
              <h2 className="text-lg font-semibold mb-6">About</h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                  <div className="flex items-center gap-3">
                    <Shield className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium">Privacy</p>
                      <p className="text-sm text-muted-foreground">
                        All data stored locally on your device
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                  <div className="flex items-center gap-3">
                    <HelpCircle className="w-5 h-5 text-accent" />
                    <div>
                      <p className="font-medium">Version</p>
                      <p className="text-sm text-muted-foreground">
                        AI Study Planner v1.0.0
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </GlassCard>

            <div className="text-center pt-4">
              <p className="text-sm text-muted-foreground">
                Built with AI • Designed for Students
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
