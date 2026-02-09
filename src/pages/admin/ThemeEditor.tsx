import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Save, Sun, Moon, Paintbrush } from "lucide-react";

const fontPresets = [
  { value: "default", label: "Space Grotesk + Inter" },
  { value: "modern", label: "Poppins + Open Sans" },
  { value: "elegant", label: "Playfair Display + Lato" },
  { value: "mono", label: "JetBrains Mono + IBM Plex Sans" },
  { value: "bold", label: "Bebas Neue + Roboto" },
];

const buttonStyles = [
  { value: "rounded", label: "Rounded" },
  { value: "pill", label: "Pill" },
  { value: "square", label: "Square" },
];

const colorPresets = [
  { value: "#6366f1", label: "Indigo" },
  { value: "#00d4ff", label: "Cyan" },
  { value: "#10b981", label: "Emerald" },
  { value: "#f59e0b", label: "Amber" },
  { value: "#ef4444", label: "Red" },
  { value: "#8b5cf6", label: "Violet" },
  { value: "#ec4899", label: "Pink" },
  { value: "#14b8a6", label: "Teal" },
];

const ThemeEditor = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [theme, setTheme] = useState({
    primary_color: "#00d4ff",
    mode: "dark",
    gradient_enabled: false,
    button_style: "rounded",
    font_preset: "default",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from("theme_settings").select("*").eq("user_id", user.id).maybeSingle()
      .then(({ data }) => {
        if (data) setTheme({
          primary_color: data.primary_color || "#00d4ff",
          mode: data.mode || "dark",
          gradient_enabled: data.gradient_enabled || false,
          button_style: data.button_style || "rounded",
          font_preset: data.font_preset || "default",
        });
      });
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from("theme_settings").upsert({
      user_id: user.id,
      ...theme,
    }, { onConflict: "user_id" });

    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else toast({ title: "Theme saved!" });
    setSaving(false);
  };

  return (
    <AdminLayout title="Theme & Appearance">
      <div className="max-w-2xl space-y-8">
        {/* Primary Color */}
        <div className="glass rounded-xl p-6">
          <h3 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
            <Paintbrush size={18} className="text-primary" /> Primary Color
          </h3>
          <div className="flex flex-wrap gap-3">
            {colorPresets.map((color) => (
              <button
                key={color.value}
                onClick={() => setTheme({ ...theme, primary_color: color.value })}
                className={`w-10 h-10 rounded-xl transition-all ${theme.primary_color === color.value ? "ring-2 ring-foreground ring-offset-2 ring-offset-background scale-110" : "hover:scale-105"}`}
                style={{ backgroundColor: color.value }}
                title={color.label}
              />
            ))}
            <div className="flex items-center gap-2 ml-2">
              <input
                type="color"
                value={theme.primary_color}
                onChange={(e) => setTheme({ ...theme, primary_color: e.target.value })}
                className="w-10 h-10 rounded-lg cursor-pointer border-none bg-transparent"
              />
              <span className="text-xs text-muted-foreground">{theme.primary_color}</span>
            </div>
          </div>
        </div>

        {/* Mode */}
        <div className="glass rounded-xl p-6">
          <h3 className="font-heading font-semibold text-foreground mb-4">Display Mode</h3>
          <div className="flex gap-3">
            <button
              onClick={() => setTheme({ ...theme, mode: "dark" })}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                theme.mode === "dark" ? "bg-primary text-primary-foreground" : "glass text-muted-foreground hover:text-foreground"
              }`}
            >
              <Moon size={16} /> Dark
            </button>
            <button
              onClick={() => setTheme({ ...theme, mode: "light" })}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                theme.mode === "light" ? "bg-primary text-primary-foreground" : "glass text-muted-foreground hover:text-foreground"
              }`}
            >
              <Sun size={16} /> Light
            </button>
          </div>
        </div>

        {/* Gradient Toggle */}
        <div className="glass rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-heading font-semibold text-foreground">Gradient Accents</h3>
              <p className="text-xs text-muted-foreground mt-1">Enable gradient effects on headings and accents</p>
            </div>
            <button
              onClick={() => setTheme({ ...theme, gradient_enabled: !theme.gradient_enabled })}
              className={`w-12 h-6 rounded-full transition-colors ${theme.gradient_enabled ? "bg-primary" : "bg-secondary"}`}
            >
              <div className={`w-5 h-5 rounded-full bg-foreground transition-transform ${theme.gradient_enabled ? "translate-x-6" : "translate-x-0.5"}`} />
            </button>
          </div>
        </div>

        {/* Button Style */}
        <div className="glass rounded-xl p-6">
          <h3 className="font-heading font-semibold text-foreground mb-4">Button Style</h3>
          <div className="flex gap-3">
            {buttonStyles.map((style) => (
              <button
                key={style.value}
                onClick={() => setTheme({ ...theme, button_style: style.value })}
                className={`px-5 py-2 text-sm font-medium transition-all ${
                  style.value === "pill" ? "rounded-full" : style.value === "square" ? "rounded-none" : "rounded-lg"
                } ${theme.button_style === style.value ? "bg-primary text-primary-foreground" : "glass text-muted-foreground hover:text-foreground"}`}
              >
                {style.label}
              </button>
            ))}
          </div>
        </div>

        {/* Font Preset */}
        <div className="glass rounded-xl p-6">
          <h3 className="font-heading font-semibold text-foreground mb-4">Font Preset</h3>
          <div className="space-y-2">
            {fontPresets.map((preset) => (
              <button
                key={preset.value}
                onClick={() => setTheme({ ...theme, font_preset: preset.value })}
                className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  theme.font_preset === preset.value ? "bg-primary/10 text-primary border border-primary/20" : "glass text-muted-foreground hover:text-foreground"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Save */}
        <button onClick={handleSave} disabled={saving} className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
          <Save size={18} /> {saving ? "Saving..." : "Save Theme Settings"}
        </button>
      </div>
    </AdminLayout>
  );
};

export default ThemeEditor;
