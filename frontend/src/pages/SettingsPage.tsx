import { Bell, Key, Shield, User, Moon, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function SettingsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground">Manage your account and application preferences</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Profile Settings */}
        <div className="rounded-xl border border-border bg-gradient-card p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Profile</h3>
              <p className="text-sm text-muted-foreground">Manage your account information</p>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Display Name</label>
              <input
                type="text"
                defaultValue="Admin User"
                className="h-10 w-full rounded-lg border border-border bg-secondary/50 px-4 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Email</label>
              <input
                type="email"
                defaultValue="admin@company.com"
                className="h-10 w-full rounded-lg border border-border bg-secondary/50 px-4 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <Button className="w-full">Save Changes</Button>
          </div>
        </div>

        {/* Security Settings */}
        <div className="rounded-xl border border-border bg-gradient-card p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Security</h3>
              <p className="text-sm text-muted-foreground">Manage your security preferences</p>
            </div>
          </div>
          <div className="space-y-4">
            <SettingToggle
              title="Two-Factor Authentication"
              description="Add an extra layer of security"
              enabled={false}
            />
            <SettingToggle
              title="Session Timeout"
              description="Automatically log out after inactivity"
              enabled
            />
            <SettingToggle
              title="Login Notifications"
              description="Get notified of new login attempts"
              enabled
            />
          </div>
        </div>

        {/* Notification Settings */}
        <div className="rounded-xl border border-border bg-gradient-card p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Bell className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Notifications</h3>
              <p className="text-sm text-muted-foreground">Configure notification preferences</p>
            </div>
          </div>
          <div className="space-y-4">
            <SettingToggle
              title="Agent Offline Alerts"
              description="Notify when an agent goes offline"
              enabled
            />
            <SettingToggle
              title="Security Alerts"
              description="High-priority security notifications"
              enabled
            />
            <SettingToggle
              title="Daily Reports"
              description="Receive daily activity summaries"
              enabled={false}
            />
          </div>
        </div>

        {/* API Settings */}
        <div className="rounded-xl border border-border bg-gradient-card p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Key className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">API Access</h3>
              <p className="text-sm text-muted-foreground">Manage API keys and integrations</p>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">API Key</label>
              <div className="flex gap-2">
                <input
                  type="password"
                  defaultValue="sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                  className="h-10 flex-1 rounded-lg border border-border bg-secondary/50 px-4 font-mono text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  readOnly
                />
                <Button variant="outline">Regenerate</Button>
              </div>
            </div>
            <div className="rounded-lg bg-warning/10 p-3">
              <p className="text-sm text-warning">
                Keep your API key secure. Never share it publicly.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SettingToggle({
  title,
  description,
  enabled,
}: {
  title: string;
  description: string;
  enabled: boolean;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-secondary/30 p-3">
      <div>
        <p className="font-medium text-foreground">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div
        className={`relative h-6 w-11 cursor-pointer rounded-full transition-colors ${
          enabled ? 'bg-primary' : 'bg-muted'
        }`}
      >
        <div
          className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-transform ${
            enabled ? 'left-6' : 'left-1'
          }`}
        />
      </div>
    </div>
  );
}
