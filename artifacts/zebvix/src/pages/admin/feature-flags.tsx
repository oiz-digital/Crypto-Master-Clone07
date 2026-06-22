import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Plus, Search, Flag, Trash2 } from 'lucide-react';

const API = '/api/v1/admin/feature-flags';

function useAuthHeaders() {
  const token = localStorage.getItem('accessToken');
  return { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
}

const CATEGORIES = ['general', 'trading', 'wallet', 'kyc', 'auth', 'admin', 'api', 'ui'];

export default function AdminFeatureFlagsPage() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const headers = useAuthHeaders();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ key: '', name: '', description: '', category: 'general', rolloutPercent: 100, enabled: false });

  const { data: flags = [], isLoading } = useQuery<any[]>({
    queryKey: ['feature-flags', search, categoryFilter],
    queryFn: () => {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (categoryFilter) params.set('category', categoryFilter);
      return fetch(`${API}/?${params}`, { headers }).then(r => r.json());
    },
  });

  const toggle = useMutation({
    mutationFn: (key: string) => fetch(`${API}/${key}/toggle`, { method: 'POST', headers }).then(r => r.json()),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['feature-flags'] }),
  });

  const deleteFlag = useMutation({
    mutationFn: (key: string) => fetch(`${API}/${key}`, { method: 'DELETE', headers }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['feature-flags'] }); toast({ title: 'Feature flag deleted' }); },
  });

  const createFlag = useMutation({
    mutationFn: () => fetch(`${API}/`, { method: 'POST', headers, body: JSON.stringify(form) }).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['feature-flags'] });
      toast({ title: 'Feature flag created' });
      setShowCreate(false);
      setForm({ key: '', name: '', description: '', category: 'general', rolloutPercent: 100, enabled: false });
    },
    onError: (e: any) => toast({ title: e.message || 'Failed', variant: 'destructive' }),
  });

  const groupedFlags = flags.reduce((acc: Record<string, any[]>, flag: any) => {
    const cat = flag.category || 'general';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(flag);
    return acc;
  }, {});

  const enabledCount = flags.filter((f: any) => f.enabled).length;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Feature Flags</h1>
            <p className="text-muted-foreground text-sm mt-1">
              {enabledCount} of {flags.length} flags enabled
            </p>
          </div>
          <Button onClick={() => setShowCreate(!showCreate)}>
            <Plus className="w-4 h-4 mr-2" />New Flag
          </Button>
        </div>

        {/* Create Form */}
        {showCreate && (
          <Card className="border-blue-500/30">
            <CardHeader><CardTitle>Create Feature Flag</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Key <span className="text-muted-foreground text-xs">(lowercase, use _ or -)</span></Label>
                  <Input value={form.key} onChange={e => setForm(f => ({ ...f, key: e.target.value }))} placeholder="trading.margin_enabled" className="mt-1 font-mono" />
                </div>
                <div>
                  <Label>Name</Label>
                  <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Enable Margin Trading" className="mt-1" />
                </div>
                <div>
                  <Label>Description</Label>
                  <Input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Enables margin trading for eligible users" className="mt-1" />
                </div>
                <div>
                  <Label>Category</Label>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="mt-1 w-full bg-background border border-border rounded-md px-3 py-2 text-sm">
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <Label>Rollout % (0–100)</Label>
                  <Input type="number" min={0} max={100} value={form.rolloutPercent} onChange={e => setForm(f => ({ ...f, rolloutPercent: parseInt(e.target.value) || 0 }))} className="mt-1" />
                </div>
                <div className="flex items-center gap-3 mt-5">
                  <Switch checked={form.enabled} onCheckedChange={v => setForm(f => ({ ...f, enabled: v }))} />
                  <Label>Enabled on creation</Label>
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => createFlag.mutate()} disabled={createFlag.isPending || !form.key || !form.name}>Create Flag</Button>
                <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Filters */}
        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search flags…" className="pl-9" />
          </div>
          <div className="flex gap-1 flex-wrap">
            {['', ...CATEGORIES].map(c => (
              <Button key={c} size="sm" variant={categoryFilter === c ? 'default' : 'outline'} onClick={() => setCategoryFilter(c)} className="text-xs">
                {c || 'All'}
              </Button>
            ))}
          </div>
        </div>

        {/* Flag Groups */}
        {isLoading ? (
          <div className="text-muted-foreground text-sm">Loading flags…</div>
        ) : flags.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              <Flag className="w-8 h-8 mx-auto mb-3 opacity-40" />
              <p>No feature flags found.</p>
              <Button variant="outline" className="mt-3" onClick={() => setShowCreate(true)}>Create your first flag</Button>
            </CardContent>
          </Card>
        ) : (
          Object.entries(groupedFlags).map(([category, catFlags]) => (
            <Card key={category}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                  <Flag className="w-3.5 h-3.5" />{category}
                  <Badge variant="outline" className="text-xs">{catFlags.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {catFlags.map((flag: any) => (
                  <div key={flag.key} className="flex items-center gap-4 p-3 rounded-lg bg-muted/30 border border-border/50 hover:border-border transition-colors">
                    <Switch
                      checked={flag.enabled}
                      onCheckedChange={() => toggle.mutate(flag.key)}
                      disabled={toggle.isPending}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{flag.name}</span>
                        <code className="text-xs bg-muted px-1.5 py-0.5 rounded text-muted-foreground">{flag.key}</code>
                        {flag.rolloutPercent < 100 && (
                          <Badge variant="outline" className="text-xs">{flag.rolloutPercent}%</Badge>
                        )}
                      </div>
                      {flag.description && <p className="text-xs text-muted-foreground mt-0.5 truncate">{flag.description}</p>}
                    </div>
                    <Badge variant={flag.enabled ? 'default' : 'secondary'} className="text-xs">
                      {flag.enabled ? 'ON' : 'OFF'}
                    </Badge>
                    <Button
                      size="sm" variant="ghost" className="text-muted-foreground hover:text-red-400 h-7 w-7 p-0"
                      onClick={() => { if (confirm(`Delete "${flag.key}"?`)) deleteFlag.mutate(flag.key); }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </AdminLayout>
  );
}
