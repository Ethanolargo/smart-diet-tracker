import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../AuthContext';
import Navbar from '../components/Navbar';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function Calendar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [logMap, setLogMap] = useState({});
  const [loading, setLoading] = useState(true);

  const [selectedDate, setSelectedDate] = useState(null);
  const [form, setForm] = useState({ morningWeight: '', calories: '', didGood: false });
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get('/logs');
        const map = {};
        for (const log of res.data) {
          map[log.date] = log;
        }
        setLogMap(map);
      } catch {
        logout();
        navigate('/login');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  }

  function nextMonth() {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  }

  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [
    ...Array(firstDayOfWeek).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  function dateKey(day) {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  const todayKey = now.toISOString().split('T')[0];

  function openModal(key) {
    const log = logMap[key];
    setForm({
      morningWeight: log?.morningWeight ?? '',
      calories: log?.calories ?? '',
      didGood: log?.didGood ?? false,
    });
    setModalError('');
    setSelectedDate(key);
  }

  function closeModal() {
    setSelectedDate(null);
    setModalError('');
  }

  async function handleSave() {
    setSaving(true);
    setModalError('');
    try {
      const res = await api.post(`/logs/${selectedDate}`, {
        morningWeight: form.morningWeight !== '' ? form.morningWeight : undefined,
        calories: form.calories !== '' ? form.calories : undefined,
        didGood: form.didGood,
      });
      setLogMap(prev => ({ ...prev, [selectedDate]: res.data }));
      closeModal();
    } catch {
      setModalError('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  // Summary stats for the visible month
  const monthLogs = Array.from({ length: daysInMonth }, (_, i) => logMap[dateKey(i + 1)]).filter(Boolean);
  const goodDays = monthLogs.filter(l => l.didGood).length;
  const avgCalories = monthLogs.filter(l => l.calories).length
    ? Math.round(monthLogs.filter(l => l.calories).reduce((s, l) => s + l.calories, 0) / monthLogs.filter(l => l.calories).length)
    : null;
  const weightEntries = monthLogs.filter(l => l.morningWeight);
  const startW = weightEntries[0]?.morningWeight;
  const endW = weightEntries[weightEntries.length - 1]?.morningWeight;
  const monthChange = startW && endW ? (endW - startW).toFixed(1) : null;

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

        {/* Month navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={prevMonth}
            className="text-gray-400 hover:text-white transition px-3 py-2 rounded-lg hover:bg-gray-800 text-lg"
          >
            ←
          </button>
          <h1 className="text-2xl font-bold text-white">
            {MONTHS[month]} {year}
          </h1>
          <button
            onClick={nextMonth}
            className="text-gray-400 hover:text-white transition px-3 py-2 rounded-lg hover:bg-gray-800 text-lg"
          >
            →
          </button>
        </div>

        {/* Month summary bar */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-gray-900 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-green-400">{goodDays}</div>
            <div className="text-xs text-gray-500 mt-0.5">good days</div>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-blue-400">
              {avgCalories ? avgCalories.toLocaleString() : '—'}
            </div>
            <div className="text-xs text-gray-500 mt-0.5">avg cal/day</div>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 text-center">
            <div className={`text-2xl font-bold ${monthChange === null ? 'text-gray-500' : parseFloat(monthChange) <= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {monthChange === null ? '—' : `${parseFloat(monthChange) > 0 ? '+' : ''}${monthChange} lbs`}
            </div>
            <div className="text-xs text-gray-500 mt-0.5">weight change</div>
          </div>
        </div>

        {/* Calendar grid */}
        <div className="bg-gray-900 rounded-2xl p-4">
          {/* Day-of-week headers */}
          <div className="grid grid-cols-7 mb-2">
            {DAYS.map(d => (
              <div key={d} className="text-center text-xs text-gray-500 font-medium py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Cells */}
          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, i) => {
              if (!day) return <div key={`blank-${i}`} />;

              const key = dateKey(day);
              const log = logMap[key];
              const isToday = key === todayKey;
              const isFuture = key > todayKey;

              return (
                <div
                  key={key}
                  onClick={() => !isFuture && openModal(key)}
                  className={`rounded-xl p-2 min-h-[80px] flex flex-col border transition ${
                    isFuture
                      ? 'border-transparent cursor-default'
                      : isToday
                      ? 'border-green-500/50 bg-green-500/5 cursor-pointer hover:bg-green-500/10'
                      : log?.didGood
                      ? 'border-green-800 bg-green-950/40 cursor-pointer hover:bg-green-950/60'
                      : log
                      ? 'border-gray-700 bg-gray-800/50 cursor-pointer hover:bg-gray-700/50'
                      : 'border-gray-800/50 cursor-pointer hover:bg-gray-800/30'
                  }`}
                >
                  {/* Day number */}
                  <div className={`text-xs font-semibold mb-1 ${isToday ? 'text-green-400' : 'text-gray-400'}`}>
                    {day}
                    {isToday && <span className="ml-1 text-green-500">·</span>}
                  </div>

                  {log ? (
                    <div className="space-y-0.5 flex-1">
                      {log.morningWeight && (
                        <div className="text-xs text-white font-medium leading-tight">
                          {log.morningWeight} <span className="text-gray-500">lbs</span>
                        </div>
                      )}
                      {log.calories && (
                        <div className="text-xs text-blue-300 leading-tight">
                          {log.calories.toLocaleString()} <span className="text-gray-500">cal</span>
                        </div>
                      )}
                      <div className="text-xs mt-1">
                        {log.didGood ? '✅' : '❌'}
                      </div>
                    </div>
                  ) : (
                    !isFuture && (
                      <div className="text-xs text-gray-700 mt-1">no log</div>
                    )
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="flex gap-6 text-xs text-gray-500 px-1">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded border border-green-800 bg-green-950/40" />
            Good day logged
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded border border-gray-700 bg-gray-800/50" />
            Day logged
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded border border-gray-800/50" />
            No log
          </div>
        </div>
      </main>

      {/* Edit Modal */}
      {selectedDate && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
          <div className="bg-gray-900 rounded-2xl p-6 w-full max-w-sm space-y-5">
            <h2 className="text-lg font-bold text-white">
              Log for {selectedDate}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Morning Weight (lbs)</label>
                <input
                  type="number"
                  step="0.1"
                  value={form.morningWeight}
                  onChange={e => setForm(f => ({ ...f, morningWeight: e.target.value }))}
                  placeholder="e.g. 185.2"
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-green-500"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">Calories</label>
                <input
                  type="number"
                  value={form.calories}
                  onChange={e => setForm(f => ({ ...f, calories: e.target.value }))}
                  placeholder="e.g. 2000"
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-green-500"
                />
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="didGood"
                  checked={form.didGood}
                  onChange={e => setForm(f => ({ ...f, didGood: e.target.checked }))}
                  className="w-4 h-4 accent-green-500"
                />
                <label htmlFor="didGood" className="text-sm text-gray-300">Good day</label>
              </div>
            </div>

            {modalError && <p className="text-red-400 text-xs">{modalError}</p>}

            <div className="flex gap-3 pt-1">
              <button
                onClick={closeModal}
                className="flex-1 py-2 rounded-lg border border-gray-700 text-gray-400 text-sm hover:bg-gray-800 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-2 rounded-lg bg-green-600 hover:bg-green-500 text-white text-sm font-medium transition disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
