import React, { useEffect, useState } from 'react';
import { ExternalLink, Save } from 'lucide-react';
import {
  fetchAdminSettings,
  saveAdminSettings,
} from '../../services/adminService';
import type { GameSettingsData, JealousyMood } from '../../types/universe';
import { GlassCard } from '../ui/GlassCard';
import { LoveButton } from '../ui/LoveButton';

interface AdminSettingsProps {
  onPreviewGame: () => void;
}

export const AdminSettings: React.FC<AdminSettingsProps> = ({
  onPreviewGame,
}) => {
  const [settings, setSettings] = useState<GameSettingsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetchAdminSettings();
        if (active) setSettings(res.settings);
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : 'Failed to load settings.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const saved = await saveAdminSettings(settings);
      setSettings(saved);
      setStatusMsg('Game settings & secret final question saved to Supabase!');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to save settings.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) {
    return (
      <GlassCard className="p-10 text-center text-rose-700 font-semibold">
        Loading game settings...
      </GlassCard>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-rose-950">
            Game Settings
          </h1>
          <p className="mt-1 text-sm sm:text-base text-rose-700/85">
            Customize the intro, jealousy meter, random reactions, secret final question, and romantic ending.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <LoveButton
            type="button"
            variant="secondary"
            onClick={onPreviewGame}
          >
            <ExternalLink className="w-4 h-4" />
            Preview Game
          </LoveButton>
          <LoveButton type="submit" disabled={saving}>
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </LoveButton>
        </div>
      </div>

      {statusMsg && (
        <p className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-bold text-emerald-700">
          {statusMsg}
        </p>
      )}
      {errorMsg && (
        <p className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-bold text-rose-700">
          {errorMsg}
        </p>
      )}

      {/* General & Intro Settings */}
      <GlassCard className="p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-rose-100 pb-3">
          <h2 className="font-display text-xl font-bold text-rose-900">
            Introduction &amp; Jealousy Meter
          </h2>
          <label className="inline-flex items-center gap-2 text-sm font-bold text-rose-800 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.isGameEnabled}
              onChange={(e) =>
                setSettings({ ...settings, isGameEnabled: e.target.checked })
              }
              className="w-4 h-4 accent-rose-500"
            />
            Game Enabled
          </label>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs font-bold text-rose-700">
              Game Introduction Heading
            </span>
            <input
              type="text"
              value={settings.introHeading}
              onChange={(e) =>
                setSettings({ ...settings, introHeading: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-medium"
            />
          </label>

          <label className="block">
            <span className="text-xs font-bold text-rose-700">
              Jealousy Meter Starting Value (0–100)
            </span>
            <input
              type="number"
              min={0}
              max={100}
              value={settings.startingJealousy}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  startingJealousy: Number(e.target.value) || 0,
                })
              }
              className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-medium"
            />
          </label>
        </div>

        <label className="block">
          <span className="text-xs font-bold text-rose-700">
            Game Subtitle
          </span>
          <input
            type="text"
            value={settings.introSubtitle}
            onChange={(e) =>
              setSettings({ ...settings, introSubtitle: e.target.value })
            }
            className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-medium"
          />
        </label>

        <label className="block">
          <span className="text-xs font-bold text-rose-700">
            Introduction Speech Bubble
          </span>
          <input
            type="text"
            value={settings.introSpeech}
            onChange={(e) =>
              setSettings({ ...settings, introSpeech: e.target.value })
            }
            className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-medium"
          />
        </label>

        <label className="block">
          <span className="text-xs font-bold text-rose-700">
            &ldquo;Make My Boyfriend Happy&rdquo; Message
          </span>
          <input
            type="text"
            value={settings.makeHappyMessage}
            onChange={(e) =>
              setSettings({ ...settings, makeHappyMessage: e.target.value })
            }
            className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-medium"
          />
        </label>

        <label className="block">
          <span className="text-xs font-bold text-rose-700">
            Random Reaction Messages (one per line)
          </span>
          <textarea
            rows={4}
            value={settings.randomReactions.join('\n')}
            onChange={(e) =>
              setSettings({
                ...settings,
                randomReactions: e.target.value
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
            className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-medium"
          />
        </label>
      </GlassCard>

      {/* Secret Final Question Management */}
      <GlassCard className="p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-rose-900 border-b border-rose-100 pb-3">
          Secret Final Question Management
        </h2>

        <label className="block">
          <span className="text-xs font-bold text-rose-700">
            Envelope Teaser Message
          </span>
          <input
            type="text"
            value={settings.secretTeaser}
            onChange={(e) =>
              setSettings({ ...settings, secretTeaser: e.target.value })
            }
            className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-medium"
          />
        </label>

        <label className="block">
          <span className="text-xs font-bold text-rose-700">
            Secret Final Question
          </span>
          <input
            type="text"
            value={settings.secretQuestion}
            onChange={(e) =>
              setSettings({ ...settings, secretQuestion: e.target.value })
            }
            className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-medium"
          />
        </label>

        <div className="space-y-3">
          {settings.secretOptions.map((opt, idx) => (
            <div
              key={opt.id}
              className="p-3.5 rounded-2xl bg-rose-50/60 border border-rose-100 space-y-2"
            >
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-purple-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {opt.id}
                </span>
                <input
                  type="text"
                  value={opt.text}
                  onChange={(e) => {
                    const next = [...settings.secretOptions];
                    next[idx] = { ...next[idx], text: e.target.value };
                    setSettings({ ...settings, secretOptions: next });
                  }}
                  className="flex-1 rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-sm font-medium"
                />
                <select
                  value={opt.expression}
                  onChange={(e) => {
                    const next = [...settings.secretOptions];
                    next[idx] = {
                      ...next[idx],
                      expression: e.target.value as JealousyMood,
                    };
                    setSettings({ ...settings, secretOptions: next });
                  }}
                  className="rounded-xl border border-rose-200 bg-white px-2 py-1.5 text-xs font-semibold"
                >
                  <option value="happy">Happy</option>
                  <option value="betrayed">Shocked</option>
                  <option value="confused">Teasing</option>
                  <option value="suspicious">Suspicious</option>
                </select>
              </div>
              <input
                type="text"
                value={opt.reaction}
                onChange={(e) => {
                  const next = [...settings.secretOptions];
                  next[idx] = { ...next[idx], reaction: e.target.value };
                  setSettings({ ...settings, secretOptions: next });
                }}
                className="w-full rounded-xl border border-rose-100 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium"
              />
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Final Romantic Surprise Copy */}
      <GlassCard className="p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-rose-900 border-b border-rose-100 pb-3">
          Final Romantic Surprise Message
        </h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs font-bold text-rose-700">Heading</span>
            <input
              type="text"
              value={settings.finalHeading}
              onChange={(e) =>
                setSettings({ ...settings, finalHeading: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-medium"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-rose-700">Subtitle</span>
            <input
              type="text"
              value={settings.finalSubtitle}
              onChange={(e) =>
                setSettings({ ...settings, finalSubtitle: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-medium"
            />
          </label>
        </div>

        <label className="block">
          <span className="text-xs font-bold text-rose-700">
            Message Paragraphs (one per line)
          </span>
          <textarea
            rows={4}
            value={settings.finalParagraphs.join('\n')}
            onChange={(e) =>
              setSettings({
                ...settings,
                finalParagraphs: e.target.value
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
            className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-medium"
          />
        </label>

        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs font-bold text-rose-700">
              Closing Line
            </span>
            <input
              type="text"
              value={settings.finalClosingLine}
              onChange={(e) =>
                setSettings({ ...settings, finalClosingLine: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-medium"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-rose-700">Footer</span>
            <input
              type="text"
              value={settings.finalFooter}
              onChange={(e) =>
                setSettings({ ...settings, finalFooter: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-medium"
            />
          </label>
        </div>
      </GlassCard>
    </form>
  );
};
