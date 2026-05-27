import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../AuthContext';

const GOALS = [
  { value: 'loseFat',     label: 'Lose fat',      description: 'Calorie deficit, high protein to protect muscle' },
  { value: 'maintain',    label: 'Maintain',       description: 'Eat at maintenance, balanced macros' },
  { value: 'buildMuscle', label: 'Build muscle',   description: 'Calorie surplus, high protein and carbs' },
];

const ACTIVITY_LEVELS = [
  { value: 'sedentary',  label: 'Sedentary',      sub: 'Desk job, little or no exercise' },
  { value: 'light',      label: 'Lightly active',  sub: 'Light exercise 1–3 days/week' },
  { value: 'moderate',   label: 'Moderately active', sub: 'Moderate exercise 3–5 days/week' },
  { value: 'active',     label: 'Very active',     sub: 'Hard exercise 6–7 days/week' },
  { value: 'veryActive', label: 'Extra active',    sub: 'Physical job + hard daily exercise' },
];

export default function Setup() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    heightFeet: '',
    heightInches: '',
    startWeight: '',
    goalWeight: '',
    age: '',
    gender: '',
    activityLevel: '',
    goal: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function set(field, value) {
    setForm(f => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/profile', form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  }

  const inputClass = 'w-full bg-gray-800 text-white rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-green-500';

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg bg-gray-900 rounded-2xl p-8 shadow-xl">
        <h1 className="text-3xl font-bold text-white mb-1">
          Let's get you set up, {user?.name?.split(' ')[0]}
        </h1>
        <p className="text-gray-400 mb-8 text-sm">We only need this once — you can edit everything later</p>

        {error && (
          <div className="mb-4 bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-4 py-3">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Age + Gender */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Age</label>
              <input type="number" className={inputClass} placeholder="25"
                value={form.age} onChange={e => set('age', e.target.value)} required />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Biological sex</label>
              <select className={inputClass} value={form.gender} onChange={e => set('gender', e.target.value)} required>
                <option value="">Select...</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
          </div>

          {/* Height */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">Height</label>
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <input type="number" className={inputClass} placeholder="5"
                  value={form.heightFeet} onChange={e => set('heightFeet', e.target.value)} required />
                <span className="absolute right-3 top-3 text-gray-500 text-sm">ft</span>
              </div>
              <div className="flex-1 relative">
                <input type="number" className={inputClass} placeholder="10" min="0" max="11"
                  value={form.heightInches} onChange={e => set('heightInches', e.target.value)} required />
                <span className="absolute right-3 top-3 text-gray-500 text-sm">in</span>
              </div>
            </div>
          </div>

          {/* Weights */}
          <div className="grid grid-cols-2 gap-3">
            <div className="relative">
              <label className="block text-sm text-gray-400 mb-1">Current weight</label>
              <input type="number" step="0.1" className={inputClass} placeholder="185"
                value={form.startWeight} onChange={e => set('startWeight', e.target.value)} required />
              <span className="absolute right-3 bottom-3 text-gray-500 text-sm">lbs</span>
            </div>
            <div className="relative">
              <label className="block text-sm text-gray-400 mb-1">Goal weight</label>
              <input type="number" step="0.1" className={inputClass} placeholder="165"
                value={form.goalWeight} onChange={e => set('goalWeight', e.target.value)} required />
              <span className="absolute right-3 bottom-3 text-gray-500 text-sm">lbs</span>
            </div>
          </div>

          {/* Activity level */}
          <div>
            <label className="block text-sm text-gray-400 mb-2">Activity level</label>
            <div className="space-y-2">
              {ACTIVITY_LEVELS.map(opt => (
                <label key={opt.value}
                  className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition ${
                    form.activityLevel === opt.value
                      ? 'border-green-500 bg-green-500/10'
                      : 'border-gray-700 hover:border-gray-600'
                  }`}>
                  <input type="radio" name="activityLevel" value={opt.value} className="hidden"
                    checked={form.activityLevel === opt.value}
                    onChange={() => set('activityLevel', opt.value)} required />
                  <div className={`w-3 h-3 rounded-full border-2 flex-shrink-0 ${
                    form.activityLevel === opt.value ? 'bg-green-500 border-green-500' : 'border-gray-500'
                  }`} />
                  <div>
                    <div className="text-sm text-white font-medium">{opt.label}</div>
                    <div className="text-xs text-gray-500">{opt.sub}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Goal */}
          <div>
            <label className="block text-sm text-gray-400 mb-2">Your goal</label>
            <div className="grid grid-cols-3 gap-2">
              {GOALS.map(opt => (
                <button type="button" key={opt.value}
                  onClick={() => set('goal', opt.value)}
                  className={`p-3 rounded-xl border-2 text-left transition ${
                    form.goal === opt.value
                      ? 'border-green-500 bg-green-500/10'
                      : 'border-gray-700 hover:border-gray-600'
                  }`}>
                  <div className="text-sm font-semibold text-white">{opt.label}</div>
                  <div className="text-xs text-gray-500 mt-0.5 leading-tight">{opt.description}</div>
                </button>
              ))}
            </div>
          </div>

          <button type="submit" disabled={loading || !form.goal || !form.activityLevel || !form.gender}
            className="w-full bg-green-500 hover:bg-green-400 text-black font-semibold py-3 rounded-lg transition disabled:opacity-40 mt-2">
            {loading ? 'Saving...' : "Let's go"}
          </button>
        </form>
      </div>
    </div>
  );
}
