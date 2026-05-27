import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../AuthContext';
import Navbar from '../components/Navbar';
import { calculateMacros } from '../utils/macros';

const GOALS = [
  { value: 'loseFat',     label: 'Lose fat',     emoji: '🔥' },
  { value: 'maintain',    label: 'Maintain',     emoji: '⚖️' },
  { value: 'buildMuscle', label: 'Build muscle', emoji: '💪' },
];

const ACTIVITY_LEVELS = [
  { value: 'sedentary',  label: 'Sedentary',         sub: 'Little/no exercise' },
  { value: 'light',      label: 'Lightly active',     sub: '1–3 days/week' },
  { value: 'moderate',   label: 'Moderately active',  sub: '3–5 days/week' },
  { value: 'active',     label: 'Very active',        sub: '6–7 days/week' },
  { value: 'veryActive', label: 'Extra active',       sub: 'Physical job + daily training' },
];

const GOAL_LABELS = {
  loseFat:     'Lose fat',
  maintain:    'Maintain',
  buildMuscle: 'Build muscle',
};

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(null);
  const [currentWeight, setCurrentWeight] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const [profileRes, logsRes] = await Promise.all([
          api.get('/profile'),
          api.get('/logs'),
        ]);

        if (!profileRes.data) { navigate('/setup'); return; }

        const p = profileRes.data;
        setForm({
          heightFeet:   String(p.heightFeet),
          heightInches: String(p.heightInches),
          startWeight:  String(p.startWeight),
          goalWeight:   String(p.goalWeight),
          age:          String(p.age),
          gender:       p.gender,
          activityLevel: p.activityLevel,
          goal:         p.goal,
          bodyFat:      p.bodyFat != null ? String(p.bodyFat) : '',
        });

        // use most recent logged weight, fall back to startWeight
        const latest = [...logsRes.data].reverse().find(l => l.morningWeight);
        setCurrentWeight(latest?.morningWeight ?? p.startWeight);
      } catch {
        navigate('/login');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function set(field, value) {
    setForm(f => ({ ...f, [field]: value }));
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      await api.put('/profile', form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

  // Live macro calculation from the current form values
  const macros = form && currentWeight && form.gender && form.activityLevel && form.goal
    ? calculateMacros(
        {
          heightFeet:   parseInt(form.heightFeet) || 0,
          heightInches: parseInt(form.heightInches) || 0,
          age:          parseInt(form.age) || 0,
          gender:       form.gender,
          activityLevel: form.activityLevel,
          goal:         form.goal,
          bodyFat:      form.bodyFat ? parseFloat(form.bodyFat) : null,
        },
        currentWeight
      )
    : null;

  const inputClass = 'w-full bg-gray-800 text-white rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-green-500';

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <p className="text-gray-400">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-1">Profile</h1>
        <p className="text-gray-500 text-sm mb-8">Edit your stats — macros update live as you change values</p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* ── Edit form ── */}
          <form onSubmit={handleSave} className="bg-gray-900 rounded-2xl p-6 space-y-5">
            <h2 className="font-semibold text-gray-200">Your stats</h2>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-4 py-3">
                {error}
              </div>
            )}

            {/* Age + Gender */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Age</label>
                <input type="number" className={inputClass} value={form.age}
                  onChange={e => set('age', e.target.value)} required />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Biological sex</label>
                <select className={inputClass} value={form.gender} onChange={e => set('gender', e.target.value)} required>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
            </div>

            {/* Height */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">Height</label>
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <input type="number" className={inputClass} value={form.heightFeet}
                    onChange={e => set('heightFeet', e.target.value)} required />
                  <span className="absolute right-3 top-3 text-gray-500 text-sm">ft</span>
                </div>
                <div className="relative flex-1">
                  <input type="number" className={inputClass} min="0" max="11" value={form.heightInches}
                    onChange={e => set('heightInches', e.target.value)} required />
                  <span className="absolute right-3 top-3 text-gray-500 text-sm">in</span>
                </div>
              </div>
            </div>

            {/* Weights */}
            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <label className="block text-xs text-gray-500 mb-1">Start weight</label>
                <input type="number" step="0.1" className={inputClass} value={form.startWeight}
                  onChange={e => set('startWeight', e.target.value)} required />
                <span className="absolute right-3 bottom-3 text-gray-500 text-sm">lbs</span>
              </div>
              <div className="relative">
                <label className="block text-xs text-gray-500 mb-1">Goal weight</label>
                <input type="number" step="0.1" className={inputClass} value={form.goalWeight}
                  onChange={e => set('goalWeight', e.target.value)} required />
                <span className="absolute right-3 bottom-3 text-gray-500 text-sm">lbs</span>
              </div>
            </div>

            {/* Body fat (optional) */}
            <div className="relative">
              <label className="block text-xs text-gray-500 mb-1">
                Body fat % <span className="text-gray-600">(optional — improves accuracy)</span>
              </label>
              <input type="number" step="0.1" min="3" max="60" className={inputClass}
                placeholder="e.g. 18"
                value={form.bodyFat}
                onChange={e => set('bodyFat', e.target.value)} />
              <span className="absolute right-3 bottom-3 text-gray-500 text-sm">%</span>
            </div>

            {/* Activity level */}
            <div>
              <label className="block text-xs text-gray-500 mb-2">Activity level</label>
              <select className={inputClass} value={form.activityLevel}
                onChange={e => set('activityLevel', e.target.value)} required>
                {ACTIVITY_LEVELS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label} — {opt.sub}</option>
                ))}
              </select>
            </div>

            {/* Goal */}
            <div>
              <label className="block text-xs text-gray-500 mb-2">Your goal</label>
              <div className="grid grid-cols-3 gap-2">
                {GOALS.map(opt => (
                  <button type="button" key={opt.value} onClick={() => set('goal', opt.value)}
                    className={`p-3 rounded-xl border-2 text-center transition ${
                      form.goal === opt.value
                        ? 'border-green-500 bg-green-500/10'
                        : 'border-gray-700 hover:border-gray-600'
                    }`}>
                    <div className="text-xl mb-1">{opt.emoji}</div>
                    <div className="text-xs font-semibold text-white">{opt.label}</div>
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" disabled={saving}
              className="w-full bg-green-500 hover:bg-green-400 text-black font-semibold py-3 rounded-lg transition disabled:opacity-50">
              {saving ? 'Saving...' : saved ? '✓ Saved' : 'Save changes'}
            </button>
          </form>

          {/* ── Macro panel ── */}
          <div className="space-y-4">
            {macros ? (
              <>
                {/* Goal badge */}
                <div className="bg-gray-900 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-semibold text-gray-200">Your numbers</h2>
                    <span className="text-xs bg-green-500/20 text-green-400 border border-green-500/30 px-2.5 py-1 rounded-full">
                      {GOALS.find(g => g.value === form.goal)?.emoji} {GOAL_LABELS[form.goal]}
                    </span>
                  </div>

                  {/* BMR / TDEE / Target */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b border-gray-800">
                      <div>
                        <div className="text-sm text-white font-medium">BMR</div>
                        <div className="text-xs text-gray-500">Calories burned at complete rest</div>
                      </div>
                      <div className="text-lg font-bold text-gray-200">{macros.bmr.toLocaleString()}</div>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-800">
                      <div>
                        <div className="text-sm text-white font-medium">TDEE</div>
                        <div className="text-xs text-gray-500">Total daily burn with your activity</div>
                      </div>
                      <div className="text-lg font-bold text-gray-200">{macros.tdee.toLocaleString()}</div>
                    </div>
                    <div className="flex justify-between items-center py-2">
                      <div>
                        <div className="text-sm text-white font-medium">Target calories</div>
                        <div className="text-xs text-gray-500">
                          {form.goal === 'loseFat' && 'TDEE − 500 (1 lb/week deficit)'}
                          {form.goal === 'buildMuscle' && 'TDEE + 300 (lean bulk surplus)'}
                          {form.goal === 'maintain' && 'Equal to your TDEE'}
                        </div>
                      </div>
                      <div className="text-xl font-black text-green-400">{macros.targetCalories.toLocaleString()}</div>
                    </div>
                  </div>
                </div>

                {/* Macros */}
                <div className="bg-gray-900 rounded-2xl p-5">
                  <h2 className="font-semibold text-gray-200 mb-4">Daily macros</h2>
                  <div className="grid grid-cols-3 gap-3">
                    <MacroCard label="Protein" grams={macros.protein} color="text-red-400" bg="bg-red-500/10" border="border-red-500/20" cal={macros.protein * 4} />
                    <MacroCard label="Carbs"   grams={macros.carbs}   color="text-yellow-400" bg="bg-yellow-500/10" border="border-yellow-500/20" cal={macros.carbs * 4} />
                    <MacroCard label="Fat"     grams={macros.fat}     color="text-blue-400" bg="bg-blue-500/10" border="border-blue-500/20" cal={macros.fat * 9} />
                  </div>

                  {/* Macro bar */}
                  <div className="mt-4 flex h-2 rounded-full overflow-hidden gap-0.5">
                    {(() => {
                      const total = macros.protein * 4 + macros.carbs * 4 + macros.fat * 9;
                      return (
                        <>
                          <div className="bg-red-400 rounded-full" style={{ width: `${(macros.protein * 4 / total) * 100}%` }} />
                          <div className="bg-yellow-400 rounded-full" style={{ width: `${(macros.carbs * 4 / total) * 100}%` }} />
                          <div className="bg-blue-400 rounded-full" style={{ width: `${(macros.fat * 9 / total) * 100}%` }} />
                        </>
                      );
                    })()}
                  </div>
                  <div className="flex justify-between text-xs text-gray-600 mt-1">
                    <span>Protein</span><span>Carbs</span><span>Fat</span>
                  </div>
                </div>

                {/* Formula note */}
                <div className="bg-gray-900/50 rounded-xl px-4 py-3 text-xs text-gray-600">
                  {form.bodyFat
                    ? 'Using Katch-McArdle formula (body fat % provided — most accurate).'
                    : 'Using Mifflin-St Jeor formula. Add body fat % for more accurate results.'}
                  {' '}Based on your most recently logged weight ({currentWeight} lbs).
                </div>
              </>
            ) : (
              <div className="bg-gray-900 rounded-2xl p-8 flex items-center justify-center text-gray-600 text-sm text-center">
                Fill in all fields on the left to see your calculated macros
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function MacroCard({ label, grams, color, bg, border, cal }) {
  return (
    <div className={`rounded-xl p-3 border ${bg} ${border} text-center`}>
      <div className={`text-2xl font-black ${color}`}>{grams}g</div>
      <div className="text-xs text-gray-400 font-medium mt-0.5">{label}</div>
      <div className="text-xs text-gray-600 mt-0.5">{cal} cal</div>
    </div>
  );
}
