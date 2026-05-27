import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import api from '../api';
import { useAuth } from '../AuthContext';
import Navbar from '../components/Navbar';

export default function Dashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [logs, setLogs] = useState([]);
  const [todayLog, setTodayLog] = useState(null);
  const [streak, setStreak] = useState(0);
  const [todayForm, setTodayForm] = useState({ morningWeight: '', calories: '' });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [profileRes, logsRes, todayRes, streakRes] = await Promise.all([
          api.get('/profile'),
          api.get('/logs'),
          api.get('/logs/today'),
          api.get('/logs/streak'),
        ]);

        if (!profileRes.data) {
          navigate('/setup');
          return;
        }

        setProfile(profileRes.data);
        setLogs(logsRes.data);
        setStreak(streakRes.data.streak);

        if (todayRes.data) {
          setTodayLog(todayRes.data);
          setTodayForm({
            morningWeight: todayRes.data.morningWeight ?? '',
            calories: todayRes.data.calories ?? '',
          });
        }
      } catch {
        // token invalid, force logout
        logout();
        navigate('/login');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function saveToday(overrides = {}) {
    setSaving(true);
    try {
      const res = await api.post('/logs', { ...todayForm, ...overrides });
      setTodayLog(res.data);
      // refresh streak
      const streakRes = await api.get('/logs/streak');
      setStreak(streakRes.data.streak);
      // refresh logs list
      const logsRes = await api.get('/logs');
      setLogs(logsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  // Chart data - last 30 days for weight, last 14 days for calories
  const weightData = logs
    .filter((l) => l.morningWeight)
    .slice(-30)
    .map((l) => ({ date: l.date.slice(5), weight: l.morningWeight }));

  const calorieData = logs
    .filter((l) => l.calories)
    .slice(-14)
    .map((l) => ({ date: l.date.slice(5), calories: l.calories }));

  // Progress calculation
  const latestWeight =
    [...logs].reverse().find((l) => l.morningWeight)?.morningWeight ?? profile?.startWeight;

  const totalToLose = profile ? profile.startWeight - profile.goalWeight : 0;
  const lost = profile ? profile.startWeight - (latestWeight ?? profile.startWeight) : 0;
  const progressPercent = totalToLose > 0 ? Math.min(100, Math.max(0, (lost / totalToLose) * 100)) : 0;

  const heightLabel = profile
    ? `${profile.heightFeet}'${profile.heightInches}"`
    : '';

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

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">

        {/* Top row: streak + profile stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Streak */}
          <div className="bg-gray-900 rounded-2xl p-5 flex flex-col items-center justify-center text-center">
            <div className="text-5xl font-black text-green-400">{streak}</div>
            <div className="text-gray-400 text-sm mt-1">day streak</div>
            <div className="mt-3 text-2xl">{streak > 0 ? '🔥' : '—'}</div>
          </div>

          {/* Profile stats */}
          <div className="sm:col-span-2 bg-gray-900 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-gray-200">Your stats</h2>
              <span className="text-gray-500 text-xs">{heightLabel} &bull; Age {profile?.age}</span>
            </div>
            <div className="flex gap-6 text-sm mb-4">
              <div>
                <div className="text-gray-500 text-xs mb-0.5">Start</div>
                <div className="font-bold text-white">{profile?.startWeight} lbs</div>
              </div>
              <div>
                <div className="text-gray-500 text-xs mb-0.5">Current</div>
                <div className="font-bold text-green-400">{latestWeight?.toFixed(1) ?? '—'} lbs</div>
              </div>
              <div>
                <div className="text-gray-500 text-xs mb-0.5">Goal</div>
                <div className="font-bold text-white">{profile?.goalWeight} lbs</div>
              </div>
              <div>
                <div className="text-gray-500 text-xs mb-0.5">Lost</div>
                <div className="font-bold text-green-400">{lost > 0 ? `-${lost.toFixed(1)}` : '0'} lbs</div>
              </div>
            </div>
            {/* progress bar */}
            <div className="w-full bg-gray-800 rounded-full h-2">
              <div
                className="bg-green-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="text-xs text-gray-500 mt-1 text-right">{progressPercent.toFixed(0)}% to goal</div>
          </div>
        </div>

        {/* Today's log */}
        <div className="bg-gray-900 rounded-2xl p-5">
          <h2 className="font-semibold text-gray-200 mb-4">Today's log</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Morning weight */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">Morning weight (lbs)</label>
              <input
                type="number"
                step="0.1"
                className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-green-500"
                placeholder="e.g. 183.5"
                value={todayForm.morningWeight}
                onChange={(e) => setTodayForm({ ...todayForm, morningWeight: e.target.value })}
              />
            </div>

            {/* Calories */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">Calories eaten</label>
              <input
                type="number"
                className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-green-500"
                placeholder="e.g. 1800"
                value={todayForm.calories}
                onChange={(e) => setTodayForm({ ...todayForm, calories: e.target.value })}
              />
            </div>

            {/* Save */}
            <div className="flex items-end">
              <button
                onClick={() => saveToday()}
                disabled={saving}
                className="w-full bg-green-500 hover:bg-green-400 text-black font-semibold py-3 rounded-lg transition disabled:opacity-50 text-sm"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>

          {/* Did good buttons */}
          <div className="mt-5">
            <p className="text-xs text-gray-500 mb-2">How did today go?</p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => saveToday({ didGood: true })}
                disabled={saving}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition border-2 ${
                  todayLog?.didGood === true
                    ? 'bg-green-500/20 border-green-500 text-green-400'
                    : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-green-700 hover:text-green-400'
                }`}
              >
                <span className="text-xl">✅</span>
                Good day
              </button>
              <button
                onClick={() => saveToday({ didGood: false })}
                disabled={saving}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition border-2 ${
                  todayLog && todayLog.didGood === false
                    ? 'bg-red-500/20 border-red-500 text-red-400'
                    : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-red-700 hover:text-red-400'
                }`}
              >
                <span className="text-xl">❌</span>
                Bad day
              </button>
              {todayLog?.didGood === true && (
                <span className="text-gray-500 text-xs">Streak is counting this day</span>
              )}
            </div>
          </div>
        </div>

        {/* Charts */}
        {weightData.length > 1 && (
          <div className="bg-gray-900 rounded-2xl p-5">
            <h2 className="font-semibold text-gray-200 mb-4">Weight progress</h2>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={weightData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" tick={{ fill: '#9CA3AF', fontSize: 11 }} />
                <YAxis
                  domain={['auto', 'auto']}
                  tick={{ fill: '#9CA3AF', fontSize: 11 }}
                  unit=" lbs"
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: 8 }}
                  labelStyle={{ color: '#9CA3AF' }}
                  itemStyle={{ color: '#4ADE80' }}
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="#4ADE80"
                  strokeWidth={2}
                  dot={{ fill: '#4ADE80', r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {calorieData.length > 1 && (
          <div className="bg-gray-900 rounded-2xl p-5">
            <h2 className="font-semibold text-gray-200 mb-4">Calorie intake (last 14 days)</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={calorieData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" tick={{ fill: '#9CA3AF', fontSize: 11 }} />
                <YAxis tick={{ fill: '#9CA3AF', fontSize: 11 }} unit=" cal" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: 8 }}
                  labelStyle={{ color: '#9CA3AF' }}
                  itemStyle={{ color: '#60A5FA' }}
                />
                <Bar dataKey="calories" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {weightData.length <= 1 && calorieData.length <= 1 && (
          <div className="bg-gray-900 rounded-2xl p-8 text-center text-gray-500 text-sm">
            Charts will appear once you have a few days of data logged.
          </div>
        )}
      </main>
    </div>
  );
}
