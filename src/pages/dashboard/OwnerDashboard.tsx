import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Loader2, MapPin, Pencil, Plus, Star, Trash2, Utensils, Truck as TruckIcon } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { Modal } from '@/components/ui/Modal';
import { StarRating } from '@/components/ui/StarRating';
import { PriceRange } from '@/components/ui/PriceRange';
import { CUISINES, US_STATES, DAYS_OF_WEEK } from '@/types';
import type { FoodTruck, MenuItem, TruckLocation } from '@/types';
import type { LucideIcon } from 'lucide-react';

type Tab = 'overview' | 'menu' | 'locations';

export function OwnerDashboard() {
  const { user } = useAuth();
  const [trucks, setTrucks] = useState<FoodTruck[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTruck, setSelectedTruck] = useState<FoodTruck | null>(null);
  const [tab, setTab] = useState<Tab>('overview');
  const [showTruckModal, setShowTruckModal] = useState(false);
  const [editingTruck, setEditingTruck] = useState<FoodTruck | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('food_trucks')
      .select('*')
      .eq('owner_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setTrucks((data as FoodTruck[]) ?? []);
        setLoading(false);
        if (data && data.length > 0) setSelectedTruck(data[0] as FoodTruck);
      });
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="animate-spin text-brand-500" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-ink-900">Owner dashboard</h1>
          <p className="mt-1 text-ink-500">Manage your trucks, menus, and locations</p>
        </div>
        <button
          onClick={() => { setEditingTruck(null); setShowTruckModal(true); }}
          className="btn-primary"
        >
          <Plus size={18} /> Add truck
        </button>
      </div>

      {trucks.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="inline-flex p-4 rounded-2xl bg-brand-50 text-brand-400 mb-4">
            <TruckIcon size={32} />
          </div>
          <h3 className="font-display text-lg font-bold text-ink-900">No trucks yet</h3>
          <p className="mt-1 text-ink-500">Add your first food truck to get started.</p>
          <button onClick={() => { setEditingTruck(null); setShowTruckModal(true); }} className="mt-4 btn-primary">
            <Plus size={18} /> Add your first truck
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Truck list sidebar */}
          <div className="lg:col-span-1">
            <h2 className="text-sm font-semibold text-ink-500 uppercase tracking-wide mb-3">Your trucks</h2>
            <div className="space-y-2">
              {trucks.map((t) => (
                <button
                  key={t.id}
                  onClick={() => { setSelectedTruck(t); setTab('overview'); }}
                  className={`w-full text-left p-3 rounded-xl border transition-all ${
                    selectedTruck?.id === t.id
                      ? 'border-brand-300 bg-brand-50'
                      : 'border-ink-200 bg-white hover:border-ink-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg overflow-hidden bg-ink-100 flex-shrink-0">
                      {t.image_url && <img src={t.image_url} alt="" className="h-full w-full object-cover" />}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-ink-900 truncate">{t.name}</p>
                      <p className="text-xs text-ink-500">{t.cuisine_type} · {t.city}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Detail panel */}
          <div className="lg:col-span-3">
            {selectedTruck && (
              <div>
                {/* Tabs */}
                <div className="flex gap-1 mb-6 border-b border-ink-100">
                  {([
                    { key: 'overview', label: 'Overview', icon: TruckIcon },
                    { key: 'menu', label: 'Menu', icon: Utensils },
                    { key: 'locations', label: 'Locations', icon: MapPin },
                  ] as const).map(({ key, label, icon: Icon }) => (
                    <button
                      key={key}
                      onClick={() => setTab(key)}
                      className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                        tab === key
                          ? 'border-brand-500 text-brand-600'
                          : 'border-transparent text-ink-500 hover:text-ink-700'
                      }`}
                    >
                      <Icon size={16} /> {label}
                    </button>
                  ))}
                </div>

                {tab === 'overview' && (
                  <OverviewTab truck={selectedTruck} onEdit={() => { setEditingTruck(selectedTruck); setShowTruckModal(true); }} />
                )}
                {tab === 'menu' && <MenuTab truck={selectedTruck} />}
                {tab === 'locations' && <LocationsTab truck={selectedTruck} />}
              </div>
            )}
          </div>
        </div>
      )}

      {showTruckModal && (
        <TruckFormModal
          truck={editingTruck}
          onClose={() => setShowTruckModal(false)}
          onSaved={(truck) => {
            const exists = trucks.some((t) => t.id === truck.id);
            setTrucks(exists ? trucks.map((t) => (t.id === truck.id ? truck : t)) : [truck, ...trucks]);
            setSelectedTruck(truck);
            setShowTruckModal(false);
          }}
        />
      )}
    </div>
  );
}

function OverviewTab({ truck, onEdit }: { truck: FoodTruck; onEdit: () => void }) {
  return (
    <div className="card p-6">
      <div className="flex items-start justify-between mb-4">
        <h3 className="font-display text-lg font-bold text-ink-900">{truck.name}</h3>
        <button onClick={onEdit} className="btn-ghost text-sm">
          <Pencil size={16} /> Edit
        </button>
      </div>
      {truck.description && <p className="text-ink-600 text-sm leading-relaxed mb-4">{truck.description}</p>}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="Rating" value={Number(truck.rating).toFixed(1)} icon={Star} />
        <Stat label="Reviews" value={truck.review_count} icon={Star} />
        <Stat label="Status" value={truck.is_active ? 'Active' : 'Inactive'} icon={TruckIcon} />
        <Stat label="Price" value={'$'.repeat(truck.price_range)} icon={Utensils} />
      </div>
      <div className="mt-4 pt-4 border-t border-ink-100 flex flex-wrap gap-4 text-sm text-ink-500">
        <span><strong className="text-ink-700">Cuisine:</strong> {truck.cuisine_type || '—'}</span>
        <span><strong className="text-ink-700">City:</strong> {truck.city || '—'}, {truck.state || '—'}</span>
        {truck.phone && <span><strong className="text-ink-700">Phone:</strong> {truck.phone}</span>}
      </div>
      <div className="mt-4 pt-4 border-t border-ink-100">
        <Link to={`/trucks/${truck.id}`} className="text-sm font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1">
          View public listing <ExternalLink size={14} />
        </Link>
      </div>
    </div>
  );
}

function Stat({ label, value, icon: Icon }: { label: string; value: string | number; icon: LucideIcon }) {
  return (
    <div className="p-3 rounded-xl bg-ink-50">
      <Icon size={16} className="text-brand-400 mb-1" />
      <p className="font-display text-lg font-bold text-ink-900">{value}</p>
      <p className="text-xs text-ink-500">{label}</p>
    </div>
  );
}

function MenuTab({ truck }: { truck: FoodTruck }) {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<MenuItem | null>(null);

  function load() {
    supabase.from('menu_items').select('*').eq('truck_id', truck.id).order('created_at', { ascending: false })
      .then(({ data }) => { setItems((data as MenuItem[]) ?? []); setLoading(false); });
  }

  useEffect(() => { load(); }, [truck.id]);

  async function deleteItem(id: string) {
    await supabase.from('menu_items').delete().eq('id', id);
    setItems(items.filter((i) => i.id !== id));
  }

  async function toggleAvailability(item: MenuItem) {
    await supabase.from('menu_items').update({ is_available: !item.is_available }).eq('id', item.id);
    setItems(items.map((i) => (i.id === item.id ? { ...i, is_available: !i.is_available } : i)));
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-lg font-bold text-ink-900">Menu items ({items.length})</h3>
        <button onClick={() => { setEditing(null); setShowModal(true); }} className="btn-primary text-sm">
          <Plus size={16} /> Add item
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-8"><Loader2 size={24} className="animate-spin text-brand-500" /></div>
      ) : items.length === 0 ? (
        <div className="card p-8 text-center">
          <Utensils size={32} className="mx-auto text-ink-300 mb-2" />
          <p className="text-ink-500">No menu items yet. Add your first dish!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="card p-4 flex items-center gap-4">
              {item.image_url && (
                <div className="h-14 w-14 rounded-lg overflow-hidden bg-ink-100 flex-shrink-0">
                  <img src={item.image_url} alt="" className="h-full w-full object-cover" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-ink-900">{item.name}</p>
                <p className="text-sm text-ink-500">{item.category} · ${item.price.toFixed(2)}</p>
              </div>
              <button
                onClick={() => toggleAvailability(item)}
                className={`badge ${item.is_available ? 'bg-green-100 text-green-700' : 'bg-ink-100 text-ink-500'}`}
              >
                {item.is_available ? 'Available' : 'Hidden'}
              </button>
              <button onClick={() => { setEditing(item); setShowModal(true); }} className="btn-ghost p-2" aria-label="Edit">
                <Pencil size={16} />
              </button>
              <button onClick={() => deleteItem(item.id)} className="btn-ghost p-2 text-red-500 hover:bg-red-50" aria-label="Delete">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <MenuItemModal
          truckId={truck.id}
          item={editing}
          onClose={() => setShowModal(false)}
          onSaved={(item) => {
            const exists = items.some((i) => i.id === item.id);
            setItems(exists ? items.map((i) => (i.id === item.id ? item : i)) : [item, ...items]);
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
}

function LocationsTab({ truck }: { truck: FoodTruck }) {
  const [locations, setLocations] = useState<TruckLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<TruckLocation | null>(null);

  function load() {
    supabase.from('truck_locations').select('*').eq('truck_id', truck.id).order('is_current', { ascending: false })
      .then(({ data }) => { setLocations((data as TruckLocation[]) ?? []); setLoading(false); });
  }

  useEffect(() => { load(); }, [truck.id]);

  async function deleteLocation(id: string) {
    await supabase.from('truck_locations').delete().eq('id', id);
    setLocations(locations.filter((l) => l.id !== id));
  }

  async function toggleCurrent(loc: TruckLocation) {
    if (loc.is_current) {
      await supabase.from('truck_locations').update({ is_current: false }).eq('id', loc.id);
    } else {
      await supabase.from('truck_locations').update({ is_current: false }).eq('truck_id', truck.id);
      await supabase.from('truck_locations').update({ is_current: true }).eq('id', loc.id);
    }
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-lg font-bold text-ink-900">Locations ({locations.length})</h3>
        <button onClick={() => { setEditing(null); setShowModal(true); }} className="btn-primary text-sm">
          <Plus size={16} /> Add location
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-8"><Loader2 size={24} className="animate-spin text-brand-500" /></div>
      ) : locations.length === 0 ? (
        <div className="card p-8 text-center">
          <MapPin size={32} className="mx-auto text-ink-300 mb-2" />
          <p className="text-ink-500">No locations yet. Add where customers can find you!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {locations.map((loc) => (
            <div key={loc.id} className="card p-4 flex items-center gap-4">
              <div className={`p-2 rounded-lg ${loc.is_current ? 'bg-green-50 text-green-600' : 'bg-ink-100 text-ink-500'}`}>
                <MapPin size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-ink-900 text-sm">{loc.address || 'Location'}</p>
                <p className="text-sm text-ink-500">
                  {loc.city}, {loc.state}
                  {loc.day_of_week !== null && ` · ${DAYS_OF_WEEK[loc.day_of_week]}`}
                </p>
              </div>
              <button
                onClick={() => toggleCurrent(loc)}
                className={`badge ${loc.is_current ? 'bg-green-100 text-green-700' : 'bg-ink-100 text-ink-500 hover:bg-ink-200'}`}
              >
                {loc.is_current ? 'Live now' : 'Set live'}
              </button>
              <button onClick={() => { setEditing(loc); setShowModal(true); }} className="btn-ghost p-2" aria-label="Edit">
                <Pencil size={16} />
              </button>
              <button onClick={() => deleteLocation(loc.id)} className="btn-ghost p-2 text-red-500 hover:bg-red-50" aria-label="Delete">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <LocationModal
          truckId={truck.id}
          location={editing}
          onClose={() => setShowModal(false)}
          onSaved={() => { setShowModal(false); load(); }}
        />
      )}
    </div>
  );
}

function TruckFormModal({ truck, onClose, onSaved }: { truck: FoodTruck | null; onClose: () => void; onSaved: (t: FoodTruck) => void }) {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: truck?.name || '',
    description: truck?.description || '',
    cuisine_type: truck?.cuisine_type || CUISINES[0],
    price_range: truck?.price_range ?? 2,
    image_url: truck?.image_url || '',
    cover_url: truck?.cover_url || '',
    phone: truck?.phone || '',
    website: truck?.website || '',
    city: truck?.city || '',
    state: truck?.state || '',
    zip: truck?.zip || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setError(null);

    const payload = {
      owner_id: user.id,
      ...form,
      price_range: Number(form.price_range),
    };

    let result;
    if (truck) {
      result = await supabase.from('food_trucks').update(payload).eq('id', truck.id).select('*').maybeSingle();
    } else {
      result = await supabase.from('food_trucks').insert(payload).select('*').maybeSingle();
    }

    setSaving(false);
    if (result.error) {
      setError(result.error.message);
    } else if (result.data) {
      onSaved(result.data as FoodTruck);
    }
  }

  return (
    <Modal open onClose={onClose} title={truck ? 'Edit truck' : 'Add new truck'} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="p-3 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Truck name" required>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </Field>
          <Field label="Cuisine type">
            <select className="input" value={form.cuisine_type} onChange={(e) => setForm({ ...form, cuisine_type: e.target.value })}>
              {CUISINES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Description">
          <textarea className="input resize-none" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="Price range (1-4)">
            <input type="number" min={1} max={4} className="input" value={form.price_range} onChange={(e) => setForm({ ...form, price_range: Number(e.target.value) })} />
          </Field>
          <Field label="Phone">
            <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </Field>
          <Field label="Website">
            <input className="input" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
          </Field>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="City">
            <input className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </Field>
          <Field label="State">
            <select className="input" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })}>
              <option value="">—</option>
              {US_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="ZIP">
            <input className="input" value={form.zip} onChange={(e) => setForm({ ...form, zip: e.target.value })} />
          </Field>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Image URL">
            <input className="input" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." />
          </Field>
          <Field label="Cover image URL">
            <input className="input" value={form.cover_url} onChange={(e) => setForm({ ...form, cover_url: e.target.value })} placeholder="https://..." />
          </Field>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary flex-1">
            {saving ? <Loader2 size={18} className="animate-spin" /> : truck ? 'Save changes' : 'Create truck'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function MenuItemModal({ truckId, item, onClose, onSaved }: { truckId: string; item: MenuItem | null; onClose: () => void; onSaved: (i: MenuItem) => void }) {
  const [form, setForm] = useState({
    name: item?.name || '',
    description: item?.description || '',
    price: item?.price ?? 0,
    category: item?.category || 'Mains',
    image_url: item?.image_url || '',
    is_available: item?.is_available ?? true,
  });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = { truck_id: truckId, ...form, price: Number(form.price) };
    const result = item
      ? await supabase.from('menu_items').update(payload).eq('id', item.id).select('*').maybeSingle()
      : await supabase.from('menu_items').insert(payload).select('*').maybeSingle();
    setSaving(false);
    if (result.data) onSaved(result.data as MenuItem);
  }

  return (
    <Modal open onClose={onClose} title={item ? 'Edit menu item' : 'Add menu item'} size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Name" required>
          <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </Field>
        <Field label="Description">
          <textarea className="input resize-none" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Price ($)" required>
            <input type="number" step="0.01" min="0" className="input" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} required />
          </Field>
          <Field label="Category">
            <input className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          </Field>
        </div>
        <Field label="Image URL">
          <input className="input" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." />
        </Field>
        <label className="flex items-center gap-2 text-sm text-ink-700">
          <input type="checkbox" checked={form.is_available} onChange={(e) => setForm({ ...form, is_available: e.target.checked })} className="rounded" />
          Available
        </label>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary flex-1">
            {saving ? <Loader2 size={18} className="animate-spin" /> : item ? 'Save' : 'Add item'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function LocationModal({ truckId, location, onClose, onSaved }: { truckId: string; location: TruckLocation | null; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    address: location?.address || '',
    city: location?.city || '',
    state: location?.state || '',
    latitude: location?.latitude ?? '',
    longitude: location?.longitude ?? '',
    day_of_week: location?.day_of_week ?? '',
    start_time: location?.start_time || '',
    end_time: location?.end_time || '',
    is_current: location?.is_current ?? false,
  });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    if (form.is_current) {
      await supabase.from('truck_locations').update({ is_current: false }).eq('truck_id', truckId);
    }
    const payload = {
      truck_id: truckId,
      address: form.address || null,
      city: form.city || null,
      state: form.state || null,
      latitude: form.latitude === '' ? null : Number(form.latitude),
      longitude: form.longitude === '' ? null : Number(form.longitude),
      day_of_week: form.day_of_week === '' ? null : Number(form.day_of_week),
      start_time: form.start_time || null,
      end_time: form.end_time || null,
      is_current: form.is_current,
    };
    const result = location
      ? await supabase.from('truck_locations').update(payload).eq('id', location.id)
      : await supabase.from('truck_locations').insert(payload);
    setSaving(false);
    if (!result.error) onSaved();
  }

  return (
    <Modal open onClose={onClose} title={location ? 'Edit location' : 'Add location'} size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Address">
          <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="City">
            <input className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </Field>
          <Field label="State">
            <select className="input" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })}>
              <option value="">—</option>
              {US_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Latitude">
            <input type="number" step="0.000001" className="input" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} />
          </Field>
          <Field label="Longitude">
            <input type="number" step="0.000001" className="input" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} />
          </Field>
        </div>
        <Field label="Day of week">
          <select className="input" value={form.day_of_week} onChange={(e) => setForm({ ...form, day_of_week: e.target.value === '' ? '' : Number(e.target.value) })}>
            <option value="">Any day</option>
            {DAYS_OF_WEEK.map((d, i) => <option key={d} value={i}>{d}</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Start time">
            <input type="time" className="input" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} />
          </Field>
          <Field label="End time">
            <input type="time" className="input" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm text-ink-700">
          <input type="checkbox" checked={form.is_current} onChange={(e) => setForm({ ...form, is_current: e.target.checked })} className="rounded" />
          Currently here (live now)
        </label>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary flex-1">
            {saving ? <Loader2 size={18} className="animate-spin" /> : location ? 'Save' : 'Add location'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-ink-700 mb-1.5">
        {label}{required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}
