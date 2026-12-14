import { useEffect, useState, type FormEvent } from "react";
import {
  Bell,
  KeyRound,
  Palette,
  UserRound,
  Upload,
  Image,
} from "lucide-react";
import { toast } from "sonner";

import { API } from "@/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchMe } from "@/features/auth/authThunks";
import { useTheme } from "@/providers/theme-provider";
import { LeaveRequestPanel } from "@/modules/HR/components/LeaveRequestPanel";

type Profile = {
  id: number;
  about: string | null;
  address: string | null;
  city: string | null;
  country: string;
  postal_code: string | null;
  tax_id: string | null;
  phone_number: string | null;
  photo: string | null;
  signature: string | null;
};

type ProfileDraft = {
  about: string;
  address: string;
  city: string;
  country: string;
  postal_code: string;
  tax_id: string;
  phone_number: string;
};

type NotificationPreferences = {
  email_ticket_assigned: boolean;
  email_ticket_updated: boolean;
  email_ticket_commented: boolean;
  email_ticket_resolved: boolean;
  app_ticket_assigned: boolean;
  app_ticket_updated: boolean;
  app_ticket_commented: boolean;
  app_ticket_resolved: boolean;
  job_chat_update: boolean;
  job_created: boolean;
  job_updated: boolean;
  websocket_enabled: boolean;
};

const defaultNotificationPreferences: NotificationPreferences = {
  email_ticket_assigned: true,
  email_ticket_updated: true,
  email_ticket_commented: true,
  email_ticket_resolved: false,
  app_ticket_assigned: true,
  app_ticket_updated: true,
  app_ticket_commented: true,
  app_ticket_resolved: true,
  job_chat_update: true,
  job_created: true,
  job_updated: true,
  websocket_enabled: true,
};

const emptyProfile: ProfileDraft = {
  about: "",
  address: "",
  city: "",
  country: "Nigeria",
  postal_code: "",
  tax_id: "",
  phone_number: "",
};

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (name: string, value: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label
      className="grid gap-2 text-sm font-medium text-foreground"
      htmlFor={name}
    >
      {label}
      <Input
        id={name}
        name={name}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(name, event.target.value)}
      />
    </label>
  );
}

export default function Settings() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const { theme, setTheme } = useTheme();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileDraft, setProfileDraft] = useState<ProfileDraft>(emptyProfile);
  const [photo, setPhoto] = useState<File | null>(null);
  const [signature, setSignature] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [notificationPreferences, setNotificationPreferences] =
    useState<NotificationPreferences>(defaultNotificationPreferences);
  const [loadingPreferences, setLoadingPreferences] = useState(true);
  const [savingPreferences, setSavingPreferences] = useState(false);
  const [passwords, setPasswords] = useState({
    old_password: "",
    new_password: "",
    new_password_confirm: "",
  });

  useEffect(() => {
    if (!user?.id) return;

    let active = true;
    API.get<{ results?: Profile[] } | Profile[]>(`/profiles/?user=${user.id}`)
      .then(({ data }) => {
        if (!active) return;
        const record = Array.isArray(data) ? data[0] : data.results?.[0];
        if (record) {
          setProfile(record);
          setProfileDraft({
            about: record.about ?? "",
            address: record.address ?? "",
            city: record.city ?? "",
            country: record.country ?? "Nigeria",
            postal_code: record.postal_code ?? "",
            tax_id: record.tax_id ?? "",
            phone_number: record.phone_number ?? "",
          });
        }
      })
      .catch(() => toast.error("Could not load your profile settings."))
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;

    let active = true;
    API.get<NotificationPreferences>("/notification-preferences/mine/")
      .then(({ data }) => {
        if (active) setNotificationPreferences(data);
      })
      .catch(() => toast.error("Could not load notification preferences."))
      .finally(() => {
        if (active) setLoadingPreferences(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  const updateProfileDraft = (name: string, value: string) => {
    setProfileDraft((current) => ({ ...current, [name]: value }));
  };

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;

    setSavingProfile(true);
    try {
      const payload = new FormData();
      Object.entries(profileDraft).forEach(([key, value]) =>
        payload.append(key, value),
      );
      if (photo) payload.append("photo", photo);
      if (signature) payload.append("signature", signature);
      if (!profile) payload.append("user", user.id);

      const response = profile
        ? await API.patch<Profile>(`/profiles/${profile.id}/`, payload, {
            headers: { "Content-Type": "multipart/form-data" },
          })
        : await API.post<Profile>("/profiles/", payload, {
            headers: { "Content-Type": "multipart/form-data" },
          });

      setProfile(response.data);
      setPhoto(null);
      setSignature(null);
      await dispatch(fetchMe());
      toast.success("Profile settings saved.");
    } catch {
      toast.error("Could not save your profile settings.");
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingPassword(true);
    try {
      await API.post("/auth/me/change-password/", passwords);
      setPasswords({
        old_password: "",
        new_password: "",
        new_password_confirm: "",
      });
      toast.success("Password changed.");
    } catch (error) {
      const response = error as {
        response?: {
          data?: {
            old_password?: string[];
            new_password?: string[];
            new_password_confirm?: string[];
            detail?: string;
          };
        };
      };
      const errors = response.response?.data;
      toast.error(
        errors?.old_password?.[0] ??
          errors?.new_password?.[0] ??
          errors?.new_password_confirm?.[0] ??
          errors?.detail ??
          "Could not change your password.",
      );
    } finally {
      setSavingPassword(false);
    }
  };

  const updateNotificationPreference = (
    field: keyof NotificationPreferences,
    checked: boolean,
  ) => {
    setNotificationPreferences((current) => ({ ...current, [field]: checked }));
  };

  const saveNotificationPreferences = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setSavingPreferences(true);
    try {
      const { data } = await API.patch<NotificationPreferences>(
        "/notification-preferences/mine/",
        notificationPreferences,
      );
      setNotificationPreferences(data);
      toast.success("Notification preferences saved.");
    } catch {
      toast.error("Could not save notification preferences.");
    } finally {
      setSavingPreferences(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 py-6 pb-12">
      <header className="border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Workspace
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-foreground">
          Settings
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Manage your profile, account security, and appearance.
        </p>
      </header>

      <section className="grid gap-6 border-b border-border pb-8 md:grid-cols-[220px_minmax(0,1fr)] md:gap-10">
        <div>
          <div className="flex items-center gap-2 text-base font-semibold">
            <UserRound className="size-4 text-muted-foreground" />
            Profile
          </div>

          <p className="mt-2 text-sm text-muted-foreground">
            Personal details used across your account.
          </p>

          <div className="mt-6 rounded-lg">
            <div className="flex items-center gap-5">
              {/* Profile photo */}

              <div className="size-30 shrink-0">
                {profile ? (
                  <img
                    src={profile?.photo ?? "https://i.pravatar.cc/150?img=12"}
                    alt="Profile photo"
                    className="size-full rounded-full object-cover"
                  />
                ) : (
                  <div className="size-full animate-pulse rounded-full bg-muted" />
                )}
              </div>

              {/* User information */}
              <div className="min-w-0">
                <p className="mt-1 text-sm text-muted-foreground">
                  {user?.department ?? "No department"}{" "}
                  <span className="mx-1">•</span> {user?.roles ?? "No role"}
                </p>
              </div>
            </div>

            {/* Signature */}
            {profile?.signature && (
              <div className="mt-6 border-t">
                <p className="mb-2 text-sm font-medium">Signature</p>

                <div className="flex h-20 items-center rounded-md px-4">
                  <img
                    src={profile.signature}
                    alt="Signature"
                    className="max-h-16 max-w-full object-contain"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
        <form className="space-y-6" onSubmit={saveProfile}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="FirstName"
              value={user?.firstName ?? ""}
              readOnly
              disabled
              className="text-md"
            />
            <Input
              id="LastName"
              value={user?.lastName ?? ""}
              readOnly
              disabled
              className="text-md"
            />
            <label
              className="grid gap-2 text-sm font-medium text-foreground sm:col-span-2"
              htmlFor="email"
            >
              Email address
              <Input id="email" value={user?.email ?? ""} readOnly disabled />
              <span className="text-xs font-normal text-muted-foreground">
                Email changes are managed by your administrator.
              </span>
            </label>
            <Field
              label="Phone number"
              name="phone-number"
              value={profileDraft.phone_number}
              onChange={updateProfileDraft}
              placeholder="+234 800 000 0000"
            />
            <Field
              label="City"
              name="city"
              value={profileDraft.city}
              onChange={updateProfileDraft}
            />
            <Field
              label="Country"
              name="country"
              value={profileDraft.country}
              onChange={updateProfileDraft}
            />
            <Field
              label="Street address"
              name="address"
              value={profileDraft.address}
              onChange={updateProfileDraft}
            />
            <Field
              label="Postal code"
              name="postal-code"
              value={profileDraft.postal_code}
              onChange={updateProfileDraft}
            />
            <Field
              label="Tax ID"
              name="tax-id"
              value={profileDraft.tax_id}
              onChange={updateProfileDraft}
            />
            <label
              className="grid gap-2 text-sm font-medium text-foreground sm:col-span-2"
              htmlFor="about"
            >
              About
              <textarea
                id="about"
                name="about"
                rows={3}
                maxLength={200}
                value={profileDraft.about}
                onChange={(event) =>
                  updateProfileDraft("about", event.target.value)
                }
                className="w-full resize-y rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
                placeholder="A short introduction"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label
              className="grid gap-2 text-sm font-medium text-foreground"
              htmlFor="photo"
            >
              Profile photo
              <span className="flex min-h-10 items-center gap-2 rounded-lg border border-dashed border-border px-3 text-sm font-normal text-muted-foreground">
                <Upload className="size-4 shrink-0" />
                <span className="min-w-0 truncate">
                  {photo?.name ??
                    (profile?.photo
                      ? "Replace current photo"
                      : "Choose an image")}
                </span>
              </span>
              <input
                id="photo"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) => setPhoto(event.target.files?.[0] ?? null)}
              />
            </label>
            <label
              className="grid gap-2 text-sm font-medium text-foreground"
              htmlFor="signature"
            >
              Signature
              <span className="flex min-h-10 items-center gap-2 rounded-lg border border-dashed border-border px-3 text-sm font-normal text-muted-foreground">
                <Upload className="size-4 shrink-0" />
                <span className="min-w-0 truncate">
                  {signature?.name ??
                    (profile?.signature
                      ? "Replace current signature"
                      : "Choose an image")}
                </span>
              </span>
              <input
                id="signature"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) =>
                  setSignature(event.target.files?.[0] ?? null)
                }
              />
            </label>
          </div>
          <div className="flex justify-end border-t border-border pt-4">
            <Button type="submit" disabled={loading || savingProfile || !user}>
              {loading
                ? "Loading profile..."
                : savingProfile
                  ? "Saving..."
                  : "Save profile"}
            </Button>
          </div>
        </form>
      </section>

      <LeaveRequestPanel />

      <section className="grid gap-6 border-b border-border pb-8 md:grid-cols-[220px_minmax(0,1fr)] md:gap-10">
        <div>
          <div className="flex items-center gap-2 text-base font-semibold">
            <KeyRound className="size-4 text-muted-foreground" /> Security
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Change your password. Password history and strength rules are
            enforced by the server.
          </p>
        </div>
        <form className="space-y-4" onSubmit={savePassword}>
          <Field
            label="Current password"
            name="current-password"
            type="password"
            value={passwords.old_password}
            onChange={(_, value) =>
              setPasswords((current) => ({ ...current, old_password: value }))
            }
          />
          <Field
            label="New password"
            name="new-password"
            type="password"
            value={passwords.new_password}
            onChange={(_, value) =>
              setPasswords((current) => ({ ...current, new_password: value }))
            }
          />
          <Field
            label="Confirm new password"
            name="confirm-password"
            type="password"
            value={passwords.new_password_confirm}
            onChange={(_, value) =>
              setPasswords((current) => ({
                ...current,
                new_password_confirm: value,
              }))
            }
          />
          <div className="flex justify-end border-t border-border pt-4">
            <Button
              type="submit"
              variant="outline"
              disabled={
                savingPassword ||
                !passwords.old_password ||
                !passwords.new_password ||
                !passwords.new_password_confirm
              }
            >
              {savingPassword ? "Updating..." : "Update password"}
            </Button>
          </div>
        </form>
      </section>

      <section className="grid gap-6 border-b border-border pb-8 md:grid-cols-[220px_minmax(0,1fr)] md:gap-10">
        <div>
          <div className="flex items-center gap-2 text-base font-semibold">
            <Bell className="size-4 text-muted-foreground" /> Notifications
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Choose which updates arrive by email, in the app, and in real time.
          </p>
        </div>
        <form className="space-y-5" onSubmit={saveNotificationPreferences}>
          <fieldset disabled={loadingPreferences || savingPreferences}>
            <legend className="mb-1 text-sm font-semibold">Email</legend>
            <PreferenceSwitch
              label="Ticket assigned"
              description="When a ticket is assigned to you."
              checked={notificationPreferences.email_ticket_assigned}
              onCheckedChange={(checked) =>
                updateNotificationPreference("email_ticket_assigned", checked)
              }
            />
            <PreferenceSwitch
              label="Ticket updated"
              description="Changes to tickets you follow."
              checked={notificationPreferences.email_ticket_updated}
              onCheckedChange={(checked) =>
                updateNotificationPreference("email_ticket_updated", checked)
              }
            />
            <PreferenceSwitch
              label="Ticket comments"
              description="New comments on tickets you follow."
              checked={notificationPreferences.email_ticket_commented}
              onCheckedChange={(checked) =>
                updateNotificationPreference("email_ticket_commented", checked)
              }
            />
            <PreferenceSwitch
              label="Ticket resolved"
              description="Resolution and status completion notices."
              checked={notificationPreferences.email_ticket_resolved}
              onCheckedChange={(checked) =>
                updateNotificationPreference("email_ticket_resolved", checked)
              }
            />
            <PreferenceSwitch
              label="New jobs"
              description="Updates when a job is created for your team."
              checked={notificationPreferences.job_created}
              onCheckedChange={(checked) =>
                updateNotificationPreference("job_created", checked)
              }
            />
            <PreferenceSwitch
              label="Job changes"
              description="Updates to jobs you follow."
              checked={notificationPreferences.job_updated}
              onCheckedChange={(checked) =>
                updateNotificationPreference("job_updated", checked)
              }
            />
            <PreferenceSwitch
              label="Job chat updates"
              description="Chat and activity updates related to jobs."
              checked={notificationPreferences.job_chat_update}
              onCheckedChange={(checked) =>
                updateNotificationPreference("job_chat_update", checked)
              }
            />
          </fieldset>

          <fieldset disabled={loadingPreferences || savingPreferences}>
            <legend className="mb-1 text-sm font-semibold">
              In-app notifications
            </legend>
            <PreferenceSwitch
              label="Ticket assigned"
              description="Show ticket assignment notifications in your feed."
              checked={notificationPreferences.app_ticket_assigned}
              onCheckedChange={(checked) =>
                updateNotificationPreference("app_ticket_assigned", checked)
              }
            />
            <PreferenceSwitch
              label="Ticket updated"
              description="Show ticket changes in your feed."
              checked={notificationPreferences.app_ticket_updated}
              onCheckedChange={(checked) =>
                updateNotificationPreference("app_ticket_updated", checked)
              }
            />
            <PreferenceSwitch
              label="Ticket comments"
              description="Show ticket comments in your feed."
              checked={notificationPreferences.app_ticket_commented}
              onCheckedChange={(checked) =>
                updateNotificationPreference("app_ticket_commented", checked)
              }
            />
            <PreferenceSwitch
              label="Ticket resolved"
              description="Show ticket resolutions and status completion in your feed."
              checked={notificationPreferences.app_ticket_resolved}
              onCheckedChange={(checked) =>
                updateNotificationPreference("app_ticket_resolved", checked)
              }
            />
          </fieldset>

          <fieldset disabled={loadingPreferences || savingPreferences}>
            <legend className="mb-1 text-sm font-semibold">
              Real-time delivery
            </legend>
            <PreferenceSwitch
              label="Live notifications"
              description="Receive notification updates while Prose is open."
              checked={notificationPreferences.websocket_enabled}
              onCheckedChange={(checked) =>
                updateNotificationPreference("websocket_enabled", checked)
              }
            />
          </fieldset>

          <div className="flex justify-end border-t border-border pt-4">
            <Button
              type="submit"
              disabled={loadingPreferences || savingPreferences}
            >
              {loadingPreferences
                ? "Loading preferences..."
                : savingPreferences
                  ? "Saving..."
                  : "Save notification settings"}
            </Button>
          </div>
        </form>
      </section>

      <section className="grid gap-6 md:grid-cols-[220px_minmax(0,1fr)] md:gap-10">
        <div>
          <div className="flex items-center gap-2 text-base font-semibold">
            <Palette className="size-4 text-muted-foreground" /> Appearance
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Choose how Prose looks on this device.
          </p>
        </div>
        <label
          className="grid max-w-sm gap-2 text-sm font-medium text-foreground"
          htmlFor="appearance"
        >
          Theme
          <select
            id="appearance"
            value={theme}
            onChange={(event) =>
              setTheme(event.target.value as "light" | "dark" | "system")
            }
            className="h-9 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
          >
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
      </section>
    </div>
  );
}

function PreferenceSwitch({
  label,
  description,
  checked,
  onCheckedChange,
  disabled,
}: {
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border py-3 last:border-b-0">
      <div className="min-w-0">
        <p className="text-sm font-medium">{label}</p>
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      </div>
      <Switch
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        aria-label={label}
      />
    </div>
  );
}
